package handlers

import (
	"net/http"
	"strings"
	"time"

	"github.com/danagung/mbanking-backend/internal/models"
	"github.com/gin-gonic/gin"
	"github.com/jmoiron/sqlx"
)

type FDSBlacklistAccount struct {
	ID        uint64    `db:"id" json:"id"`
	AccountNo string    `db:"account_no" json:"account_no"`
	BankCode  *string   `db:"bank_code" json:"bank_code"`
	Source    string    `db:"source" json:"source"`
	Reason    string    `db:"reason" json:"reason"`
	IsActive  bool      `db:"is_active" json:"is_active"`
	AddedBy   *string   `db:"added_by" json:"added_by"`
	CreatedAt time.Time `db:"created_at" json:"created_at"`
}

type CustomerTxProfile struct {
	CustomerID      string    `db:"customer_id" json:"customer_id"`
	AvgAmount30d    float64   `db:"avg_amount_30d" json:"avg_amount_30d"`
	StddevAmount30d float64   `db:"stddev_amount_30d" json:"stddev_amount_30d"`
	AvgDailyTxCount float64   `db:"avg_daily_tx_count" json:"avg_daily_tx_count"`
	LastComputedAt  time.Time `db:"last_computed_at" json:"last_computed_at"`
}

// EnsureFDSExtendedTables ensures fds_blacklist_accounts and customer_tx_profiles exist.
func EnsureFDSExtendedTables(db *sqlx.DB) {
	db.Exec(`CREATE TABLE IF NOT EXISTS fds_blacklist_accounts (
		id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
		account_no VARCHAR(40) NOT NULL UNIQUE,
		bank_code VARCHAR(20) NULL,
		source ENUM('INTERNAL','OJK','KEPOLISIAN') NOT NULL DEFAULT 'INTERNAL',
		reason VARCHAR(255) NOT NULL,
		is_active TINYINT(1) NOT NULL DEFAULT 1,
		added_by VARCHAR(64) NULL,
		created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
	)`)

	db.Exec(`CREATE TABLE IF NOT EXISTS customer_tx_profiles (
		customer_id VARCHAR(64) NOT NULL PRIMARY KEY,
		avg_amount_30d DECIMAL(18,2) NOT NULL DEFAULT 0.00,
		stddev_amount_30d DECIMAL(18,2) NOT NULL DEFAULT 0.00,
		avg_daily_tx_count DECIMAL(8,2) NOT NULL DEFAULT 0.00,
		last_computed_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
	)`)
}

// RefreshCustomerTxProfile computes 30-day average, stddev, and daily tx count for a customer.
func RefreshCustomerTxProfile(db *sqlx.DB, customerID string) {
	if customerID == "" {
		return
	}
	var stats struct {
		AvgAmt    float64 `db:"avg_amt"`
		StddevAmt float64 `db:"stddev_amt"`
		TxCount   int     `db:"tx_count"`
	}
	err := db.Get(&stats, `
		SELECT
			COALESCE(AVG(amount), 0) AS avg_amt,
			COALESCE(STDDEV_POP(amount), 0) AS stddev_amt,
			COUNT(*) AS tx_count
		FROM fund_transfers
		WHERE customer_id = ? AND status = 'SUCCESS' AND created_at >= NOW() - INTERVAL 30 DAY
	`, customerID)
	if err != nil {
		return
	}
	avgDaily := float64(stats.TxCount) / 30.0
	db.Exec(`
		INSERT INTO customer_tx_profiles (customer_id, avg_amount_30d, stddev_amount_30d, avg_daily_tx_count, last_computed_at)
		VALUES (?, ?, ?, ?, NOW())
		ON DUPLICATE KEY UPDATE
			avg_amount_30d = VALUES(avg_amount_30d),
			stddev_amount_30d = VALUES(stddev_amount_30d),
			avg_daily_tx_count = VALUES(avg_daily_tx_count),
			last_computed_at = NOW()
	`, customerID, stats.AvgAmt, stats.StddevAmt, avgDaily)
}

func (h *CMSHandler) ListBlacklistAccounts(c *gin.Context) {
	items := []FDSBlacklistAccount{}
	if err := h.db.Select(&items, "SELECT * FROM fds_blacklist_accounts ORDER BY created_at DESC"); err != nil {
		c.JSON(http.StatusInternalServerError, models.Fail(err.Error()))
		return
	}
	c.JSON(http.StatusOK, models.OK(items, "ok"))
}

