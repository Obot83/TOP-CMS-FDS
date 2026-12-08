package handlers

import (
	"fmt"
	"net/http"

	"github.com/danagung/mbanking-backend/internal/models"
	"github.com/gin-gonic/gin"
	"github.com/jmoiron/sqlx"
)

type FDSHandler struct{ db *sqlx.DB }

func NewFDSHandler(db *sqlx.DB) *FDSHandler { return &FDSHandler{db: db} }

// RecordEvent logs a suspicious event (called internally or by hooks)
func (h *FDSHandler) RecordAlert(customerID, alertType, severity, description, ipAddress, deviceID string) {
	RecordFDSAlert(h.db, customerID, alertType, severity, description, ipAddress, deviceID)
}

// riskWeight mengonversi severity alert menjadi bobot skor risiko.
func riskWeight(severity string) int {
	switch severity {
	case "CRITICAL":
		return 50
	case "HIGH":
		return 30
	case "MEDIUM":
		return 15
	default: // LOW
		return 5
	}
}

func riskLevel(score int) string {
	switch {
	case score >= 150:
		return "CRITICAL"
	case score >= 70:
		return "HIGH"
	case score >= 30:
		return "MEDIUM"
	default:
		return "LOW"
	}
}

// RecordFDSAlert adalah satu-satunya titik masuk untuk membuat alert FDS:
// menyimpan alert DAN mengakumulasi skor risiko nasabah (#7 risk scoring
// agregat), menggantikan pola sebelumnya di mana setiap alert "berdiri
// sendiri" tanpa ada gambaran risiko gabungan per nasabah.
func RecordFDSAlert(db *sqlx.DB, customerID, alertType, severity, description, ipAddress, deviceID string) {
	if customerID == "" {
		return
	}
	db.Exec(`INSERT INTO fds_alerts (customer_id,alert_type,severity,description,ip_address,device_id,status,created_at) VALUES (?,?,?,?,?,?,'OPEN',NOW())`,
		customerID, alertType, severity, description, ipAddress, deviceID)

	weight := riskWeight(severity)
	db.Exec(`INSERT INTO customer_risk_scores (customer_id, risk_score, risk_level, last_alert_at)
		VALUES (?,?,?,NOW())
		ON DUPLICATE KEY UPDATE risk_score=LEAST(risk_score+?,200), last_alert_at=NOW()`,
		customerID, weight, riskLevel(weight), weight)

	var newScore int
	db.Get(&newScore, "SELECT risk_score FROM customer_risk_scores WHERE customer_id=?", customerID)
	db.Exec("UPDATE customer_risk_scores SET risk_level=? WHERE customer_id=?", riskLevel(newScore), customerID)
}

// CheckThreshold - menolak request bila akun sudah diblokir, atau otomatis
// memblokir akun ketika jumlah alert OPEN dalam 1 jam melewati ambang batas
// (SEOJK Anti-Fraud: respons otomatis atas indikasi risiko tinggi).
func (h *FDSHandler) CheckThreshold(c *gin.Context) {
	customerID := c.GetString("customer_id")
	if customerID == "" {
		c.Next()
		return
	}

	// Akun yang sudah diblokir (belum di-unblock oleh Fraud Analyst) langsung ditolak
	var blockedCnt int
	h.db.Get(&blockedCnt, "SELECT COUNT(*) FROM account_blocked WHERE customer_id=? AND unblocked_at IS NULL", customerID)
	if blockedCnt > 0 {
		c.JSON(http.StatusForbidden, models.Fail("akun diblokir karena aktivitas mencurigakan, hubungi CS"))
		c.Abort()
		return
	}

	threshold := h.getThreshold("FDS_ALERT_BLOCK_THRESHOLD", 5)
	var cnt int
	h.db.Get(&cnt, "SELECT COUNT(*) FROM fds_alerts WHERE customer_id=? AND status='OPEN' AND created_at >= NOW() - INTERVAL 1 HOUR", customerID)
	if cnt >= threshold {
		h.db.Exec(`INSERT INTO account_blocked (customer_id,blocked_at,reason_blocked) VALUES (?,NOW(),'FDS: terlalu banyak aktivitas mencurigakan (auto-block)')`, customerID)
		c.JSON(http.StatusForbidden, models.Fail("akun diblokir karena aktivitas mencurigakan"))
		c.Abort()
		return
	}
	c.Next()
}

// getThreshold membaca ambang batas dari fds_parameter_configs (CMS-configurable),
// fallback ke default bila parameter belum diatur.
func (h *FDSHandler) getThreshold(kode string, def int) int {
	var val string
	err := h.db.Get(&val, "SELECT nilai_default FROM fds_parameter_configs WHERE kode_parameter=? AND is_active=1", kode)
	if err != nil || val == "" {
		return def
	}
	var n int
	if _, err := fmt.Sscanf(val, "%d", &n); err != nil || n <= 0 {
		return def
	}
	return n
}

// FDS Middleware - detects anomalies per request
func (h *FDSHandler) DetectAnomaly() gin.HandlerFunc {
	return func(c *gin.Context) {
		customerID := c.GetString("customer_id")
		deviceID := c.GetString("device_id")
		ip := c.ClientIP()

		// Check if device is registered
		if deviceID != "" && customerID != "" {
			var cnt int
			h.db.Get(&cnt, "SELECT COUNT(*) FROM account_devices WHERE customer_id=? AND device_id=? AND is_active=1", customerID, deviceID)
			if cnt == 0 {
				h.RecordAlert(customerID, "UNKNOWN_DEVICE", "HIGH", "Request from unregistered device", ip, deviceID)
			}
		}

		// Log the access (tamper-evident hash-chain, lihat WriteAuditLog)
		WriteAuditLog(h.db, customerID, c.Request.Method, relevantHeaders(c), c.Request.RequestURI, "", ip, c.Request.UserAgent())

		c.Next()
	}
}
