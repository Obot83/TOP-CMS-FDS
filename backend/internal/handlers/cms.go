package handlers

import (
	"fmt"
	"math"
	"net/http"
	"os"
	"path/filepath"
	"strconv"
	"strings"
	"time"

	"github.com/danagung/mbanking-backend/internal/config"
	"github.com/danagung/mbanking-backend/internal/models"
	"github.com/gin-gonic/gin"
	"github.com/jmoiron/sqlx"
)

type CMSHandler struct{ db *sqlx.DB }

func NewCMSHandler(db *sqlx.DB) *CMSHandler { return &CMSHandler{db: db} }

// ===== BANNERS =====

func (h *CMSHandler) ListBanners(c *gin.Context) {
	page, _ := strconv.Atoi(c.DefaultQuery("page", "1"))
	limit, _ := strconv.Atoi(c.DefaultQuery("limit", "10"))
	offset := (page - 1) * limit

	var banners []models.CMSBanner
	var total int64
	h.db.Get(&total, "SELECT COUNT(*) FROM cms_banners")
	h.db.Select(&banners, "SELECT * FROM cms_banners ORDER BY priority ASC LIMIT ? OFFSET ?", limit, offset)

	c.JSON(http.StatusOK, models.PaginatedResponse{
		Success: true, Message: "ok", Data: banners,
		Total: total, Page: page, Limit: limit,
		TotalPages: int(math.Ceil(float64(total) / float64(limit))),
	})
}

func (h *CMSHandler) GetActiveBanners(c *gin.Context) {
	var banners []models.CMSBanner
	h.db.Select(&banners, "SELECT * FROM cms_banners WHERE is_active=1 AND (start_time IS NULL OR start_time <= NOW()) AND (end_time IS NULL OR end_time >= NOW()) ORDER BY priority ASC")
	c.JSON(http.StatusOK, models.OK(banners, "ok"))
}

func (h *CMSHandler) CreateBanner(c *gin.Context) {
	var b models.CMSBanner
	if err := c.ShouldBindJSON(&b); err != nil {
		c.JSON(http.StatusBadRequest, models.Fail(err.Error()))
		return
	}
	res, err := h.db.Exec(`INSERT INTO cms_banners (title,description,image_url,action_type,action_value,priority,start_time,end_time,is_active,created_by) VALUES (?,?,?,?,?,?,?,?,?,?)`,
		b.Title, b.Description, b.ImageURL, b.ActionType, b.ActionValue, b.Priority, b.StartTime, b.EndTime, b.IsActive, c.GetString("user_id"))
	if err != nil {
		c.JSON(http.StatusInternalServerError, models.Fail(err.Error()))
		return
	}
	id, _ := res.LastInsertId()
	b.ID = uint64(id)
	c.JSON(http.StatusCreated, models.OK(b, "banner berhasil dibuat"))
}

func (h *CMSHandler) UpdateBanner(c *gin.Context) {
	id := c.Param("id")
	var b models.CMSBanner
	if err := c.ShouldBindJSON(&b); err != nil {
		c.JSON(http.StatusBadRequest, models.Fail(err.Error()))
		return
	}
	_, err := h.db.Exec(`UPDATE cms_banners SET title=?,description=?,image_url=?,action_type=?,action_value=?,priority=?,start_time=?,end_time=?,is_active=?,updated_by=? WHERE id=?`,
		b.Title, b.Description, b.ImageURL, b.ActionType, b.ActionValue, b.Priority, b.StartTime, b.EndTime, b.IsActive, c.GetString("user_id"), id)
	if err != nil {
		c.JSON(http.StatusInternalServerError, models.Fail(err.Error()))
		return
	}
	c.JSON(http.StatusOK, models.OK(nil, "banner diperbarui"))
}

func (h *CMSHandler) DeleteBanner(c *gin.Context) {
	id := c.Param("id")
	h.db.Exec("DELETE FROM cms_banners WHERE id=?", id)
	c.JSON(http.StatusOK, models.OK(nil, "banner dihapus"))
}

