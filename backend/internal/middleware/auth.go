package middleware

import (
	"net/http"
	"strings"

	"github.com/danagung/mbanking-backend/pkg/jwt"
	"github.com/gin-gonic/gin"
)

func AuthRequired() gin.HandlerFunc {
	return func(c *gin.Context) {
		header := c.GetHeader("Authorization")
		if header == "" || !strings.HasPrefix(header, "Bearer ") {
			c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{"success": false, "message": "token required"})
			return
		}
		token := strings.TrimPrefix(header, "Bearer ")
		claims, err := jwt.ValidateToken(token)
		if err != nil {
			c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{"success": false, "message": "invalid token"})
			return
		}
		c.Set("customer_id", claims.CustomerID)
		c.Set("device_id", claims.DeviceID)
		c.Next()
	}
}

func CMSAuthRequired() gin.HandlerFunc {
	return BOAuthRequired()
}

// BOAuthRequired validates Back Office JWT from HTTP-only cookie (bo_session_token) or Authorization Bearer header.
func BOAuthRequired() gin.HandlerFunc {
	return func(c *gin.Context) {
		var token string
		if cookieToken, err := c.Cookie("bo_session_token"); err == nil && cookieToken != "" {
			token = cookieToken
		} else {
			header := c.GetHeader("Authorization")
			if header != "" && strings.HasPrefix(header, "Bearer ") {
				token = strings.TrimPrefix(header, "Bearer ")
			}
		}

		if token == "" {
			c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{"success": false, "message": "token required"})
			return
		}

		claims, err := jwt.ValidateCMSToken(token)
		if err != nil {
			c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{"success": false, "message": "invalid backoffice token"})
			return
		}
		c.Set("user_id", claims.UserID)
		c.Set("role", claims.Role)
		c.Next()
	}
}

// RoleCheck enforces Segregation of Duties (RBAC) per API namespace and endpoint.
func RoleCheck(allowedRoles ...string) gin.HandlerFunc {
	allowed := make(map[string]bool, len(allowedRoles))
	for _, r := range allowedRoles {
		allowed[strings.ToUpper(strings.TrimSpace(r))] = true
	}
	return func(c *gin.Context) {
		role := strings.ToUpper(strings.TrimSpace(c.GetString("role")))
		if role == "" || !allowed[role] {
			c.AbortWithStatusJSON(http.StatusForbidden, gin.H{
				"success": false,
				"message": "akses ditolak: peran tidak memiliki izin untuk mengakses resource ini",
			})
			return
		}
		c.Next()
	}
}
