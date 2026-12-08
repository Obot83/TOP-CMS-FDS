package handlers

import (
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"fmt"
	"net/http"
	"strings"

	"github.com/danagung/mbanking-backend/internal/models"
	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
	"github.com/jmoiron/sqlx"
	"golang.org/x/crypto/bcrypt"
)

// MaskPhone masks phone numbers per UU PDP No. 27/2022 (e.g. 0812-****-5678).
func MaskPhone(phone string) string {
	if len(phone) <= 6 {
		return "****"
	}
	return phone[:4] + "-****-" + phone[len(phone)-4:]
}

// relevantHeaders menyaring header yang relevan untuk audit, tanpa menyimpan
// kredensial (Authorization/Cookie) dalam bentuk plaintext (ISO 27001 A.9 / UU PDP).
func relevantHeaders(c *gin.Context) string {
	h := map[string]string{
		"Content-Type":    c.GetHeader("Content-Type"),
		"X-Request-Id":    c.GetHeader("X-Request-Id"),
		"X-Forwarded-For": c.GetHeader("X-Forwarded-For"),
		"Origin":          c.GetHeader("Origin"),
	}
	b, _ := json.Marshal(h)
	return string(b)
}

// WriteAuditLog menulis baris audit_logs dengan hash-chain tamper-evident:
// setiap record menyimpan hash dirinya sendiri + hash record sebelumnya (mirip
// blockchain sederhana), sehingga perubahan/penghapusan baris lama akan merusak
// rantai hash dan terdeteksi saat diverifikasi (ISO 27001 A.12.4, PCI DSS 10.5).
func WriteAuditLog(db *sqlx.DB, userID, method, headers, url, statusCode, ip, userAgent string) {
	var prevHash string
	_ = db.Get(&prevHash, "SELECT COALESCE(record_hash,'') FROM audit_logs ORDER BY id DESC LIMIT 1")

	payload := strings.Join([]string{prevHash, userID, method, url, statusCode, ip}, "|")
	sum := sha256.Sum256([]byte(payload))
	recordHash := hex.EncodeToString(sum[:])

	db.Exec(`INSERT INTO audit_logs (user_id, method, headers, url, status_code, ip_address, user_agent, prev_hash, record_hash)
		VALUES (?,?,?,?,?,?,?,?,?)`,
		userID, method, headers, url, statusCode, ip, userAgent, prevHash, recordHash)
}

// AuditBOMiddleware records Back Office CRUD & state-changing activities to audit_logs (SEOJK MRTI).
func AuditBOMiddleware(db *sqlx.DB) gin.HandlerFunc {
	return func(c *gin.Context) {
		c.Next()
		if c.Request.Method == http.MethodGet || c.Request.Method == http.MethodOptions {
			return
		}
		uid := c.GetString("user_id")
		status := fmt.Sprintf("%d", c.Writer.Status())
		WriteAuditLog(db, uid, c.Request.Method, relevantHeaders(c), c.Request.RequestURI, status, c.ClientIP(), c.Request.UserAgent())
	}
}

// ===== CMS POPUPS (/api/v1/bo/cms/popups) =====

func (h *CMSHandler) ListPopups(c *gin.Context) {
	items := []models.CMSPopup{}
	if err := h.db.Select(&items, "SELECT * FROM cms_popups ORDER BY id DESC"); err != nil {
		c.JSON(http.StatusInternalServerError, models.Fail(err.Error()))
		return
	}
	c.JSON(http.StatusOK, models.OK(items, "ok"))
}

func (h *CMSHandler) GetActivePopups(c *gin.Context) {
	items := []models.CMSPopup{}
	_ = h.db.Select(&items, `SELECT * FROM cms_popups WHERE is_active=1 AND (start_time IS NULL OR start_time <= NOW()) AND (end_time IS NULL OR end_time >= NOW()) ORDER BY id DESC`)
	c.JSON(http.StatusOK, models.OK(items, "ok"))
}

func (h *CMSHandler) CreatePopup(c *gin.Context) {
	var p models.CMSPopup
	if err := c.ShouldBindJSON(&p); err != nil {
		c.JSON(http.StatusBadRequest, models.Fail(err.Error()))
		return
	}
	if p.Category == "" {
		p.Category = "PROMOTIONAL"
	}
	if p.Frequency == "" {
		p.Frequency = "ONCE_PER_SESSION"
	}
	if p.ButtonPrimaryText == "" {
		p.ButtonPrimaryText = "Mengerti"
	}
	res, err := h.db.Exec(
		`INSERT INTO cms_popups (title, content, image_url, category, frequency, button_primary_text, button_primary_action, button_secondary_text, button_secondary_action, is_active, start_time, end_time, created_by) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)`,
		p.Title, p.Content, p.ImageURL, p.Category, p.Frequency, p.ButtonPrimaryText, p.ButtonPrimaryAction, p.ButtonSecondaryText, p.ButtonSecondaryAction, p.IsActive, p.StartTime, p.EndTime, c.GetString("user_id"),
	)
	if err != nil {
		c.JSON(http.StatusInternalServerError, models.Fail(err.Error()))
		return
	}
	id, _ := res.LastInsertId()
	p.ID = uint64(id)
	c.JSON(http.StatusCreated, models.OK(p, "popup berhasil dibuat"))
}