func (h *CMSHandler) CreateBlacklistAccount(c *gin.Context) {
	var req struct {
		AccountNo string  `json:"account_no" binding:"required"`
		BankCode  *string `json:"bank_code"`
		Source    string  `json:"source"`
		Reason    string  `json:"reason" binding:"required"`
		IsActive  *bool   `json:"is_active"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, models.Fail(err.Error()))
		return
	}
	src := strings.ToUpper(strings.TrimSpace(req.Source))
	if src != "OJK" && src != "KEPOLISIAN" {
		src = "INTERNAL"
	}
	active := true
	if req.IsActive != nil {
		active = *req.IsActive
	}
	addedBy := c.GetString("user_id")
	res, err := h.db.Exec(
		`INSERT INTO fds_blacklist_accounts (account_no, bank_code, source, reason, is_active, added_by) VALUES (?,?,?,?,?,?)`,
		strings.TrimSpace(req.AccountNo), req.BankCode, src, strings.TrimSpace(req.Reason), active, addedBy,
	)
	if err != nil {
		if isDuplicateKey(err) {
			c.JSON(http.StatusConflict, models.Fail("nomor rekening sudah ada dalam daftar hitam"))
			return
		}
		c.JSON(http.StatusInternalServerError, models.Fail(err.Error()))
		return
	}
	id, _ := res.LastInsertId()
	c.JSON(http.StatusCreated, models.OK(gin.H{"id": id, "account_no": req.AccountNo}, "rekening ditambahkan ke daftar hitam"))
}

func (h *CMSHandler) UpdateBlacklistAccount(c *gin.Context) {
	var req struct {
		BankCode *string `json:"bank_code"`
		Source   string  `json:"source"`
		Reason   string  `json:"reason" binding:"required"`
		IsActive bool    `json:"is_active"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, models.Fail(err.Error()))
		return
	}
	src := strings.ToUpper(strings.TrimSpace(req.Source))
	if src != "OJK" && src != "KEPOLISIAN" {
		src = "INTERNAL"
	}
	_, err := h.db.Exec(
		`UPDATE fds_blacklist_accounts SET bank_code=?, source=?, reason=?, is_active=? WHERE id=?`,
		req.BankCode, src, strings.TrimSpace(req.Reason), req.IsActive, c.Param("id"),
	)
	if err != nil {
		c.JSON(http.StatusInternalServerError, models.Fail(err.Error()))
		return
	}
	c.JSON(http.StatusOK, models.OK(nil, "daftar hitam diperbarui"))
}

func (h *CMSHandler) DeleteBlacklistAccount(c *gin.Context) {
	if _, err := h.db.Exec("DELETE FROM fds_blacklist_accounts WHERE id=?", c.Param("id")); err != nil {
		c.JSON(http.StatusInternalServerError, models.Fail(err.Error()))
		return
	}
	c.JSON(http.StatusOK, models.OK(nil, "rekening dihapus dari daftar hitam"))
}

func (h *CMSHandler) ListCustomerTxProfiles(c *gin.Context) {
	items := []CustomerTxProfile{}
	if err := h.db.Select(&items, "SELECT * FROM customer_tx_profiles ORDER BY avg_amount_30d DESC LIMIT 200"); err != nil {
		c.JSON(http.StatusInternalServerError, models.Fail(err.Error()))
		return
	}
	c.JSON(http.StatusOK, models.OK(items, "ok"))
}

func (h *CMSHandler) RecomputeCustomerTxProfiles(c *gin.Context) {
	var customerIDs []string
	if err := h.db.Select(&customerIDs, "SELECT DISTINCT customer_id FROM fund_transfers WHERE created_at >= NOW() - INTERVAL 30 DAY"); err != nil {
		c.JSON(http.StatusInternalServerError, models.Fail(err.Error()))
		return
	}
	for _, cid := range customerIDs {
		RefreshCustomerTxProfile(h.db, cid)
	}
	c.JSON(http.StatusOK, models.OK(gin.H{"recomputed_customers": len(customerIDs)}, "profil transaksi 30 hari diperbarui"))
}
