// Package crypto menyediakan enkripsi at-rest untuk data pribadi sensitif
// (NIK) sesuai UU PDP No. 27/2022 & ISO/IEC 27001 A.10 (Cryptography).
package crypto

import (
	"crypto/aes"
	"crypto/cipher"
	"crypto/hmac"
	"crypto/rand"
	"crypto/sha256"
	"encoding/base64"
	"encoding/hex"
	"errors"
	"io"
)

type Encryptor struct {
	key     []byte // 32 byte, dipakai untuk AES-256-GCM
	hmacKey []byte // dipakai untuk blind-index (nik_hash) agar bisa dicari tanpa dekripsi
}

// New membuat Encryptor dari secret apa pun (panjang bebas); secret di-hash
// dengan SHA-256 agar selalu menghasilkan key 32 byte yang valid untuk AES-256.
func New(secret string) *Encryptor {
	sum := sha256.Sum256([]byte("nik-enc:" + secret))
	hmacSum := sha256.Sum256([]byte("nik-hmac:" + secret))
	return &Encryptor{key: sum[:], hmacKey: hmacSum[:]}
}

// Encrypt mengenkripsi plaintext dengan AES-256-GCM, mengembalikan base64(nonce||ciphertext).
func (e *Encryptor) Encrypt(plaintext string) (string, error) {
	if plaintext == "" {
		return "", nil
	}
	block, err := aes.NewCipher(e.key)
	if err != nil {
		return "", err
	}
	gcm, err := cipher.NewGCM(block)
	if err != nil {
		return "", err
	}
	nonce := make([]byte, gcm.NonceSize())
	if _, err := io.ReadFull(rand.Reader, nonce); err != nil {
		return "", err
	}
	ciphertext := gcm.Seal(nonce, nonce, []byte(plaintext), nil)
	return base64.StdEncoding.EncodeToString(ciphertext), nil
}

// Decrypt mengembalikan plaintext dari hasil Encrypt.
func (e *Encryptor) Decrypt(encoded string) (string, error) {
	if encoded == "" {
		return "", nil
	}
	data, err := base64.StdEncoding.DecodeString(encoded)
	if err != nil {
		return "", err
	}
	block, err := aes.NewCipher(e.key)
	if err != nil {
		return "", err
	}
	gcm, err := cipher.NewGCM(block)
	if err != nil {
		return "", err
	}
	if len(data) < gcm.NonceSize() {
		return "", errors.New("ciphertext terlalu pendek")
	}
	nonce, ciphertext := data[:gcm.NonceSize()], data[gcm.NonceSize():]
	plaintext, err := gcm.Open(nil, nonce, ciphertext, nil)
	if err != nil {
		return "", err
	}
	return string(plaintext), nil
}

// BlindIndex menghasilkan HMAC-SHA256 deterministik dari plaintext, untuk
// pencarian/uniqueness (mis. cek NIK ganda) tanpa menyimpan atau membandingkan plaintext.
func (e *Encryptor) BlindIndex(plaintext string) string {
	mac := hmac.New(sha256.New, e.hmacKey)
	mac.Write([]byte(plaintext))
	return hex.EncodeToString(mac.Sum(nil))
}