func (h *CMSHandler) UpdatePopup(c *gin.Context) {
	var p models.CMSPopup
	if err := c.ShouldBindJSON(&p); err != nil {
		c.JSON(http.StatusBadRequest, models.Fail(err.Error()))
		return
	}
	_, err := h.db.Exec(
		`UPDATE cms_popups SET title=?, content=?, image_url=?, category=?, frequency=?, button_primary_text=?, button_primary_action=?, button_secondary_text=?, button_secondary_action=?, is_active=?, start_time=?, end_time=? WHERE id=?`,
		p.Title, p.Content, p.ImageURL, p.Category, p.Frequency, p.ButtonPrimaryText, p.ButtonPrimaryAction, p.ButtonSecondaryText, p.ButtonSecondaryAction, p.IsActive, p.StartTime, p.EndTime, c.Param("id"),
	)
	if err != nil {
		c.JSON(http.StatusInternalServerError, models.Fail(err.Error()))
		return
	}
	c.JSON(http.StatusOK, models.OK(nil, "popup diperbarui"))
}

func (h *CMSHandler) DeletePopup(c *gin.Context) {
	_, _ = h.db.Exec("DELETE FROM cms_popups WHERE id=?", c.Param("id"))
	c.JSON(http.StatusOK, models.OK(nil, "popup dihapus"))
}

// ===== CMS FAQS (/api/v1/bo/cms/faqs) =====

func (h *CMSHandler) ListFAQs(c *gin.Context) {
	items := []models.CMSFAQ{}
	if err := h.db.Select(&items, "SELECT * FROM cms_faqs ORDER BY priority ASC, id ASC"); err != nil {
		c.JSON(http.StatusInternalServerError, models.Fail(err.Error()))
		return
	}
	c.JSON(http.StatusOK, models.OK(items, "ok"))
}

func (h *CMSHandler) GetActiveFAQs(c *gin.Context) {
	items := []models.CMSFAQ{}
	_ = h.db.Select(&items, "SELECT * FROM cms_faqs WHERE is_active=1 ORDER BY priority ASC, id ASC")
	c.JSON(http.StatusOK, models.OK(items, "ok"))
}

func (h *CMSHandler) CreateFAQ(c *gin.Context) {
	var f models.CMSFAQ
	if err := c.ShouldBindJSON(&f); err != nil {
		c.JSON(http.StatusBadRequest, models.Fail(err.Error()))
		return
	}
	if f.CategoryID == 0 {
		f.CategoryID = 1
	}
	res, err := h.db.Exec(
		`INSERT INTO cms_faqs (category_id, question, answer, priority, is_active) VALUES (?,?,?,?,?)`,
		f.CategoryID, f.Question, f.Answer, f.Priority, f.IsActive,
	)
	if err != nil {
		c.JSON(http.StatusInternalServerError, models.Fail(err.Error()))
		return
	}
	id, _ := res.LastInsertId()
	f.ID = uint64(id)
	c.JSON(http.StatusCreated, models.OK(f, "FAQ berhasil dibuat"))
}

func (h *CMSHandler) UpdateFAQ(c *gin.Context) {
	var f models.CMSFAQ
	if err := c.ShouldBindJSON(&f); err != nil {
		c.JSON(http.StatusBadRequest, models.Fail(err.Error()))
		return
	}
	_, err := h.db.Exec(
		`UPDATE cms_faqs SET category_id=?, question=?, answer=?, priority=?, is_active=? WHERE id=?`,
		f.CategoryID, f.Question, f.Answer, f.Priority, f.IsActive, c.Param("id"),
	)
	if err != nil {
		c.JSON(http.StatusInternalServerError, models.Fail(err.Error()))
		return
	}
	c.JSON(http.StatusOK, models.OK(nil, "FAQ diperbarui"))
}

func (h *CMSHandler) DeleteFAQ(c *gin.Context) {
	_, _ = h.db.Exec("DELETE FROM cms_faqs WHERE id=?", c.Param("id"))
	c.JSON(http.StatusOK, models.OK(nil, "FAQ dihapus"))
}

// ===== FDS BLOCKED ACCOUNTS (/api/v1/bo/fds/blocked-accounts) =====

