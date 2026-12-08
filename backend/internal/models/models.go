package models

import "time"

type Customer struct {
	ID           string     `db:"id" json:"id"`
	CBSID        *string    `db:"cbs_id" json:"cbs_id"`
	NIK          *string    `db:"nik" json:"nik"`
	Name         *string    `db:"name" json:"name"`
	PhoneNumber  string     `db:"phone_number" json:"phone_number"`
	DOB          *time.Time `db:"dob" json:"dob"`
	PasswordHash *string    `db:"password_hash" json:"-"`
	PINHash      *string    `db:"pin_hash" json:"-"`
	IsActive     bool       `db:"is_active" json:"is_active"`
	CreatedAt    time.Time  `db:"created_at" json:"created_at"`
	UpdatedAt    *time.Time `db:"updated_at" json:"updated_at"`
}

type AccountDevice struct {
	ID             uint64     `db:"id" json:"id"`
	CustomerID     string     `db:"customer_id" json:"customer_id"`
	DeviceID       string     `db:"device_id" json:"device_id"`
	DeviceName     *string    `db:"device_name" json:"device_name"`
	Platform       *string    `db:"platform" json:"platform"`
	DeviceModel    *string    `db:"device_model" json:"device_model"`
	AppVersion     *string    `db:"app_version" json:"app_version"`
	NotificationID *string    `db:"notification_id" json:"notification_id"`
	IsActive       bool       `db:"is_active" json:"is_active"`
	LastLoginAt    *time.Time `db:"last_login_at" json:"last_login_at"`
	CreatedAt      time.Time  `db:"created_at" json:"created_at"`
}

type CustomerAccount struct {
	ID          string     `db:"id" json:"id"`
	CustomerID  string     `db:"customer_id" json:"customer_id"`
	AccountNo   *string    `db:"account_no" json:"account_no"`
	ProductCode *string    `db:"product_code" json:"product_code"`
	ProductName *string    `db:"product_name" json:"product_name"`
	AccountType string     `db:"account_type" json:"account_type"`
	Currency    string     `db:"currency" json:"currency"`
	Status      string     `db:"status" json:"status"`
	OpenedAt    *time.Time `db:"opened_at" json:"opened_at"`
	CreatedAt   time.Time  `db:"created_at" json:"created_at"`
}

type CMSBanner struct {
	ID          uint64     `db:"id" json:"id"`
	Title       string     `db:"title" json:"title"`
	Description *string    `db:"description" json:"description"`
	ImageURL    string     `db:"image_url" json:"image_url"`
	ActionType  string     `db:"action_type" json:"action_type"`
	ActionValue *string    `db:"action_value" json:"action_value"`
	Priority    int        `db:"priority" json:"priority"`
	StartTime   *time.Time `db:"start_time" json:"start_time"`
	EndTime     *time.Time `db:"end_time" json:"end_time"`
	IsActive    bool       `db:"is_active" json:"is_active"`
	CreatedBy   *string    `db:"created_by" json:"created_by"`
	CreatedAt   time.Time  `db:"created_at" json:"created_at"`
	UpdatedAt   time.Time  `db:"updated_at" json:"updated_at"`
}

type CMSTermsPolicy struct {
	ID            uint64    `db:"id" json:"id"`
	Slug          string    `db:"slug" json:"slug"`
	Title         string    `db:"title" json:"title"`
	Category      string    `db:"category" json:"category"`
	Content       string    `db:"content" json:"content"`
	Version       string    `db:"version" json:"version"`
	EffectiveDate time.Time `db:"effective_date" json:"effective_date"`
	IsActive      bool      `db:"is_active" json:"is_active"`
	UpdatedBy     *string   `db:"updated_by" json:"updated_by"`
	CreatedAt     time.Time `db:"created_at" json:"created_at"`
	UpdatedAt     time.Time `db:"updated_at" json:"updated_at"`
}

