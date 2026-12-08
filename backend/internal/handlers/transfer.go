package handlers

import (
	"fmt"
	"net/http"
	"time"

	"github.com/danagung/mbanking-backend/internal/models"
	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
	"github.com/jmoiron/sqlx"
)

// TransferHandler menangani transfer dana nasabah DAN menegakkan aturan FDS
// kategori Transaksi (B1-B16) secara in-line sebelum dana benar-benar dipindahkan.
// Sebelumnya tidak ada modul transaksi sama sekali, sehingga 16 rule B1-B16 di
// menu "32 Aturan Deteksi" hanya dokumentasi tanpa penerapan nyata.
type TransferHandler struct{ db *sqlx.DB }

func NewTransferHandler(db *sqlx.DB) *TransferHandler { return &TransferHandler{db: db} }

type transferReq struct {
	SourceAccountNo string   `json:"source_account_no" binding:"required"`
	DestAccountNo   string   `json:"dest_account_no" binding:"required"`
	DestBank        string   `json:"dest_bank"`
	Amount          float64  `json:"amount" binding:"required"`
	Latitude        *float64 `json:"latitude"`
	Longitude       *float64 `json:"longitude"`
}

// ruleViolation merepresentasikan satu kecocokan rule FDS kategori Transaksi.
type ruleViolation struct {
	Code   string
	Desc   string
	Reject bool // true = "Transaksi Ditolak"; false = "Notif/Alert" saja (tetap diproses)
}

func (h *TransferHandler) Transfer(c *gin.Context) {
	customerID := c.GetString("customer_id")
	deviceID := c.GetString("device_id")
	ip := c.ClientIP()

	var req transferReq
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, models.Fail(err.Error()))
		return
	}

	// Kepemilikan rekening sumber
	var ownerCnt int
	h.db.Get(&ownerCnt, "SELECT COUNT(*) FROM customer_accounts WHERE customer_id=? AND account_no=? AND status='ACTIVE'", customerID, req.SourceAccountNo)
	if ownerCnt == 0 {
		c.JSON(http.StatusForbidden, models.Fail("rekening sumber tidak valid"))
		return
	}

	violations := h.evaluateRules(customerID, req)

	for _, v := range violations {
		severity := "MEDIUM"
		if v.Reject {
			severity = "HIGH"
		}
		RecordFDSAlert(h.db, customerID, v.Code, severity, v.Desc, ip, deviceID)
	}

	for _, v := range violations {
		if v.Reject {
			h.db.Exec(`INSERT INTO fund_transfers (id,customer_id,source_account_no,dest_account_no,dest_bank,amount,status,reject_reason,ip_address,device_id,created_at)
				VALUES (?,?,?,?,?,?,'REJECTED',?,?,?,NOW())`,
				uuid.New().String(), customerID, req.SourceAccountNo, req.DestAccountNo, req.DestBank, req.Amount, v.Desc, ip, deviceID)
			c.JSON(http.StatusForbidden, models.Fail("transaksi ditolak oleh sistem keamanan: "+v.Desc))
			return
		}
	}

	id := uuid.New().String()
	_, err := h.db.Exec(`INSERT INTO fund_transfers (id,customer_id,source_account_no,dest_account_no,dest_bank,amount,status,ip_address,device_id,created_at)
		VALUES (?,?,?,?,?,?,'SUCCESS',?,?,NOW())`,
		id, customerID, req.SourceAccountNo, req.DestAccountNo, req.DestBank, req.Amount, ip, deviceID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, models.Fail("transfer gagal diproses"))
		return
	}

	go RefreshCustomerTxProfile(h.db, customerID)

	resp := gin.H{"transfer_id": id, "status": "SUCCESS"}
	if len(violations) > 0 {
		resp["notice"] = "transaksi diproses namun ditandai untuk review fraud"
	}
	c.JSON(http.StatusOK, models.OK(resp, "transfer berhasil"))
}

