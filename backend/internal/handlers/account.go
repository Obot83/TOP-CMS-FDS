package handlers

import (
	"net/http"

	appcrypto "github.com/danagung/mbanking-backend/internal/crypto"
	"github.com/danagung/mbanking-backend/internal/models"
	"github.com/gin-gonic/gin"
	"github.com/jmoiron/sqlx"
)

type AccountHandler struct {
	db  *sqlx.DB
	enc *appcrypto.Encryptor
}

func NewAccountHandler(db *sqlx.DB, enc *appcrypto.Encryptor) *AccountHandler {
	return &AccountHandler{db: db, enc: enc}
}

func (h *AccountHandler) GetProfile(c *gin.Context) {
	customerID := c.GetString("customer_id")
	var cust models.Customer
	if err := h.db.Get(&cust, "SELECT * FROM customers WHERE id=?", customerID); err != nil {
		c.JSON(http.StatusNotFound, models.Fail("profil tidak ditemukan"))
		return
	}

	// NIK disimpan terenkripsi (nik_encrypted); didekripsi hanya untuk pemilik akun saat diminta.
	var nikEncrypted *string
	h.db.Get(&nikEncrypted, "SELECT nik_encrypted FROM customers WHERE id=?", customerID)
	if nikEncrypted != nil && *nikEncrypted != "" {
		if plain, err := h.enc.Decrypt(*nikEncrypted); err == nil {
			cust.NIK = &plain
		}
	}

	c.JSON(http.StatusOK, models.OK(cust, "ok"))
}

func (h *AccountHandler) GetAccounts(c *gin.Context) {
	customerID := c.GetString("customer_id")
	var accounts []models.CustomerAccount
	h.db.Select(&accounts, "SELECT * FROM customer_accounts WHERE customer_id=? AND status='ACTIVE'", customerID)
	c.JSON(http.StatusOK, models.OK(accounts, "ok"))
}

func (h *AccountHandler) GetBalance(c *gin.Context) {
	customerID := c.GetString("customer_id")
	accountNo := c.Param("account_no")

	// Verify ownership
	var cnt int
	h.db.Get(&cnt, "SELECT COUNT(*) FROM customer_accounts WHERE customer_id=? AND account_no=?", customerID, accountNo)
	if cnt == 0 {
		c.JSON(http.StatusForbidden, models.Fail("akses ditolak"))
		return
	}

	row := h.db.QueryRowx(`SELECT ab.*, ca.account_no, ca.product_name FROM account_balances ab
		JOIN customer_accounts ca ON ca.id=ab.customer_account_id WHERE ca.account_no=?`, accountNo)
	result := make(map[string]interface{})
	if err := row.MapScan(result); err != nil {
		c.JSON(http.StatusNotFound, models.Fail("saldo tidak ditemukan"))
		return
	}
	c.JSON(http.StatusOK, models.OK(result, "ok"))
}

func (h *AccountHandler) GetMutations(c *gin.Context) {
	customerID := c.GetString("customer_id")
	accountNo := c.Param("account_no")
	startDate := c.DefaultQuery("start_date", "")
	endDate := c.DefaultQuery("end_date", "")

	var cnt int
	h.db.Get(&cnt, "SELECT COUNT(*) FROM customer_accounts WHERE customer_id=? AND account_no=?", customerID, accountNo)
	if cnt == 0 {
		c.JSON(http.StatusForbidden, models.Fail("akses ditolak"))
		return
	}

	query := `SELECT am.* FROM account_mutations am
		JOIN customer_accounts ca ON ca.id=am.customer_account_id
		WHERE ca.account_no=?`
	args := []interface{}{accountNo}
	if startDate != "" {
		query += " AND am.transaction_date >= ?"
		args = append(args, startDate)
	}
	if endDate != "" {
		query += " AND am.transaction_date <= ?"
		args = append(args, endDate+" 23:59:59")
	}
	query += " ORDER BY am.transaction_date DESC LIMIT 100"

	rows, err := h.db.Queryx(query, args...)
	if err != nil {
		c.JSON(http.StatusInternalServerError, models.Fail(err.Error()))
		return
	}
	defer rows.Close()
	var mutations []map[string]interface{}
	for rows.Next() {
		row := make(map[string]interface{})
		rows.MapScan(row)
		mutations = append(mutations, row)
	}
	c.JSON(http.StatusOK, models.OK(mutations, "ok"))
}
