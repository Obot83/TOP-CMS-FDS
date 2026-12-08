package handlers

import (
	"crypto/sha256"
	"encoding/hex"
	"fmt"
	"math"
	"net/http"
	"strings"
	"sync"
	"time"

	appcrypto "github.com/danagung/mbanking-backend/internal/crypto"
	"github.com/danagung/mbanking-backend/internal/models"
	"github.com/danagung/mbanking-backend/pkg/jwt"
	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
	"github.com/jmoiron/sqlx"
	"golang.org/x/crypto/bcrypt"
)

type AuthHandler struct {
	db        *sqlx.DB
	dbGateway *sqlx.DB
	enc       *appcrypto.Encryptor
}

func NewAuthHandler(db *sqlx.DB, dbGateway *sqlx.DB, enc *appcrypto.Encryptor) *AuthHandler {
	return &AuthHandler{db: db, dbGateway: dbGateway, enc: enc}
}

type loginReq struct {
	PhoneNumber       string   `json:"phone_number" binding:"required"`
	Password          string   `json:"password" binding:"required"`
	DeviceID          string   `json:"device_id" binding:"required"`
	DeviceName        string   `json:"device_name"`
	Platform          string   `json:"platform"`
	DeviceManufacture string   `json:"device_manufacture"`
	DeviceModel       string   `json:"device_model"`
	DeviceVersion     string   `json:"device_version"`
	AppVersion        string   `json:"app_version"`
	Latitude          *float64 `json:"latitude"`
	Longitude         *float64 `json:"longitude"`
	City              string   `json:"city"`
}

func (h *AuthHandler) Login(c *gin.Context) {
	var req loginReq
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, models.Fail(err.Error()))
		return
	}

	if locked, remaining := h.checkMobileLoginLock(req.PhoneNumber); locked {
		c.JSON(http.StatusTooManyRequests, models.Fail(
			fmt.Sprintf("akun terkunci sementara karena gagal login berulang. Coba lagi dalam %d menit", remaining)))
		return
	}

	var cust models.Customer
	err := h.db.Get(&cust, `SELECT id, cbs_id, nik, name, phone_number, dob, password_hash, pin_hash, is_active, created_at, updated_at FROM customers WHERE phone_number=? AND is_active=1`, req.PhoneNumber)
	if err != nil {
		h.recordMobileLoginFailure(req.PhoneNumber, "", "A2", c.ClientIP())
		c.JSON(http.StatusUnauthorized, models.Fail("nomor handphone atau password salah"))
		return
	}

	if cust.PasswordHash == nil || bcrypt.CompareHashAndPassword([]byte(*cust.PasswordHash), []byte(req.Password)) != nil {
		h.recordMobileLoginFailure(req.PhoneNumber, cust.ID, "A2", c.ClientIP())
		c.JSON(http.StatusUnauthorized, models.Fail("nomor handphone atau password salah"))
		return
	}

	h.resetMobileLoginAttempts(req.PhoneNumber)

	// A6/C5: cek sesi ganda & perubahan fingerprint SEBELUM device baru di-upsert
	h.checkMultiSessionAndFingerprint(c, cust.ID, req)

	// Upsert device (termasuk fingerprint)
	fingerprint := fingerprintHash(req.DeviceManufacture, req.DeviceModel, req.DeviceVersion, req.AppVersion)
	_, _ = h.db.Exec(`INSERT INTO account_devices (customer_id, device_id, device_name, platform, device_manufacture, device_model, device_version, app_version, fingerprint_hash, last_ip, is_active, last_login_at)
		VALUES (?,?,?,?,?,?,?,?,?,?,1,NOW())
		ON DUPLICATE KEY UPDATE device_name=VALUES(device_name), device_manufacture=VALUES(device_manufacture),
			device_model=VALUES(device_model), device_version=VALUES(device_version), app_version=VALUES(app_version),
			fingerprint_hash=VALUES(fingerprint_hash), last_ip=VALUES(last_ip), is_active=1, last_login_at=NOW()`,
		cust.ID, req.DeviceID, req.DeviceName, req.Platform, req.DeviceManufacture, req.DeviceModel, req.DeviceVersion, req.AppVersion, fingerprint, c.ClientIP())

	token, _ := jwt.GenerateToken(cust.ID, req.DeviceID, 24)
	refreshToken, _ := jwt.GenerateToken(cust.ID, req.DeviceID, 168)

	c.JSON(http.StatusOK, models.OK(gin.H{
		"access_token":  token,
		"refresh_token": refreshToken,
		"customer":      cust,
	}, "login berhasil"))
}

