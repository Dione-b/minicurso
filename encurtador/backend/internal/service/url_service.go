package service

import (
	"crypto/rand"
	"errors"
	"math/big"
	"regexp"
	"strings"
	"time"

	"github.com/patrickmn/go-cache"
	"gorm.io/gorm"

	"linkcut/internal/models"
)

const codeAlphabet = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz"

var (
	ErrInvalidURL  = errors.New("url inválida: deve começar com http:// ou https://")
	ErrNotFound    = errors.New("link não encontrado")
	ErrInactive    = errors.New("link desativado")
	ErrExpired     = errors.New("link expirado")
	ErrCodeInUse   = errors.New("código já está em uso")
	ErrInvalidCode = errors.New("código inválido: apenas letras e números (máx. 16)")
)

var (
	urlRegex   = regexp.MustCompile(`^(https?://)[^\s]+$`)
	customCode = regexp.MustCompile(`^[a-zA-Z0-9]{1,16}$`)
)

type URLService struct {
	db    *gorm.DB
	cache *cache.Cache
}

func NewURLService(db *gorm.DB) *URLService {
	return &URLService{
		db:    db,
		cache: cache.New(5*time.Minute, 10*time.Minute),
	}
}

func generateCode(n int) (string, error) {
	b := make([]byte, n)
	for i := range b {
		idx, err := rand.Int(rand.Reader, big.NewInt(int64(len(codeAlphabet))))
		if err != nil {
			return "", err
		}
		b[i] = codeAlphabet[idx.Int64()]
	}
	return string(b), nil
}

func (s *URLService) Create(originalURL, customCode string, expiresAt *time.Time) (*models.URL, error) {
	if !urlRegex.MatchString(originalURL) {
		return nil, ErrInvalidURL
	}

	if customCode != "" {
		if err := s.IsCodeAvailable(customCode); err != nil {
			return nil, err
		}
		u := &models.URL{
			Code:        customCode,
			OriginalURL: originalURL,
			Custom:      true,
			ExpiresAt:   expiresAt,
		}
		if err := s.db.Create(u).Error; err != nil {
			return nil, err
		}
		return u, nil
	}

	var existing models.URL
	if err := s.db.Where("original_url = ? AND is_active = ?", originalURL, true).First(&existing).Error; err == nil {
		if !s.IsExpired(&existing) {
			s.cache.Set(existing.Code, &existing, cache.DefaultExpiration)
			return &existing, nil
		}
	}

	for range 5 {
		code, err := generateCode(6)
		if err != nil {
			return nil, err
		}

		u := &models.URL{Code: code, OriginalURL: originalURL, ExpiresAt: expiresAt}
		if err := s.db.Create(u).Error; err != nil {
			if isUniqueViolation(err) {
				continue
			}
			return nil, err
		}
		return u, nil
	}

	return nil, errors.New("falha ao gerar código único")
}

func (s *URLService) Resolve(code string) (*models.URL, error) {
	if cached, ok := s.cache.Get(code); ok {
		return cached.(*models.URL), nil
	}

	var u models.URL
	if err := s.db.Where("code = ?", code).First(&u).Error; err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return nil, ErrNotFound
		}
		return nil, err
	}

	s.cache.Set(code, &u, cache.DefaultExpiration)
	return &u, nil
}

func (s *URLService) Deactivate(code string) error {
	var u models.URL
	if err := s.db.Where("code = ?", code).First(&u).Error; err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return ErrNotFound
		}
		return err
	}

	if err := s.db.Model(&u).Update("is_active", false).Error; err != nil {
		return err
	}

	s.cache.Delete(code)
	return nil
}

func (s *URLService) RegisterClick(u *models.URL, ip, userAgent, referer string) error {
	err := s.db.Transaction(func(tx *gorm.DB) error {
		if err := tx.Model(u).Update("clicks", gorm.Expr("clicks + 1")).Error; err != nil {
			return err
		}
		return tx.Create(&models.ClickEvent{
			URLID:     u.ID,
			IP:        ip,
			UserAgent: userAgent,
			Referer:   referer,
		}).Error
	})
	return err
}

func (s *URLService) Stats(code string) (*models.URL, []models.ClickEvent, error) {
	var u models.URL
	if err := s.db.Where("code = ?", code).First(&u).Error; err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return nil, nil, ErrNotFound
		}
		return nil, nil, err
	}

	var events []models.ClickEvent
	if err := s.db.Where("url_id = ?", u.ID).Order("created_at DESC").Limit(10).Find(&events).Error; err != nil {
		return nil, nil, err
	}

	return &u, events, nil
}

func (s *URLService) IsExpired(u *models.URL) bool {
	return u.ExpiresAt != nil && time.Now().After(*u.ExpiresAt)
}

func (s *URLService) IsCodeAvailable(code string) error {
	if !customCode.MatchString(code) {
		return ErrInvalidCode
	}
	var count int64
	if err := s.db.Model(&models.URL{}).Where("code = ?", code).Count(&count).Error; err != nil {
		return err
	}
	if count > 0 {
		return ErrCodeInUse
	}
	return nil
}

func isUniqueViolation(err error) bool {
	return err != nil && (strings.Contains(err.Error(), "UNIQUE constraint failed") ||
		strings.Contains(err.Error(), "constraint failed"))
}