func (h *CMSHandler) UploadBanner(c *gin.Context) {
	file, err := c.FormFile("file")
	if err != nil {
		file, err = c.FormFile("image")
	}
	if err != nil {
		c.JSON(http.StatusBadRequest, models.Fail("file gambar wajib diunggah"))
		return
	}

	// Maksimal 5MB
	if file.Size > 5*1024*1024 {
		c.JSON(http.StatusBadRequest, models.Fail("ukuran gambar maksimal 5MB"))
		return
	}

	// Validasi ekstensi
	ext := strings.ToLower(filepath.Ext(file.Filename))
	if ext != ".jpg" && ext != ".jpeg" && ext != ".png" && ext != ".webp" && ext != ".gif" {
		c.JSON(http.StatusBadRequest, models.Fail("format file harus JPG, JPEG, PNG, WEBP, atau GIF"))
		return
	}

	cfg := config.Get()
	uploadDir := filepath.Join(cfg.UploadPath, "banners")
	if err := os.MkdirAll(uploadDir, 0755); err != nil {
		c.JSON(http.StatusInternalServerError, models.Fail("gagal membuat direktori upload: "+err.Error()))
		return
	}

	filename := fmt.Sprintf("banner_%d%s", time.Now().UnixNano(), ext)
	dst := filepath.Join(uploadDir, filename)
	if err := c.SaveUploadedFile(file, dst); err != nil {
		c.JSON(http.StatusInternalServerError, models.Fail("gagal menyimpan file: "+err.Error()))
		return
	}

	relURL := fmt.Sprintf("/uploads/banners/%s", filename)
	scheme := "http"
	if c.Request.TLS != nil || c.GetHeader("X-Forwarded-Proto") == "https" {
		scheme = "https"
	}
	fullURL := fmt.Sprintf("%s://%s%s", scheme, c.Request.Host, relURL)

	c.JSON(http.StatusOK, gin.H{
		"success": true,
		"message": "gambar berhasil diunggah",
		"data": gin.H{
			"filename": filename,
			"url":      relURL,
			"full_url": fullURL,
		},
	})
}

// ===== TERMS & CONDITIONS =====

func (h *CMSHandler) ListTerms(c *gin.Context) {
	var terms []models.CMSTermsPolicy
	h.db.Select(&terms, "SELECT * FROM cms_terms_policies ORDER BY category, effective_date DESC")
	c.JSON(http.StatusOK, models.OK(terms, "ok"))
}

func (h *CMSHandler) GetTermsBySlug(c *gin.Context) {
	slug := c.Param("slug")
	var t models.CMSTermsPolicy
	if err := h.db.Get(&t, "SELECT * FROM cms_terms_policies WHERE slug=? AND is_active=1", slug); err != nil {
		c.JSON(http.StatusNotFound, models.Fail("tidak ditemukan"))
		return
	}
	c.JSON(http.StatusOK, models.OK(t, "ok"))
}

func (h *CMSHandler) CreateTerms(c *gin.Context) {
	var t models.CMSTermsPolicy
	if err := c.ShouldBindJSON(&t); err != nil {
		c.JSON(http.StatusBadRequest, models.Fail(err.Error()))
		return
	}
	res, err := h.db.Exec(`INSERT INTO cms_terms_policies (slug,title,category,content,version,effective_date,is_active,updated_by) VALUES (?,?,?,?,?,?,?,?)`,
		t.Slug, t.Title, t.Category, t.Content, t.Version, t.EffectiveDate, t.IsActive, c.GetString("user_id"))
	if err != nil {
		c.JSON(http.StatusInternalServerError, models.Fail(err.Error()))
		return
	}
	id, _ := res.LastInsertId()
	t.ID = uint64(id)
	c.JSON(http.StatusCreated, models.OK(t, "T&C berhasil dibuat"))
}