func (h *CMSHandler) ListBlockedAccounts(c *gin.Context) {
	items := []models.AccountBlocked{}
	err := h.db.Select(&items, `
		SELECT ab.id, ab.customer_id, c.name AS customer_name, c.phone_number,
		       ab.blocked_at, ab.unblocked_at, ab.reason_blocked, ab.reason_unblocked, ab.created_at
		FROM account_blocked ab
		LEFT JOIN customers c ON c.id = ab.customer_id
		ORDER BY ab.created_at DESC LIMIT 100
	`)
	if err != nil {
		c.JSON(http.StatusInternalServerError, models.Fail(err.Error()))
		return
	}
	// Apply UU PDP data masking to phone numbers
	for i := range items {
		if items[i].PhoneNumber != nil {
			masked := MaskPhone(*items[i].PhoneNumber)
			items[i].PhoneNumber = &masked
		}
	}
	c.JSON(http.StatusOK, models.OK(items, "ok"))
}

func (h *CMSHandler) UnblockAccount(c *gin.Context) {
	customerID := c.Param("customer_id")
	var req struct {
		Reason string `json:"reason"`
	}
	_ = c.ShouldBindJSON(&req)
	if req.Reason == "" {
		req.Reason = "Pembukaan blokir terverifikasi oleh Fraud Analyst / Berita Acara CS"
	}
	_, err := h.db.Exec(
		`UPDATE account_blocked SET unblocked_at=NOW(), reason_unblocked=? WHERE customer_id=? AND unblocked_at IS NULL`,
		req.Reason, customerID,
	)
	if err != nil {
		c.JSON(http.StatusInternalServerError, models.Fail(err.Error()))
		return
	}
	_, _ = h.db.Exec(
		`UPDATE fds_alerts SET status='RESOLVED', review_note=?, reviewed_by=?, reviewed_at=NOW() WHERE customer_id=? AND status='OPEN'`,
		req.Reason, c.GetString("user_id"), customerID,
	)
	c.JSON(http.StatusOK, models.OK(nil, "blokir akun berhasil dibuka"))
}

// ===== ADMIN: BACKOFFICE USERS (/api/v1/bo/admin/users) =====

type AdminHandler struct {
	db        *sqlx.DB
	dbGateway *sqlx.DB
}

func NewAdminHandler(db *sqlx.DB, dbGateway *sqlx.DB) *AdminHandler {
	return &AdminHandler{db: db, dbGateway: dbGateway}
}

func (h *AdminHandler) ListBOUsers(c *gin.Context) {
	users := []models.BOUser{}
	if err := h.dbGateway.Select(&users, `SELECT user_id, username, role, full_name, email, is_active, last_login_at, created_at FROM users ORDER BY created_at DESC`); err != nil {
		c.JSON(http.StatusInternalServerError, models.Fail(err.Error()))
		return
	}
	c.JSON(http.StatusOK, models.OK(users, "ok"))
}

func (h *AdminHandler) CreateBOUser(c *gin.Context) {
	var req struct {
		Username string  `json:"username" binding:"required"`
		Password string  `json:"password" binding:"required,min=8"`
		Role     string  `json:"role" binding:"required"`
		FullName *string `json:"full_name"`
		Email    *string `json:"email"`
		IsActive bool    `json:"is_active"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, models.Fail(err.Error()))
		return
	}
	hash, err := bcrypt.GenerateFromPassword([]byte(req.Password), 10)
	if err != nil {
		c.JSON(http.StatusInternalServerError, models.Fail("gagal hash password"))
		return
	}
	uid := "usr-" + uuid.New().String()[:8]
	role := strings.ToUpper(strings.TrimSpace(req.Role))
	_, err = h.dbGateway.Exec(
		`INSERT INTO users (user_id, username, password, role, full_name, email, is_active) VALUES (?,?,?,?,?,?,?)`,
		uid, strings.TrimSpace(req.Username), string(hash), role, req.FullName, req.Email, req.IsActive,
	)
	if err != nil {
		c.JSON(http.StatusBadRequest, models.Fail(err.Error()))
		return
	}
	c.JSON(http.StatusCreated, models.OK(gin.H{"user_id": uid, "username": req.Username, "role": role}, "user berhasil dibuat"))
}

func (h *AdminHandler) UpdateBOUser(c *gin.Context) {
	var req struct {
		Role     string  `json:"role" binding:"required"`
		FullName *string `json:"full_name"`
		Email    *string `json:"email"`
		IsActive bool    `json:"is_active"`
		Password string  `json:"password"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, models.Fail(err.Error()))
		return
	}
	role := strings.ToUpper(strings.TrimSpace(req.Role))
	if req.Password != "" {
		hash, _ := bcrypt.GenerateFromPassword([]byte(req.Password), 10)
		_, err := h.dbGateway.Exec(
			`UPDATE users SET role=?, full_name=?, email=?, is_active=?, password=? WHERE user_id=?`,
			role, req.FullName, req.Email, req.IsActive, string(hash), c.Param("id"),
		)
		if err != nil {
			c.JSON(http.StatusInternalServerError, models.Fail(err.Error()))
			return
		}
	} else {
		_, err := h.dbGateway.Exec(
			`UPDATE users SET role=?, full_name=?, email=?, is_active=? WHERE user_id=?`,
			role, req.FullName, req.Email, req.IsActive, c.Param("id"),
		)
		if err != nil {
			c.JSON(http.StatusInternalServerError, models.Fail(err.Error()))
			return
		}
	}
	c.JSON(http.StatusOK, models.OK(nil, "user diperbarui"))
}