type CMSMenuLayout struct {
	ID         uint64    `db:"id" json:"id"`
	Code       string    `db:"code" json:"code"`
	Title      string    `db:"title" json:"title"`
	IconName   string    `db:"icon_name" json:"icon_name"`
	Route      string    `db:"route" json:"route"`
	BadgeText  *string   `db:"badge_text" json:"badge_text"`
	BadgeColor *string   `db:"badge_color" json:"badge_color"`
	Priority   int       `db:"priority" json:"priority"`
	IsVisible  bool      `db:"is_visible" json:"is_visible"`
	IsActive   bool      `db:"is_active" json:"is_active"`
	CreatedAt  time.Time `db:"created_at" json:"created_at"`
	UpdatedAt  time.Time `db:"updated_at" json:"updated_at"`
}

type FDSAlert struct {
	ID          uint64     `db:"id" json:"id"`
	CustomerID  string     `db:"customer_id" json:"customer_id"`
	AlertType   string     `db:"alert_type" json:"alert_type"`
	Severity    string     `db:"severity" json:"severity"`
	Description string     `db:"description" json:"description"`
	IPAddress   *string    `db:"ip_address" json:"ip_address"`
	DeviceID    *string    `db:"device_id" json:"device_id"`
	Status      string     `db:"status" json:"status"`
	ReviewNote  *string    `db:"review_note" json:"review_note"`
	ReviewedBy  *string    `db:"reviewed_by" json:"reviewed_by"`
	ReviewedAt  *time.Time `db:"reviewed_at" json:"reviewed_at"`
	CreatedAt   time.Time  `db:"created_at" json:"created_at"`
}

// FDSParameterConfig - konfigurasi parameter FDS (FDS001, FDS002, ...)
type FDSParameterConfig struct {
	ID            uint64    `db:"id" json:"id"`
	KodeParameter string    `db:"kode_parameter" json:"kode_parameter" binding:"required"`
	NamaParameter string    `db:"nama_parameter" json:"nama_parameter" binding:"required"`
	Deskripsi     *string   `db:"deskripsi" json:"deskripsi"`
	NilaiDefault  *string   `db:"nilai_default" json:"nilai_default"`
	Tipe          string    `db:"tipe" json:"tipe" binding:"required"`
	Tindakan      *string   `db:"tindakan" json:"tindakan"`
	IsActive      bool      `db:"is_active" json:"is_active"`
	UpdatedBy     *string   `db:"updated_by" json:"updated_by"`
	CreatedAt     time.Time `db:"created_at" json:"created_at"`
	UpdatedAt     time.Time `db:"updated_at" json:"updated_at"`
}

// FDSParameter - daftar parameter/rule FDS per kategori (A1, B3, C2, ...)
type FDSParameter struct {
	ID             uint64    `db:"id" json:"id"`
	Kode           string    `db:"kode" json:"kode" binding:"required"`
	Kategori       string    `db:"kategori" json:"kategori" binding:"required"`
	Parameter      string    `db:"parameter" json:"parameter" binding:"required"`
	Keterangan     *string   `db:"keterangan" json:"keterangan"`
	Aksi           *string   `db:"aksi" json:"aksi"`
	Penerapan      *string   `db:"penerapan" json:"penerapan"`
	FieldDipantau  *string   `db:"field_dipantau" json:"field_dipantau"`
	LogikaDeteksi  *string   `db:"logika_deteksi" json:"logika_deteksi"`
	TindakanLogika *string   `db:"tindakan_logika" json:"tindakan_logika"`
	IsActive       bool      `db:"is_active" json:"is_active"`
	UpdatedBy      *string   `db:"updated_by" json:"updated_by"`
	CreatedAt      time.Time `db:"created_at" json:"created_at"`
	UpdatedAt      time.Time `db:"updated_at" json:"updated_at"`
}