func (h *CMSHandler) UpdateTerms(c *gin.Context) {
	id := c.Param("id")
	var t models.CMSTermsPolicy
	if err := c.ShouldBindJSON(&t); err != nil {
		c.JSON(http.StatusBadRequest, models.Fail(err.Error()))
		return
	}
	// Save version history
	var old models.CMSTermsPolicy
	h.db.Get(&old, "SELECT * FROM cms_terms_policies WHERE id=?", id)
	h.db.Exec(`INSERT INTO cms_terms_policy_versions (terms_policy_id,version,content,effective_date,created_by) VALUES (?,?,?,?,?)`,
		id, old.Version, old.Content, old.EffectiveDate, c.GetString("user_id"))
	_, err := h.db.Exec(`UPDATE cms_terms_policies SET title=?,category=?,content=?,version=?,effective_date=?,is_active=?,updated_by=? WHERE id=?`,
		t.Title, t.Category, t.Content, t.Version, t.EffectiveDate, t.IsActive, c.GetString("user_id"), id)
	if err != nil {
		c.JSON(http.StatusInternalServerError, models.Fail(err.Error()))
		return
	}
	c.JSON(http.StatusOK, models.OK(nil, "T&C diperbarui"))
}

// ===== MENU LAYOUT =====

func (h *CMSHandler) ListMenus(c *gin.Context) {
	var menus []models.CMSMenuLayout
	h.db.Select(&menus, "SELECT * FROM cms_menu_layouts ORDER BY priority ASC")
	c.JSON(http.StatusOK, models.OK(menus, "ok"))
}

func (h *CMSHandler) GetActiveMenus(c *gin.Context) {
	var menus []models.CMSMenuLayout
	h.db.Select(&menus, "SELECT * FROM cms_menu_layouts WHERE is_active=1 AND is_visible=1 ORDER BY priority ASC")
	c.JSON(http.StatusOK, models.OK(menus, "ok"))
}

func (h *CMSHandler) CreateMenu(c *gin.Context) {
	var m models.CMSMenuLayout
	if err := c.ShouldBindJSON(&m); err != nil {
		c.JSON(http.StatusBadRequest, models.Fail(err.Error()))
		return
	}
	res, err := h.db.Exec(`INSERT INTO cms_menu_layouts (code,title,icon_name,route,badge_text,badge_color,priority,is_visible,is_active) VALUES (?,?,?,?,?,?,?,?,?)`,
		m.Code, m.Title, m.IconName, m.Route, m.BadgeText, m.BadgeColor, m.Priority, m.IsVisible, m.IsActive)
	if err != nil {
		c.JSON(http.StatusInternalServerError, models.Fail(err.Error()))
		return
	}
	id, _ := res.LastInsertId()
	m.ID = uint64(id)
	c.JSON(http.StatusCreated, models.OK(m, "menu berhasil dibuat"))
}

func (h *CMSHandler) UpdateMenu(c *gin.Context) {
	id := c.Param("id")
	var m models.CMSMenuLayout
	if err := c.ShouldBindJSON(&m); err != nil {
		c.JSON(http.StatusBadRequest, models.Fail(err.Error()))
		return
	}
	h.db.Exec(`UPDATE cms_menu_layouts SET code=?,title=?,icon_name=?,route=?,badge_text=?,badge_color=?,priority=?,is_visible=?,is_active=? WHERE id=?`,
		m.Code, m.Title, m.IconName, m.Route, m.BadgeText, m.BadgeColor, m.Priority, m.IsVisible, m.IsActive, id)
	c.JSON(http.StatusOK, models.OK(nil, "menu diperbarui"))
}

func (h *CMSHandler) DeleteMenu(c *gin.Context) {
	h.db.Exec("DELETE FROM cms_menu_layouts WHERE id=?", c.Param("id"))
	c.JSON(http.StatusOK, models.OK(nil, "menu dihapus"))
}

// ===== FDS ALERTS =====