func (h *AdminHandler) DeleteBOUser(c *gin.Context) {
	_, _ = h.dbGateway.Exec("DELETE FROM users WHERE user_id=?", c.Param("id"))
	c.JSON(http.StatusOK, models.OK(nil, "user dihapus"))
}

// ===== AUDIT LOGS (/api/v1/bo/admin/audit-logs & /api/v1/bo/fds/audit-logs) =====

func (h *AdminHandler) ListAuditLogs(c *gin.Context) {
	logs := []models.AuditLog{}
	query := `SELECT id, user_id, method, url, status_code, ip_address, user_agent, created_at FROM audit_logs`
	args := []interface{}{}
	if prefix := c.Query("prefix"); prefix != "" {
		query += ` WHERE url LIKE ?`
		args = append(args, "%"+prefix+"%")
	}
	query += ` ORDER BY id DESC LIMIT 200`
	if err := h.db.Select(&logs, query, args...); err != nil {
		c.JSON(http.StatusInternalServerError, models.Fail(err.Error()))
		return
	}
	c.JSON(http.StatusOK, models.OK(logs, "ok"))
}

// ListRiskScores (#7) - skor risiko gabungan per nasabah, bukan alert yang berdiri sendiri.
func (h *CMSHandler) ListRiskScores(c *gin.Context) {
	rows, err := h.db.Queryx(`SELECT crs.*, c.name AS customer_name, c.phone_number FROM customer_risk_scores crs
		LEFT JOIN customers c ON c.id = crs.customer_id ORDER BY crs.risk_score DESC LIMIT 100`)
	if err != nil {
		c.JSON(http.StatusInternalServerError, models.Fail(err.Error()))
		return
	}
	defer rows.Close()
	var results []map[string]interface{}
	for rows.Next() {
		row := make(map[string]interface{})
		rows.MapScan(row)
		for k, v := range row {
			if b, ok := v.([]byte); ok {
				row[k] = string(b)
			}
		}
		results = append(results, row)
	}
	c.JSON(http.StatusOK, models.OK(results, "ok"))
}

// VerifyAuditLogChain memvalidasi integritas hash-chain audit_logs: setiap
// record_hash harus konsisten dengan prev_hash + isinya. Jika ada baris yang
// diubah/dihapus di luar aplikasi, rantai akan putus dan terdeteksi di sini.
func (h *AdminHandler) VerifyAuditLogChain(c *gin.Context) {
	type row struct {
		ID         int64  `db:"id"`
		UserID     string `db:"user_id"`
		Method     string `db:"method"`
		URL        string `db:"url"`
		StatusCode string `db:"status_code"`
		IPAddress  string `db:"ip_address"`
		PrevHash   string `db:"prev_hash"`
		RecordHash string `db:"record_hash"`
	}
	var rows []row
	if err := h.db.Select(&rows, `SELECT id, COALESCE(user_id,'') user_id, method, url, COALESCE(status_code,'') status_code,
		ip_address, COALESCE(prev_hash,'') prev_hash, COALESCE(record_hash,'') record_hash FROM audit_logs ORDER BY id ASC`); err != nil {
		c.JSON(http.StatusInternalServerError, models.Fail(err.Error()))
		return
	}

	var broken []int64
	expectedPrev := ""
	for _, r := range rows {
		if r.RecordHash == "" {
			expectedPrev = "" // baris lama sebelum hash-chain diaktifkan: lewati tanpa memutus rantai
			continue
		}
		payload := strings.Join([]string{expectedPrev, r.UserID, r.Method, r.URL, r.StatusCode, r.IPAddress}, "|")
		sum := sha256.Sum256([]byte(payload))
		computed := hex.EncodeToString(sum[:])
		if r.PrevHash != expectedPrev || computed != r.RecordHash {
			broken = append(broken, r.ID)
		}
		expectedPrev = r.RecordHash
	}

	c.JSON(http.StatusOK, models.OK(gin.H{
		"total_records": len(rows),
		"valid":         len(broken) == 0,
		"broken_at_ids": broken,
	}, "ok"))
}