type pinLoginReq struct {
	PhoneNumber string `json:"phone_number" binding:"required"`
	PIN         string `json:"pin" binding:"required,len=6"`
	DeviceID    string `json:"device_id" binding:"required"`
}

func (h *AuthHandler) PINLogin(c *gin.Context) {
	var req pinLoginReq
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, models.Fail(err.Error()))
		return
	}

	if locked, remaining := h.checkMobileLoginLock(req.PhoneNumber); locked {
		c.JSON(http.StatusTooManyRequests, models.Fail(
			fmt.Sprintf("akun terkunci sementara karena gagal login berulang. Coba lagi dalam %d menit", remaining)))
		return
	}

	var cust models.Customer
	err := h.db.Get(&cust, `SELECT id, cbs_id, nik, name, phone_number, dob, password_hash, pin_hash, is_active, created_at, updated_at FROM customers WHERE phone_number=? AND is_active=1`, req.PhoneNumber)
	if err != nil {
		h.recordMobileLoginFailure(req.PhoneNumber, "", "A1", c.ClientIP())
		c.JSON(http.StatusUnauthorized, models.Fail("akun tidak ditemukan"))
		return
	}

	if cust.PINHash == nil || bcrypt.CompareHashAndPassword([]byte(*cust.PINHash), []byte(req.PIN)) != nil {
		h.recordMobileLoginFailure(req.PhoneNumber, cust.ID, "A1", c.ClientIP())
		c.JSON(http.StatusUnauthorized, models.Fail("PIN salah"))
		return
	}

	h.resetMobileLoginAttempts(req.PhoneNumber)

	// Verify device
	var cnt int
	_ = h.db.Get(&cnt, "SELECT COUNT(*) FROM account_devices WHERE customer_id=? AND device_id=? AND is_active=1", cust.ID, req.DeviceID)
	if cnt == 0 {
		c.JSON(http.StatusUnauthorized, models.Fail("perangkat tidak dikenal"))
		return
	}

	token, _ := jwt.GenerateToken(cust.ID, req.DeviceID, 24)
	c.JSON(http.StatusOK, models.OK(gin.H{"access_token": token, "customer": cust}, "login berhasil"))
}

// ===== A1/A2: Rate-limit & lockout login mobile (PIN & Password) =====
// Sesuai 32 Aturan Deteksi FDS: <3x gagal = Notif/Alert, >=3x gagal = Blokir Akun + Notif/Alert.

const (
	mobileLoginMaxFail   = 3
	mobileLoginLockMins  = 30
	mobileLoginAlertFrom = 1 // alert FDS mulai dari percobaan gagal ke-N
)

func (h *AuthHandler) checkMobileLoginLock(phone string) (locked bool, remainingMinutes int) {
	var lockedUntil *time.Time
	err := h.db.Get(&lockedUntil, "SELECT locked_until FROM login_attempts WHERE phone_number=?", phone)
	if err != nil || lockedUntil == nil {
		return false, 0
	}
	if time.Now().Before(*lockedUntil) {
		return true, int(time.Until(*lockedUntil).Minutes()) + 1
	}
	return false, 0
}

func (h *AuthHandler) recordMobileLoginFailure(phone, customerID, ruleCode, ip string) {
	h.db.Exec(`INSERT INTO login_attempts (phone_number, fail_count, last_fail_at) VALUES (?,1,NOW())
		ON DUPLICATE KEY UPDATE fail_count=fail_count+1, last_fail_at=NOW()`, phone)

	var failCount int
	h.db.Get(&failCount, "SELECT fail_count FROM login_attempts WHERE phone_number=?", phone)

	if customerID == "" {
		return // nomor tidak terdaftar: tidak ada customer_id untuk dikaitkan ke alert/block
	}

	if failCount >= mobileLoginAlertFrom {
		severity := "MEDIUM"
		if failCount >= mobileLoginMaxFail {
			severity = "HIGH"
		}
		desc := fmt.Sprintf("Gagal login berturut-turut (%s) sebanyak %dx", map[string]string{"A1": "PIN", "A2": "Password"}[ruleCode], failCount)
		RecordFDSAlert(h.db, customerID, ruleCode+"_FAILED_LOGIN", severity, desc, ip, "")
	}

	if failCount >= mobileLoginMaxFail {
		h.db.Exec(`UPDATE login_attempts SET locked_until=DATE_ADD(NOW(), INTERVAL ? MINUTE) WHERE phone_number=?`, mobileLoginLockMins, phone)
		h.db.Exec(`INSERT INTO account_blocked (customer_id,blocked_at,reason_blocked) VALUES (?,NOW(),?)`,
			customerID, fmt.Sprintf("FDS %s: gagal login %dx berturut-turut", ruleCode, failCount))
	}
}

