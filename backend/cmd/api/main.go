package main

import (
	"log"
	"net/http"
	"os"
	"path/filepath"
	"strings"

	"github.com/danagung/mbanking-backend/internal/config"
	appcrypto "github.com/danagung/mbanking-backend/internal/crypto"
	"github.com/danagung/mbanking-backend/internal/handlers"
	"github.com/danagung/mbanking-backend/internal/middleware"
	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
	_ "github.com/go-sql-driver/mysql"
	"github.com/jmoiron/sqlx"
)

func main() {
	cfg, err := config.Load()
	if err != nil {
		log.Fatal("failed to load config:", err)
	}

	// Mobile Banking DB (nasabah, rekening, transaksi, CMS konten)
	db, err := sqlx.Connect("mysql", cfg.MobileBankDB.DSN())
	if err != nil {
		log.Fatal("failed to connect to mobile_banking db:", err)
	}
	defer db.Close()
	db.SetMaxOpenConns(25)
	db.SetMaxIdleConns(5)

	// Gateway DB (users CMS back office)
	dbGateway, err := sqlx.Connect("mysql", cfg.GatewayDB.DSN())
	if err != nil {
		log.Fatal("failed to connect to gateway db:", err)
	}
	defer dbGateway.Close()
	dbGateway.SetMaxOpenConns(10)
	dbGateway.SetMaxIdleConns(3)

	// Ensure upload dir exists
	os.MkdirAll(filepath.Join(cfg.UploadPath, "banners"), 0755)

	if cfg.AppEnv == "production" {
		gin.SetMode(gin.ReleaseMode)
	}

	r := gin.Default()

	// CORS
	r.Use(cors.New(cors.Config{
		AllowOriginFunc: func(origin string) bool {
			return strings.HasPrefix(origin, "http://localhost:") ||
				strings.HasPrefix(origin, "http://127.0.0.1:")
		},
		AllowMethods:     []string{"GET", "POST", "PUT", "DELETE", "OPTIONS"},
		AllowHeaders:     []string{"Origin", "Content-Type", "Authorization"},
		ExposeHeaders:    []string{"Content-Length"},
		AllowCredentials: true,
	}))

	r.Static("/uploads", cfg.UploadPath)

	// Init handlers
	handlers.EnsureFDSExtendedTables(db)
	enc := appcrypto.New(cfg.AppSecret)
	authH := handlers.NewAuthHandler(db, dbGateway, enc)
	accountH := handlers.NewAccountHandler(db, enc)
	cmsH := handlers.NewCMSHandler(db)
	fdsH := handlers.NewFDSHandler(db)
	adminH := handlers.NewAdminHandler(db, dbGateway)
	otpH := handlers.NewOTPHandler(db, cfg.OTPExpiryMinutes, cfg.AppEnv != "production")
	transferH := handlers.NewTransferHandler(db)

	// Health
	r.GET("/health", func(c *gin.Context) {
		c.JSON(http.StatusOK, gin.H{"status": "ok"})
	})

	// ===== PUBLIC MOBILE APIs =====
	pub := r.Group("/api/v1")
	{
		pub.POST("/auth/login", authH.Login)
		pub.POST("/auth/pin-login", authH.PINLogin)
		pub.POST("/auth/register", authH.Register)
		pub.POST("/auth/otp/request", otpH.RequestOTP)
		pub.POST("/auth/otp/verify", otpH.VerifyOTP)
		pub.GET("/cms/banners", cmsH.GetActiveBanners)
		pub.GET("/cms/popups", cmsH.GetActivePopups)
		pub.GET("/cms/menus", cmsH.GetActiveMenus)
		pub.GET("/cms/terms/:slug", cmsH.GetTermsBySlug)
		pub.GET("/cms/faqs", cmsH.GetActiveFAQs)

		// PRD v2.0 Mobile CMS namespace
		pub.GET("/mobile/cms/banners", cmsH.GetActiveBanners)
		pub.GET("/mobile/cms/popups", cmsH.GetActivePopups)
		pub.GET("/mobile/cms/menus", cmsH.GetActiveMenus)
		pub.GET("/mobile/cms/terms/:slug", cmsH.GetTermsBySlug)
		pub.GET("/mobile/cms/faqs", cmsH.GetActiveFAQs)
	}

	// ===== PROTECTED MOBILE APIs =====
	api := r.Group("/api/v1", middleware.AuthRequired(), fdsH.CheckThreshold, fdsH.DetectAnomaly())
	{
		api.POST("/auth/refresh", authH.RefreshToken)
		api.POST("/auth/logout", authH.Logout)

		api.GET("/account/profile", accountH.GetProfile)
		api.GET("/account/accounts", accountH.GetAccounts)
		api.GET("/account/:account_no/balance", accountH.GetBalance)
		api.GET("/account/:account_no/mutations", accountH.GetMutations)
		api.POST("/transfer", transferH.Transfer)
	}

	// ===== BACK OFFICE PORTAL APIs (PRD v2.0: /api/v1/bo/*) =====
	boAuthPublic := r.Group("/api/v1/bo/auth")
	{
		boAuthPublic.POST("/login", authH.CMSLogin)
		boAuthPublic.POST("/logout", authH.BOLogout)
	}

	boAuth := r.Group("/api/v1/bo", middleware.BOAuthRequired(), handlers.AuditBOMiddleware(db))
	{
		boAuth.GET("/auth/me", authH.BOMe)

		// --- NAMESPACE: /api/v1/bo/cms/* ---
		boCMS := boAuth.Group("/cms")
		{
			// Banners
			boCMS.GET("/banners", middleware.RoleCheck("SUPER_ADMIN", "MARKETING_ADMIN", "LEGAL_COMPLIANCE", "CS_OFFICER", "AUDITOR"), cmsH.ListBanners)
			boCMS.POST("/banners", middleware.RoleCheck("SUPER_ADMIN", "MARKETING_ADMIN"), cmsH.CreateBanner)
			boCMS.PUT("/banners/:id", middleware.RoleCheck("SUPER_ADMIN", "MARKETING_ADMIN"), cmsH.UpdateBanner)
			boCMS.DELETE("/banners/:id", middleware.RoleCheck("SUPER_ADMIN", "MARKETING_ADMIN"), cmsH.DeleteBanner)
			boCMS.POST("/banners/upload", middleware.RoleCheck("SUPER_ADMIN", "MARKETING_ADMIN"), cmsH.UploadBanner)

			// Popups
			boCMS.GET("/popups", middleware.RoleCheck("SUPER_ADMIN", "MARKETING_ADMIN", "LEGAL_COMPLIANCE", "CS_OFFICER", "AUDITOR"), cmsH.ListPopups)
			boCMS.POST("/popups", middleware.RoleCheck("SUPER_ADMIN", "MARKETING_ADMIN"), cmsH.CreatePopup)
			boCMS.PUT("/popups/:id", middleware.RoleCheck("SUPER_ADMIN", "MARKETING_ADMIN"), cmsH.UpdatePopup)
			boCMS.DELETE("/popups/:id", middleware.RoleCheck("SUPER_ADMIN", "MARKETING_ADMIN"), cmsH.DeletePopup)

			// Terms & Conditions / Kebijakan PDP
			boCMS.GET("/terms", middleware.RoleCheck("SUPER_ADMIN", "MARKETING_ADMIN", "LEGAL_COMPLIANCE", "CS_OFFICER", "AUDITOR"), cmsH.ListTerms)
			boCMS.POST("/terms", middleware.RoleCheck("SUPER_ADMIN", "LEGAL_COMPLIANCE"), cmsH.CreateTerms)
			boCMS.PUT("/terms/:id", middleware.RoleCheck("SUPER_ADMIN", "LEGAL_COMPLIANCE"), cmsH.UpdateTerms)

			// Menu Layout Dinamis
			boCMS.GET("/menus", middleware.RoleCheck("SUPER_ADMIN", "MARKETING_ADMIN", "LEGAL_COMPLIANCE", "CS_OFFICER", "AUDITOR"), cmsH.ListMenus)
			boCMS.POST("/menus", middleware.RoleCheck("SUPER_ADMIN"), cmsH.CreateMenu)
			boCMS.PUT("/menus/:id", middleware.RoleCheck("SUPER_ADMIN", "MARKETING_ADMIN"), cmsH.UpdateMenu)
			boCMS.DELETE("/menus/:id", middleware.RoleCheck("SUPER_ADMIN"), cmsH.DeleteMenu)

			// FAQs
			boCMS.GET("/faqs", middleware.RoleCheck("SUPER_ADMIN", "MARKETING_ADMIN", "LEGAL_COMPLIANCE", "CS_OFFICER", "AUDITOR"), cmsH.ListFAQs)
			boCMS.POST("/faqs", middleware.RoleCheck("SUPER_ADMIN", "MARKETING_ADMIN"), cmsH.CreateFAQ)
			boCMS.PUT("/faqs/:id", middleware.RoleCheck("SUPER_ADMIN", "MARKETING_ADMIN"), cmsH.UpdateFAQ)
			boCMS.DELETE("/faqs/:id", middleware.RoleCheck("SUPER_ADMIN", "MARKETING_ADMIN"), cmsH.DeleteFAQ)

			// Device Change Requests
			boCMS.GET("/devices/change-requests", middleware.RoleCheck("SUPER_ADMIN", "FRAUD_ANALYST", "CS_OFFICER", "AUDITOR"), cmsH.ListDeviceChangeRequests)
			boCMS.PUT("/devices/change-requests/:id/approve", middleware.RoleCheck("SUPER_ADMIN", "CS_OFFICER"), cmsH.ApproveDeviceChange)
		}

		// --- NAMESPACE: /api/v1/bo/fds/* ---
		boFDS := boAuth.Group("/fds")
		{
			// Alerts & Review
			boFDS.GET("/alerts", middleware.RoleCheck("SUPER_ADMIN", "FRAUD_ANALYST", "CS_OFFICER", "AUDITOR"), cmsH.ListFDSAlerts)
			boFDS.GET("/risk-scores", middleware.RoleCheck("SUPER_ADMIN", "FRAUD_ANALYST", "AUDITOR"), cmsH.ListRiskScores)
			boFDS.PUT("/alerts/:id/review", middleware.RoleCheck("SUPER_ADMIN", "FRAUD_ANALYST"), cmsH.ReviewFDSAlert)

			// Parameter Global (FDS001-FDS010)
			boFDS.GET("/parameter-configs", middleware.RoleCheck("SUPER_ADMIN", "FRAUD_ANALYST", "AUDITOR"), cmsH.ListFDSParamConfigs)
			boFDS.POST("/parameter-configs", middleware.RoleCheck("SUPER_ADMIN", "FRAUD_ANALYST"), cmsH.CreateFDSParamConfig)
			boFDS.PUT("/parameter-configs/:id", middleware.RoleCheck("SUPER_ADMIN", "FRAUD_ANALYST"), cmsH.UpdateFDSParamConfig)
			boFDS.DELETE("/parameter-configs/:id", middleware.RoleCheck("SUPER_ADMIN", "FRAUD_ANALYST"), cmsH.DeleteFDSParamConfig)

			// 32 Rules Matrix (/parameters and /rules alias)
			boFDS.GET("/parameters", middleware.RoleCheck("SUPER_ADMIN", "FRAUD_ANALYST", "AUDITOR"), cmsH.ListFDSParameters)
			boFDS.POST("/parameters", middleware.RoleCheck("SUPER_ADMIN", "FRAUD_ANALYST"), cmsH.CreateFDSParameter)
			boFDS.PUT("/parameters/:id", middleware.RoleCheck("SUPER_ADMIN", "FRAUD_ANALYST"), cmsH.UpdateFDSParameter)
			boFDS.DELETE("/parameters/:id", middleware.RoleCheck("SUPER_ADMIN", "FRAUD_ANALYST"), cmsH.DeleteFDSParameter)

			boFDS.GET("/rules", middleware.RoleCheck("SUPER_ADMIN", "FRAUD_ANALYST", "AUDITOR"), cmsH.ListFDSParameters)
			boFDS.POST("/rules", middleware.RoleCheck("SUPER_ADMIN", "FRAUD_ANALYST"), cmsH.CreateFDSParameter)
			boFDS.PUT("/rules/:id", middleware.RoleCheck("SUPER_ADMIN", "FRAUD_ANALYST"), cmsH.UpdateFDSParameter)
			boFDS.DELETE("/rules/:id", middleware.RoleCheck("SUPER_ADMIN", "FRAUD_ANALYST"), cmsH.DeleteFDSParameter)

			// Blocked Accounts & Unblock
			boFDS.GET("/blocked-accounts", middleware.RoleCheck("SUPER_ADMIN", "FRAUD_ANALYST", "CS_OFFICER", "AUDITOR"), cmsH.ListBlockedAccounts)
			boFDS.DELETE("/blocked-accounts/:customer_id", middleware.RoleCheck("SUPER_ADMIN", "FRAUD_ANALYST"), cmsH.UnblockAccount)

			// Blacklist Accounts (Rule B14) & Customer TX Profiles (FDS003 / Rule B4)
			boFDS.GET("/blacklist-accounts", middleware.RoleCheck("SUPER_ADMIN", "FRAUD_ANALYST", "CS_OFFICER", "AUDITOR"), cmsH.ListBlacklistAccounts)
			boFDS.POST("/blacklist-accounts", middleware.RoleCheck("SUPER_ADMIN", "FRAUD_ANALYST"), cmsH.CreateBlacklistAccount)
			boFDS.PUT("/blacklist-accounts/:id", middleware.RoleCheck("SUPER_ADMIN", "FRAUD_ANALYST"), cmsH.UpdateBlacklistAccount)
			boFDS.DELETE("/blacklist-accounts/:id", middleware.RoleCheck("SUPER_ADMIN", "FRAUD_ANALYST"), cmsH.DeleteBlacklistAccount)
			boFDS.GET("/tx-profiles", middleware.RoleCheck("SUPER_ADMIN", "FRAUD_ANALYST", "AUDITOR"), cmsH.ListCustomerTxProfiles)
			boFDS.POST("/tx-profiles/recompute", middleware.RoleCheck("SUPER_ADMIN", "FRAUD_ANALYST"), cmsH.RecomputeCustomerTxProfiles)

			// FDS Audit Logs
			boFDS.GET("/audit-logs", middleware.RoleCheck("SUPER_ADMIN", "FRAUD_ANALYST", "AUDITOR"), adminH.ListAuditLogs)
			boFDS.GET("/audit-logs/verify", middleware.RoleCheck("SUPER_ADMIN", "AUDITOR"), adminH.VerifyAuditLogChain)
		}

		// --- NAMESPACE: /api/v1/bo/admin/* ---
		boAdmin := boAuth.Group("/admin")
		{
			boAdmin.GET("/users", middleware.RoleCheck("SUPER_ADMIN", "AUDITOR"), adminH.ListBOUsers)
			boAdmin.POST("/users", middleware.RoleCheck("SUPER_ADMIN"), adminH.CreateBOUser)
			boAdmin.PUT("/users/:id", middleware.RoleCheck("SUPER_ADMIN"), adminH.UpdateBOUser)
			boAdmin.DELETE("/users/:id", middleware.RoleCheck("SUPER_ADMIN"), adminH.DeleteBOUser)

			boAdmin.GET("/audit-logs", middleware.RoleCheck("SUPER_ADMIN", "AUDITOR"), adminH.ListAuditLogs)
		}
	}

	log.Printf("Server running on :%s (env: %s)", cfg.AppPort, cfg.AppEnv)
	log.Fatal(r.Run(":" + cfg.AppPort))
}
