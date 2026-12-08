package handlers

import (
	"net/http"
	"strings"

	"github.com/danagung/mbanking-backend/internal/models"
	"github.com/gin-gonic/gin"
)

// ===== FDS: KONFIGURASI PARAMETER (fds_parameter_configs) =====

func (h *CMSHandler) ListFDSParamConfigs(c *gin.Context) {
	items := []models.FDSParameterConfig{}
	if err := h.db.Select(&items, "SELECT * FROM fds_parameter_configs ORDER BY kode_parameter ASC"); err != nil {
		c.JSON(http.StatusInternalServerError, models.Fail(err.Error()))
		return
	}
	c.JSON(http.StatusOK, models.OK(items, "ok"))
}

func (h *CMSHandler) CreateFDSParamConfig(c *gin.Context) {
	var p models.FDSParameterConfig
	if err := c.ShouldBindJSON(&p); err != nil {
		c.JSON(http.StatusBadRequest, models.Fail(err.Error()))
		return
	}
	p.KodeParameter = strings.ToUpper(strings.TrimSpace(p.KodeParameter))
	res, err := h.db.Exec(`INSERT INTO fds_parameter_configs (kode_parameter,nama_parameter,deskripsi,nilai_default,tipe,tindakan,is_active,updated_by) VALUES (?,?,?,?,?,?,?,?)`,
		p.KodeParameter, p.NamaParameter, p.Deskripsi, p.NilaiDefault, p.Tipe, p.Tindakan, p.IsActive, c.GetString("user_id"))
	if err != nil {
		c.JSON(fdsParamErrStatus(err), models.Fail(fdsParamErrMsg(err)))
		return
	}
	id, _ := res.LastInsertId()
	p.ID = uint64(id)
	c.JSON(http.StatusCreated, models.OK(p, "parameter berhasil dibuat"))
}

func (h *CMSHandler) UpdateFDSParamConfig(c *gin.Context) {
	var p models.FDSParameterConfig
	if err := c.ShouldBindJSON(&p); err != nil {
		c.JSON(http.StatusBadRequest, models.Fail(err.Error()))
		return
	}
	p.KodeParameter = strings.ToUpper(strings.TrimSpace(p.KodeParameter))
	_, err := h.db.Exec(`UPDATE fds_parameter_configs SET kode_parameter=?,nama_parameter=?,deskripsi=?,nilai_default=?,tipe=?,tindakan=?,is_active=?,updated_by=? WHERE id=?`,
		p.KodeParameter, p.NamaParameter, p.Deskripsi, p.NilaiDefault, p.Tipe, p.Tindakan, p.IsActive, c.GetString("user_id"), c.Param("id"))
	if err != nil {
		c.JSON(fdsParamErrStatus(err), models.Fail(fdsParamErrMsg(err)))
		return
	}
	c.JSON(http.StatusOK, models.OK(nil, "parameter diperbarui"))
}

func (h *CMSHandler) DeleteFDSParamConfig(c *gin.Context) {
	if _, err := h.db.Exec("DELETE FROM fds_parameter_configs WHERE id=?", c.Param("id")); err != nil {
		c.JSON(http.StatusInternalServerError, models.Fail(err.Error()))
		return
	}
	c.JSON(http.StatusOK, models.OK(nil, "parameter dihapus"))
}

// ===== FDS: LIST PARAMETER (fds_parameters) =====

func (h *CMSHandler) ListFDSParameters(c *gin.Context) {
	query := "SELECT * FROM fds_parameters"
	args := []interface{}{}
	if kategori := c.Query("kategori"); kategori != "" {
		query += " WHERE kategori=?"
		args = append(args, kategori)
	}
	// Urut per huruf kode lalu nomornya (A1, A2, ..., B9, B10)
	query += " ORDER BY LEFT(kode,1) ASC, CAST(SUBSTRING(kode,2) AS UNSIGNED) ASC, kode ASC"

	items := []models.FDSParameter{}
	if err := h.db.Select(&items, query, args...); err != nil {
		c.JSON(http.StatusInternalServerError, models.Fail(err.Error()))
		return
	}
	c.JSON(http.StatusOK, models.OK(items, "ok"))
}

func (h *CMSHandler) CreateFDSParameter(c *gin.Context) {
	var p models.FDSParameter
	if err := c.ShouldBindJSON(&p); err != nil {
		c.JSON(http.StatusBadRequest, models.Fail(err.Error()))
		return
	}
	p.Kode = strings.ToUpper(strings.TrimSpace(p.Kode))
	res, err := h.db.Exec(`INSERT INTO fds_parameters (kode,kategori,parameter,keterangan,aksi,penerapan,field_dipantau,logika_deteksi,tindakan_logika,is_active,updated_by) VALUES (?,?,?,?,?,?,?,?,?,?,?)`,
		p.Kode, p.Kategori, p.Parameter, p.Keterangan, p.Aksi, p.Penerapan, p.FieldDipantau, p.LogikaDeteksi, p.TindakanLogika, p.IsActive, c.GetString("user_id"))
	if err != nil {
		c.JSON(fdsParamErrStatus(err), models.Fail(fdsParamErrMsg(err)))
		return
	}
	id, _ := res.LastInsertId()
	p.ID = uint64(id)
	c.JSON(http.StatusCreated, models.OK(p, "parameter berhasil dibuat"))
}

func (h *CMSHandler) UpdateFDSParameter(c *gin.Context) {
	var p models.FDSParameter
	if err := c.ShouldBindJSON(&p); err != nil {
		c.JSON(http.StatusBadRequest, models.Fail(err.Error()))
		return
	}
	p.Kode = strings.ToUpper(strings.TrimSpace(p.Kode))
	_, err := h.db.Exec(`UPDATE fds_parameters SET kode=?,kategori=?,parameter=?,keterangan=?,aksi=?,penerapan=?,field_dipantau=?,logika_deteksi=?,tindakan_logika=?,is_active=?,updated_by=? WHERE id=?`,
		p.Kode, p.Kategori, p.Parameter, p.Keterangan, p.Aksi, p.Penerapan, p.FieldDipantau, p.LogikaDeteksi, p.TindakanLogika, p.IsActive, c.GetString("user_id"), c.Param("id"))
	if err != nil {
		c.JSON(fdsParamErrStatus(err), models.Fail(fdsParamErrMsg(err)))
		return
	}
	c.JSON(http.StatusOK, models.OK(nil, "parameter diperbarui"))
}

func (h *CMSHandler) DeleteFDSParameter(c *gin.Context) {
	if _, err := h.db.Exec("DELETE FROM fds_parameters WHERE id=?", c.Param("id")); err != nil {
		c.JSON(http.StatusInternalServerError, models.Fail(err.Error()))
		return
	}
	c.JSON(http.StatusOK, models.OK(nil, "parameter dihapus"))
}

func isDuplicateKey(err error) bool { return strings.Contains(err.Error(), "Error 1062") }

func fdsParamErrStatus(err error) int {
	if isDuplicateKey(err) {
		return http.StatusConflict
	}
	return http.StatusInternalServerError
}

func fdsParamErrMsg(err error) string {
	if isDuplicateKey(err) {
		return "kode parameter sudah digunakan"
	}
	return err.Error()
}