func (h *AuthHandler) resetMobileLoginAttempts(phone string) {
	h.db.Exec(`DELETE FROM login_attempts WHERE phone_number=?`, phone)
}

// fingerprintHash membuat sidik jari perangkat dari atribut hardware/app (C5).
func fingerprintHash(parts ...string) string {
	h := sha256.New()
	for _, p := range parts {
		h.Write([]byte(p))
		h.Write([]byte("|"))
	}
	return hex.EncodeToString(h.Sum(nil))
}

// checkMultiSessionAndFingerprint - A6: akun login di device lain dalam waktu
// hampir bersamaan => force logout sesi lain + alert. C5: fingerprint device
// berubah drastis dibanding riwayat => alert + minta verifikasi ulang.
func (h *AuthHandler) checkMultiSessionAndFingerprint(c *gin.Context, customerID string, req loginReq) {
	ip := c.ClientIP()

	// A6: device lain yang aktif & login dalam 2 menit terakhir
	var otherDevices []string
	h.db.Select(&otherDevices, `SELECT device_id FROM account_devices
		WHERE customer_id=? AND device_id<>? AND is_active=1 AND last_login_at >= NOW() - INTERVAL 2 MINUTE`,
		customerID, req.DeviceID)
	if len(otherDevices) > 0 {
		h.db.Exec(`UPDATE account_devices SET is_active=0 WHERE customer_id=? AND device_id<>?`, customerID, req.DeviceID)
		RecordFDSAlert(h.db, customerID, "A6_MULTI_SESSION", "HIGH",
			fmt.Sprintf("Login dari device baru saat %d sesi lain masih aktif; sesi lain di-logout otomatis", len(otherDevices)), ip, req.DeviceID)
	}

	// C5: fingerprint berubah untuk device_id yang sama
	if req.DeviceManufacture != "" || req.DeviceModel != "" {
		var prevFingerprint *string
		err := h.db.Get(&prevFingerprint, "SELECT fingerprint_hash FROM account_devices WHERE customer_id=? AND device_id=?", customerID, req.DeviceID)
		newFingerprint := fingerprintHash(req.DeviceManufacture, req.DeviceModel, req.DeviceVersion, req.AppVersion)
		if err == nil && prevFingerprint != nil && *prevFingerprint != "" && *prevFingerprint != newFingerprint {
			RecordFDSAlert(h.db, customerID, "C5_FINGERPRINT_CHANGE", "HIGH",
				"Perubahan device fingerprint (manufacturer/model/OS) terdeteksi pada device_id yang sama", ip, req.DeviceID)
		}
	}

	// B12/C1: perubahan lokasi login mendadak (jarak jauh dalam waktu singkat)
	if req.Latitude != nil && req.Longitude != nil {
		var lastLat, lastLng *float64
		var lastAt *time.Time
		h.db.QueryRowx(`SELECT latitude, longitude, created_at FROM login_locations WHERE customer_id=? ORDER BY created_at DESC LIMIT 1`, customerID).
			Scan(&lastLat, &lastLng, &lastAt)
		if lastLat != nil && lastLng != nil && lastAt != nil {
			distKm := haversineKm(*lastLat, *lastLng, *req.Latitude, *req.Longitude)
			hoursSince := time.Since(*lastAt).Hours()
			if distKm > 100 && hoursSince < 2 {
				RecordFDSAlert(h.db, customerID, "C1_LOCATION_JUMP", "HIGH",
					fmt.Sprintf("Perubahan lokasi login mendadak: %.0f km dalam %.1f jam", distKm, hoursSince), ip, req.DeviceID)
			}
		}
		h.db.Exec(`INSERT INTO login_locations (customer_id, device_id, ip_address, latitude, longitude, city, created_at) VALUES (?,?,?,?,?,?,NOW())`,
			customerID, req.DeviceID, ip, *req.Latitude, *req.Longitude, req.City)
	}
}

