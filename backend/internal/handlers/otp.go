package handlers

import (
	"crypto/rand"
	"fmt"
	"net/http"
	"time"

	"github.com/danagung/mbanking-backend/internal/models"
	"github.com/gin-gonic/gin"
	"github.com/jmoiron/sqlx"
	"golang.org/x/crypto/bcrypt"
)

type OTPHandler struct {
	db           *sqlx.DB
	expiryMin    int
	devMode      bool // APP_ENV != production: boleh mengembalikan kode OTP di response untuk testing
	maxPerWindow int
	windowMin    int
}

func NewOTPHandler(db *sqlx.DB, expiryMinutes int, devMode bool) *OTPHandler {
	return &OTPHandler{db: db, expiryMin: expiryMinutes, devMode: devMode, maxPerWindow: 5, windowMin: 10}
}

func generateOTPCode(length int) string {
	digits := "0123456789"
	b := make([]byte, length)
	rand.Read(b)
	for i := range b {
		b[i] = digits[int(b[i])%10]
	}
	return string(b)
}

type otpRequestReq struct {
	PhoneNumber string `json:"phone_number" binding:"required"`
	Purpose     string `json:"purpose"` // LOGIN, REGISTER, RESET_PIN, RESET_PASSWORD, DEVICE_CHANGE
}

// RequestOTP - E1: deteksi permintaan OTP berulang dalam waktu singkat (>=5x/10 menit => blokir sementara + alert)
func (h *OTPHandler) RequestOTP(c *gin.Context) {
	var req otpRequestReq
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, models.Fail(err.Error()))
		return
	}
	purpose := req.Purpose
	if purpose == "" {
		purpose = "LOGIN"
	}

	var custID string
	_ = h.db.Get(&custID, "SELECT id FROM customers WHERE phone_number=?", req.PhoneNumber)

	var recentCount int
	h.db.Get(&recentCount, `SELECT COUNT(*) FROM otp_codes WHERE phone_number=? AND created_at >= NOW() - INTERVAL ? MINUTE`,
		req.PhoneNumber, h.windowMin)

	if recentCount >= h.maxPerWindow {
		RecordFDSAlert(h.db, custID, "E1_OTP_FLOOD", "HIGH",
			fmt.Sprintf("Permintaan OTP berulang: %dx dalam %d menit", recentCount, h.windowMin), c.ClientIP(), "")
		c.JSON(http.StatusTooManyRequests, models.Fail("terlalu banyak permintaan OTP, coba lagi beberapa menit lagi"))
		return
	}

	code := generateOTPCode(6)
	hash, _ := bcrypt.GenerateFromPassword([]byte(code), bcrypt.DefaultCost)
	expiresAt := time.Now().Add(time.Duration(h.expiryMin) * time.Minute)

	_, err := h.db.Exec(`INSERT INTO otp_codes (customer_id, phone_number, purpose, code_hash, max_attempts, expires_at, ip_address, created_at)
		VALUES (?,?,?,?,3,?,?,NOW())`, custID, req.PhoneNumber, purpose, string(hash), expiresAt, c.ClientIP())
	if err != nil {
		c.JSON(http.StatusInternalServerError, models.Fail("gagal membuat OTP"))
		return
	}

	// TODO: integrasi provider SMS/WA sungguhan. Untuk dev/testing, kode dikembalikan di response.
	resp := gin.H{"message": "OTP telah dikirim", "expires_in_seconds": h.expiryMin * 60}
	if h.devMode {
		resp["dev_otp_code"] = code
	}
	c.JSON(http.StatusOK, models.OK(resp, "ok"))
}

type otpVerifyReq struct {
	PhoneNumber string `json:"phone_number" binding:"required"`
	Code        string `json:"code" binding:"required"`
	Purpose     string `json:"purpose"`
}

func (h *OTPHandler) VerifyOTP(c *gin.Context) {
	var req otpVerifyReq
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, models.Fail(err.Error()))
		return
	}
	purpose := req.Purpose
	if purpose == "" {
		purpose = "LOGIN"
	}

	var row struct {
		ID         int64     `db:"id"`
		CodeHash   string    `db:"code_hash"`
		Attempts   int       `db:"attempts"`
		MaxAttempt int       `db:"max_attempts"`
		ExpiresAt  time.Time `db:"expires_at"`
		CustomerID string    `db:"customer_id"`
	}
	err := h.db.Get(&row, `SELECT id, code_hash, attempts, max_attempts, expires_at, customer_id FROM otp_codes
		WHERE phone_number=? AND purpose=? AND is_used=0 ORDER BY created_at DESC LIMIT 1`, req.PhoneNumber, purpose)
	if err != nil {
		c.JSON(http.StatusBadRequest, models.Fail("OTP tidak ditemukan, minta OTP baru"))
		return
	}
	if time.Now().After(row.ExpiresAt) {
		c.JSON(http.StatusBadRequest, models.Fail("OTP sudah kedaluwarsa"))
		return
	}
	if row.Attempts >= row.MaxAttempt {
		c.JSON(http.StatusTooManyRequests, models.Fail("terlalu banyak percobaan, minta OTP baru"))
		return
	}
	if bcrypt.CompareHashAndPassword([]byte(row.CodeHash), []byte(req.Code)) != nil {
		h.db.Exec(`UPDATE otp_codes SET attempts=attempts+1 WHERE id=?`, row.ID)
		c.JSON(http.StatusBadRequest, models.Fail("kode OTP salah"))
		return
	}

	h.db.Exec(`UPDATE otp_codes SET is_used=1 WHERE id=?`, row.ID)
	c.JSON(http.StatusOK, models.OK(gin.H{"verified": true}, "OTP valid"))
}