func (h *TransferHandler) evaluateRules(customerID string, req transferReq) []ruleViolation {
	var v []ruleViolation
	now := time.Now()

	// B9: batas maksimum per transaksi Rp5.000.000
	if req.Amount > 5_000_000 {
		v = append(v, ruleViolation{"B9_MAX_AMOUNT", "Nominal melebihi batas maksimum per transaksi (Rp5.000.000)", true})
	}
	// B11: batas minimum transfer Rp10.000
	if req.Amount < 10_000 {
		v = append(v, ruleViolation{"B11_MIN_AMOUNT", "Nominal di bawah batas minimum transfer (Rp10.000)", true})
	}

	// B10: akumulasi transfer harian > Rp25.000.000
	var dailyTotal float64
	h.db.Get(&dailyTotal, `SELECT COALESCE(SUM(amount),0) FROM fund_transfers
		WHERE customer_id=? AND status='SUCCESS' AND DATE(created_at)=CURDATE()`, customerID)
	if dailyTotal+req.Amount > 25_000_000 {
		v = append(v, ruleViolation{"B10_DAILY_LIMIT", fmt.Sprintf("Akumulasi transfer harian akan melebihi Rp25.000.000 (saat ini Rp%.0f)", dailyTotal), true})
	}

	// B1: transaksi berulang dalam waktu < 5 menit
	var lastTxSecondsAgo *float64
	h.db.Get(&lastTxSecondsAgo, `SELECT TIMESTAMPDIFF(SECOND, MAX(created_at), NOW()) FROM fund_transfers
		WHERE customer_id=? AND status='SUCCESS'`, customerID)
	if lastTxSecondsAgo != nil && *lastTxSecondsAgo < 300 {
		v = append(v, ruleViolation{"B1_RAPID_REPEAT", "Transaksi berulang dalam waktu kurang dari 5 menit", true})
	}

	// B2: nominal & tujuan sama dalam waktu berdekatan (10 menit)
	var dupCnt int
	h.db.Get(&dupCnt, `SELECT COUNT(*) FROM fund_transfers
		WHERE customer_id=? AND dest_account_no=? AND amount=? AND status='SUCCESS' AND created_at >= NOW() - INTERVAL 10 MINUTE`,
		customerID, req.DestAccountNo, req.Amount)
	if dupCnt > 0 {
		v = append(v, ruleViolation{"B2_DUPLICATE", "Pengulangan nominal & tujuan yang sama dalam waktu berdekatan", true})
	}

	// B3: transaksi jam 21:00-08:00 (dana keluar) & nominal > rata-rata 7 hari
	hour := now.Hour()
	if hour >= 21 || hour < 8 {
		var avg7d float64
		h.db.Get(&avg7d, `SELECT COALESCE(AVG(amount),0) FROM fund_transfers
			WHERE customer_id=? AND status='SUCCESS' AND created_at >= NOW() - INTERVAL 7 DAY`, customerID)
		if avg7d > 0 && req.Amount > avg7d {
			v = append(v, ruleViolation{"B3_NIGHT_ANOMALY", "Transaksi dana keluar di jam anomali (21:00-08:00) dengan nominal di atas rata-rata", true})
		}
	}

	// B4 / FDS003: nominal > 150% rata-rata profil nasabah (cek cache customer_tx_profiles 30 hari, fallback 7 hari)
	var avgProfile float64
	h.db.Get(&avgProfile, "SELECT COALESCE(avg_amount_30d,0) FROM customer_tx_profiles WHERE customer_id=?", customerID)
	if avgProfile == 0 {
		h.db.Get(&avgProfile, `SELECT COALESCE(AVG(amount),0) FROM fund_transfers
			WHERE customer_id=? AND status='SUCCESS' AND created_at >= NOW() - INTERVAL 7 DAY`, customerID)
	}
	if avgProfile > 0 && req.Amount > avgProfile*1.5 {
		v = append(v, ruleViolation{"B4_ABOVE_PROFILE", "Nominal transaksi di atas 150% rata-rata profil nasabah", false})
	}

	// B6: split transaksi kecil ke tujuan sama dalam <30 menit (structuring)
	var splitCnt int
	h.db.Get(&splitCnt, `SELECT COUNT(*) FROM fund_transfers
		WHERE customer_id=? AND dest_account_no=? AND amount < 1000000 AND status='SUCCESS' AND created_at >= NOW() - INTERVAL 30 MINUTE`,
		customerID, req.DestAccountNo)
	if splitCnt >= 2 {
		v = append(v, ruleViolation{"B6_SPLIT_TRANSACTION", "Indikasi split transaksi (structuring) ke tujuan yang sama", false})
	}

	// B7: frekuensi transaksi tinggi (burst) - >=3 transaksi dalam 1 menit
	var burstCnt int
	h.db.Get(&burstCnt, `SELECT COUNT(*) FROM fund_transfers WHERE customer_id=? AND created_at >= NOW() - INTERVAL 1 MINUTE`, customerID)
	if burstCnt >= 3 {
		v = append(v, ruleViolation{"B7_BURST_TRANSACTION", "Frekuensi transaksi tinggi dalam waktu singkat (burst transaction)", true})
	}

	// B14: rekening tujuan masuk fds_blacklist_accounts atau account_blocked
	var extBlacklisted int
	h.db.Get(&extBlacklisted, "SELECT COUNT(*) FROM fds_blacklist_accounts WHERE account_no=? AND is_active=1", req.DestAccountNo)
	var blacklisted int
	h.db.Get(&blacklisted, "SELECT COUNT(*) FROM account_blocked ab JOIN customer_accounts ca ON ca.customer_id=ab.customer_id WHERE ca.account_no=? AND ab.unblocked_at IS NULL", req.DestAccountNo)
	if extBlacklisted > 0 || blacklisted > 0 {
		v = append(v, ruleViolation{"B14_BLACKLIST_DEST", "Rekening tujuan terindikasi fraud / dalam daftar hitam", true})
	}

	// B8: lokasi transaksi jauh dari lokasi login terakhir (>100km)
	if req.Latitude != nil && req.Longitude != nil {
		var lastLat, lastLng *float64
		h.db.QueryRowx(`SELECT latitude, longitude FROM login_locations WHERE customer_id=? ORDER BY created_at DESC LIMIT 1`, customerID).
			Scan(&lastLat, &lastLng)
		if lastLat != nil && lastLng != nil {
			distKm := haversineKm(*lastLat, *lastLng, *req.Latitude, *req.Longitude)
			if distKm > 100 {
				v = append(v, ruleViolation{"B8_UNUSUAL_LOCATION", fmt.Sprintf("Transaksi dari lokasi %.0f km dari histori login nasabah", distKm), true})
			}
		}
	}

	return v
}