// haversineKm menghitung jarak antara dua koordinat (derajat) dalam kilometer.
func haversineKm(lat1, lon1, lat2, lon2 float64) float64 {
	const earthRadiusKm = 6371.0
	dLat := (lat2 - lat1) * math.Pi / 180
	dLon := (lon2 - lon1) * math.Pi / 180
	la1 := lat1 * math.Pi / 180
	la2 := lat2 * math.Pi / 180
	a := math.Sin(dLat/2)*math.Sin(dLat/2) + math.Cos(la1)*math.Cos(la2)*math.Sin(dLon/2)*math.Sin(dLon/2)
	c := 2 * math.Atan2(math.Sqrt(a), math.Sqrt(1-a))
	return earthRadiusKm * c
}

type registerReq struct {
	PhoneNumber string `json:"phone_number" binding:"required"`
	NIK         string `json:"nik" binding:"required,len=16"`
	Name        string `json:"name" binding:"required"`
	DOB         string `json:"dob" binding:"required"`
	Password    string `json:"password" binding:"required,min=8"`
	PIN         string `json:"pin" binding:"required,len=6"`
	DeviceID    string `json:"device_id" binding:"required"`
}

func (h *AuthHandler) Register(c *gin.Context) {
	var req registerReq
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, models.Fail(err.Error()))
		return
	}

	var cnt int
	_ = h.db.Get(&cnt, "SELECT COUNT(*) FROM customers WHERE phone_number=?", req.PhoneNumber)
	if cnt > 0 {
		c.JSON(http.StatusConflict, models.Fail("nomor handphone sudah terdaftar"))
		return
	}

	pwdHash, _ := bcrypt.GenerateFromPassword([]byte(req.Password), bcrypt.DefaultCost)
	pinHash, _ := bcrypt.GenerateFromPassword([]byte(req.PIN), bcrypt.DefaultCost)
	dob, _ := time.Parse("2006-01-02", req.DOB)
	id := uuid.New().String()
	ph, pi := string(pwdHash), string(pinHash)

	// #9: NIK dienkripsi at-rest (AES-256-GCM); kolom `nik` legacy dibiarkan
	// NULL agar tidak ada lagi NIK plaintext yang tersimpan. nik_hash (blind
	// index HMAC) dipakai untuk cek duplikasi tanpa perlu dekripsi.
	nikEncrypted, _ := h.enc.Encrypt(req.NIK)
	nikHash := h.enc.BlindIndex(req.NIK)

	var dupNik int
	h.db.Get(&dupNik, "SELECT COUNT(*) FROM customers WHERE nik_hash=?", nikHash)
	if dupNik > 0 {
		c.JSON(http.StatusConflict, models.Fail("NIK sudah terdaftar"))
		return
	}

	_, err := h.db.Exec(`INSERT INTO customers (id,name,phone_number,dob,password_hash,pin_hash,nik_encrypted,nik_hash,is_active) VALUES (?,?,?,?,?,?,?,?,0)`,
		id, req.Name, req.PhoneNumber, dob, ph, pi, nikEncrypted, nikHash)
	if err != nil {
		c.JSON(http.StatusInternalServerError, models.Fail("registrasi gagal"))
		return
	}

	_, _ = h.db.Exec(`INSERT INTO account_devices (customer_id, device_id, is_active) VALUES (?,?,1)`, id, req.DeviceID)

	c.JSON(http.StatusCreated, models.OK(gin.H{"customer_id": id}, "registrasi berhasil, menunggu verifikasi OTP"))
}

func (h *AuthHandler) RefreshToken(c *gin.Context) {
	customerID := c.GetString("customer_id")
	deviceID := c.GetString("device_id")
	token, _ := jwt.GenerateToken(customerID, deviceID, 24)
	c.JSON(http.StatusOK, models.OK(gin.H{"access_token": token}, "token diperbarui"))
}

func (h *AuthHandler) Logout(c *gin.Context) {
	c.JSON(http.StatusOK, models.OK(nil, "logout berhasil"))
}