type CMSPopup struct {
	ID                    uint64     `db:"id" json:"id"`
	Title                 string     `db:"title" json:"title" binding:"required"`
	Content               string     `db:"content" json:"content" binding:"required"`
	ImageURL              *string    `db:"image_url" json:"image_url"`
	Category              string     `db:"category" json:"category"`
	Frequency             string     `db:"frequency" json:"frequency"`
	ButtonPrimaryText     string     `db:"button_primary_text" json:"button_primary_text"`
	ButtonPrimaryAction   *string    `db:"button_primary_action" json:"button_primary_action"`
	ButtonSecondaryText   *string    `db:"button_secondary_text" json:"button_secondary_text"`
	ButtonSecondaryAction *string    `db:"button_secondary_action" json:"button_secondary_action"`
	IsActive              bool       `db:"is_active" json:"is_active"`
	StartTime             *time.Time `db:"start_time" json:"start_time"`
	EndTime               *time.Time `db:"end_time" json:"end_time"`
	CreatedBy             *string    `db:"created_by" json:"created_by"`
	CreatedAt             time.Time  `db:"created_at" json:"created_at"`
	UpdatedAt             time.Time  `db:"updated_at" json:"updated_at"`
}

type CMSFAQ struct {
	ID         uint64    `db:"id" json:"id"`
	CategoryID uint64    `db:"category_id" json:"category_id"`
	Question   string    `db:"question" json:"question" binding:"required"`
	Answer     string    `db:"answer" json:"answer" binding:"required"`
	Priority   int       `db:"priority" json:"priority"`
	IsActive   bool      `db:"is_active" json:"is_active"`
	CreatedAt  time.Time `db:"created_at" json:"created_at"`
	UpdatedAt  time.Time `db:"updated_at" json:"updated_at"`
}

type AccountBlocked struct {
	ID              uint64     `db:"id" json:"id"`
	CustomerID      string     `db:"customer_id" json:"customer_id"`
	CustomerName    *string    `db:"customer_name" json:"customer_name,omitempty"`
	PhoneNumber     *string    `db:"phone_number" json:"phone_number,omitempty"`
	BlockedAt       *time.Time `db:"blocked_at" json:"blocked_at"`
	UnblockedAt     *time.Time `db:"unblocked_at" json:"unblocked_at"`
	ReasonBlocked   *string    `db:"reason_blocked" json:"reason_blocked"`
	ReasonUnblocked *string    `db:"reason_unblocked" json:"reason_unblocked"`
	CreatedAt       time.Time  `db:"created_at" json:"created_at"`
}

type BOUser struct {
	UserID      string     `db:"user_id" json:"user_id"`
	Username    string     `db:"username" json:"username"`
	Role        string     `db:"role" json:"role"`
	FullName    *string    `db:"full_name" json:"full_name"`
	Email       *string    `db:"email" json:"email"`
	IsActive    bool       `db:"is_active" json:"is_active"`
	LastLoginAt *time.Time `db:"last_login_at" json:"last_login_at"`
	CreatedAt   time.Time  `db:"created_at" json:"created_at"`
}

type AuditLog struct {
	ID         int64     `db:"id" json:"id"`
	UserID     *string   `db:"user_id" json:"user_id"`
	Method     string    `db:"method" json:"method"`
	URL        string    `db:"url" json:"url"`
	StatusCode *string   `db:"status_code" json:"status_code"`
	IPAddress  string    `db:"ip_address" json:"ip_address"`
	UserAgent  string    `db:"user_agent" json:"user_agent"`
	CreatedAt  time.Time `db:"created_at" json:"created_at"`
}

type Response struct {
	Success bool        `json:"success"`
	Message string      `json:"message"`
	Data    interface{} `json:"data,omitempty"`
}

type PaginatedResponse struct {
	Success    bool        `json:"success"`
	Message    string      `json:"message"`
	Data       interface{} `json:"data"`
	Total      int64       `json:"total"`
	Page       int         `json:"page"`
	Limit      int         `json:"limit"`
	TotalPages int         `json:"total_pages"`
}

func OK(data interface{}, msg string) Response {
	return Response{Success: true, Message: msg, Data: data}
}

func Fail(msg string) Response {
	return Response{Success: false, Message: msg}
}
