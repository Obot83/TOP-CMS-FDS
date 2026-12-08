package config

import (
	"fmt"
	"os"
	"strconv"

	"github.com/joho/godotenv"
)

type Config struct {
	AppPort   string
	AppEnv    string
	AppSecret string

	MobileBankDB DBConfig
	GatewayDB    DBConfig

	JWTSecret             string
	JWTExpiryHours        int
	JWTRefreshExpiryHours int

	OTPExpiryMinutes int
	UploadPath       string
}

type DBConfig struct {
	Host     string
	Port     string
	DBName   string
	User     string
	Password string
}

func (d DBConfig) DSN() string {
	auth := d.User
	if d.Password != "" {
		auth = d.User + ":" + d.Password
	}
	return fmt.Sprintf("%s@tcp(%s:%s)/%s?charset=utf8mb4&parseTime=True&loc=Local",
		auth, d.Host, d.Port, d.DBName)
}

var cfg *Config

func Load() (*Config, error) {
	_ = godotenv.Load()
	cfg = &Config{
		AppPort:   getEnv("APP_PORT", "8080"),
		AppEnv:    getEnv("APP_ENV", "development"),
		AppSecret: getEnv("APP_SECRET", "change-me"),
		MobileBankDB: DBConfig{
			Host:     getEnv("DATABASE_MOBILEBANK_HOST", "127.0.0.1"),
			Port:     getEnv("DATABASE_MOBILEBANK_PORT", "3306"),
			DBName:   getEnv("DATABASE_MOBILEBANK_DBNAME", "mobile_banking"),
			User:     getEnv("DATABASE_MOBILEBANK_USER", "root"),
			Password: getEnv("DATABASE_MOBILEBANK_PASSWORD", ""),
		},
		GatewayDB: DBConfig{
			Host:     getEnv("DATABASE_GATEWAY_HOST", "127.0.0.1"),
			Port:     getEnv("DATABASE_GATEWAY_PORT", "3306"),
			DBName:   getEnv("DATABASE_GATEWAY_DBNAME", "gateway_mobile_banking"),
			User:     getEnv("DATABASE_GATEWAY_USER", "root"),
			Password: getEnv("DATABASE_GATEWAY_PASSWORD", ""),
		},
		JWTSecret:             getEnv("JWT_SECRET", "jwt-secret"),
		JWTExpiryHours:        getEnvInt("JWT_EXPIRY_HOURS", 24),
		JWTRefreshExpiryHours: getEnvInt("JWT_REFRESH_EXPIRY_HOURS", 168),
		OTPExpiryMinutes:      getEnvInt("OTP_EXPIRY_MINUTES", 5),
		UploadPath:            getEnv("UPLOAD_PATH", "./uploads"),
	}
	return cfg, nil
}

func Get() *Config { return cfg }

func getEnv(key, def string) string {
	if v := os.Getenv(key); v != "" {
		return v
	}
	return def
}

func getEnvInt(key string, def int) int {
	if v := os.Getenv(key); v != "" {
		if i, err := strconv.Atoi(v); err == nil {
			return i
		}
	}
	return def
}