// Back Office Auth (BO-AUTH-01 s/d BO-AUTH-04)
type cmsLoginReq struct {
	Username string `json:"username" binding:"required"`
	Password string `json:"password" binding:"required"`
}

type loginAttemptState struct {
	FailCount   int
	LockedUntil time.Time
}

var (
	boLoginMu       sync.Mutex
	boLoginAttempts = make(map[string]*loginAttemptState)
)

func defaultLandingRoute(role string) string {
	switch strings.ToUpper(strings.TrimSpace(role)) {
	case "SUPER_ADMIN":
		return "/cms/dashboard"
	case "MARKETING_ADMIN":
		return "/cms/banners"
	case "LEGAL_COMPLIANCE":
		return "/cms/terms"
	case "FRAUD_ANALYST":
		return "/fds/alerts"
	case "CS_OFFICER":
		return "/cms/devices"
	case "AUDITOR":
		return "/fds/audit-logs"
	default:
		return "/cms/dashboard"
	}
}

func (h *AuthHandler) CMSLogin(c *gin.Context) {
	var req cmsLoginReq
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, models.Fail(err.Error()))
		return
	}

	uname := strings.TrimSpace(req.Username)
	boLoginMu.Lock()
	state, exists := boLoginAttempts[uname]
	if exists && time.Now().Before(state.LockedUntil) {
		remaining := int(time.Until(state.LockedUntil).Minutes()) + 1
		boLoginMu.Unlock()
		c.JSON(http.StatusTooManyRequests, models.Fail(
			fmt.Sprintf("akun terkunci sementara karena 5 kali gagal login. Coba lagi dalam %d menit", remaining),
		))
		return
	}
	boLoginMu.Unlock()

	row := h.dbGateway.QueryRowx("SELECT user_id, username, password, role FROM users WHERE username=? AND is_active=1", uname)
	var userID, username, pwdHash, role string
	if err := row.Scan(&userID, &username, &pwdHash, &role); err != nil {
		recordBOLoginFailure(uname)
		c.JSON(http.StatusUnauthorized, models.Fail("username atau password salah"))
		return
	}
	if bcrypt.CompareHashAndPassword([]byte(pwdHash), []byte(req.Password)) != nil {
		recordBOLoginFailure(uname)
		c.JSON(http.StatusUnauthorized, models.Fail("username atau password salah"))
		return
	}

	// Reset failure counter on success & update last_login_at
	boLoginMu.Lock()
	delete(boLoginAttempts, uname)
	boLoginMu.Unlock()
	_, _ = h.dbGateway.Exec("UPDATE users SET last_login_at=NOW() WHERE user_id=?", userID)

	token, _ := jwt.GenerateCMSToken(userID, role, 8)
	// Set HTTP-only cookie (8 jam) sesuai PRD BO-AUTH-02
	c.SetSameSite(http.SameSiteLaxMode)
	c.SetCookie("bo_session_token", token, 8*3600, "/", "", false, true)

	c.JSON(http.StatusOK, models.OK(gin.H{
		"access_token":  token,
		"role":          role,
		"username":      username,
		"user_id":       userID,
		"landing_route": defaultLandingRoute(role),
	}, "login berhasil"))
}

func recordBOLoginFailure(username string) {
	boLoginMu.Lock()
	defer boLoginMu.Unlock()
	state, ok := boLoginAttempts[username]
	if !ok {
		state = &loginAttemptState{}
		boLoginAttempts[username] = state
	}
	if !state.LockedUntil.IsZero() && time.Now().After(state.LockedUntil) {
		state.FailCount = 0
		state.LockedUntil = time.Time{}
	}
	state.FailCount++
	if state.FailCount >= 5 {
		state.LockedUntil = time.Now().Add(30 * time.Minute)
	}
}

func (h *AuthHandler) BOLogout(c *gin.Context) {
	c.SetSameSite(http.SameSiteLaxMode)
	c.SetCookie("bo_session_token", "", -1, "/", "", false, true)
	c.JSON(http.StatusOK, models.OK(nil, "logout berhasil"))
}

func (h *AuthHandler) BOMe(c *gin.Context) {
	c.JSON(http.StatusOK, models.OK(gin.H{
		"user_id":       c.GetString("user_id"),
		"role":          c.GetString("role"),
		"landing_route": defaultLandingRoute(c.GetString("role")),
	}, "ok"))
}