func (h *CMSHandler) ListFDSAlerts(c *gin.Context) {
	page, _ := strconv.Atoi(c.DefaultQuery("page", "1"))
	limit, _ := strconv.Atoi(c.DefaultQuery("limit", "20"))
	offset := (page - 1) * limit
	status := c.DefaultQuery("status", "")

	query := "SELECT f.*, c.name as customer_name, c.phone_number FROM fds_alerts f LEFT JOIN customers c ON c.id=f.customer_id"
	args := []interface{}{}
	if status != "" {
		query += " WHERE f.status=?"
		args = append(args, status)
	}
	query += " ORDER BY f.created_at DESC LIMIT ? OFFSET ?"
	args = append(args, limit, offset)

	rows, err := h.db.Queryx(query, args...)
	if err != nil {
		c.JSON(http.StatusInternalServerError, models.Fail(err.Error()))
		return
	}
	defer rows.Close()
	var results []map[string]interface{}
	for rows.Next() {
		row := make(map[string]interface{})
		rows.MapScan(row)
		// Driver MySQL mengembalikan kolom teks sebagai []byte, yang akan
		// menjadi base64 di JSON bila tidak diubah ke string.
		for k, v := range row {
			if b, ok := v.([]byte); ok {
				row[k] = string(b)
			}
		}
		results = append(results, row)
	}

	var total int64
	h.db.Get(&total, "SELECT COUNT(*) FROM fds_alerts")
	c.JSON(http.StatusOK, models.PaginatedResponse{
		Success: true, Message: "ok", Data: results,
		Total: total, Page: page, Limit: limit,
		TotalPages: int(math.Ceil(float64(total) / float64(limit))),
	})
}

func (h *CMSHandler) ReviewFDSAlert(c *gin.Context) {
	id := c.Param("id")
	var req struct {
		Status string `json:"status" binding:"required"`
		Note   string `json:"note"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, models.Fail(err.Error()))
		return
	}
	switch req.Status {
	case "OPEN", "REVIEWED", "RESOLVED", "FALSE_POSITIVE", "CLOSED":
	default:
		c.JSON(http.StatusBadRequest, models.Fail("status tidak valid"))
		return
	}
	res, err := h.db.Exec(`UPDATE fds_alerts SET status=?,review_note=?,reviewed_by=?,reviewed_at=NOW() WHERE id=?`,
		req.Status, req.Note, c.GetString("user_id"), id)
	if err != nil {
		c.JSON(http.StatusInternalServerError, models.Fail(err.Error()))
		return
	}
	if n, _ := res.RowsAffected(); n == 0 {
		var cnt int
		h.db.Get(&cnt, "SELECT COUNT(*) FROM fds_alerts WHERE id=?", id)
		if cnt == 0 {
			c.JSON(http.StatusNotFound, models.Fail("alert tidak ditemukan"))
			return
		}
	}
	c.JSON(http.StatusOK, models.OK(nil, "alert diperbarui"))
}

// ===== DEVICE CHANGE MANAGEMENT =====

func (h *CMSHandler) ListDeviceChangeRequests(c *gin.Context) {
	rows, _ := h.db.Queryx(`SELECT d.*, c.name, c.phone_number FROM account_device_logs d LEFT JOIN customers c ON c.id=d.customer_id WHERE d.event_type='DEVICE_CHANGE_REQUEST' ORDER BY d.created_at DESC LIMIT 100`)
	defer rows.Close()
	var results []map[string]interface{}
	for rows.Next() {
		row := make(map[string]interface{})
		rows.MapScan(row)
		results = append(results, row)
	}
	c.JSON(http.StatusOK, models.OK(results, "ok"))
}

func (h *CMSHandler) ApproveDeviceChange(c *gin.Context) {
	id := c.Param("id")
	h.db.Exec("UPDATE account_device_logs SET event_type='DEVICE_CHANGE_APPROVED' WHERE id=?", id)
	c.JSON(http.StatusOK, models.OK(nil, "permintaan pindah perangkat disetujui"))
}
