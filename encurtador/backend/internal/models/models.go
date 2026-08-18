package models

import "time"

type URL struct {
	ID          uint       `gorm:"primaryKey" json:"id"`
	Code        string     `gorm:"uniqueIndex;size:16" json:"code"`
	OriginalURL string     `gorm:"not null" json:"original_url"`
	IsActive    bool       `gorm:"default:true" json:"is_active"`
	Clicks      uint       `gorm:"default:0" json:"clicks"`
	Custom      bool       `gorm:"default:false" json:"custom"`
	ExpiresAt   *time.Time `json:"expires_at,omitempty"`
	CreatedAt   time.Time  `json:"created_at"`
	UpdatedAt   time.Time  `json:"updated_at"`
}

type ClickEvent struct {
	ID        uint      `gorm:"primaryKey" json:"id"`
	URLID     uint      `gorm:"index" json:"url_id"`
	IP        string    `json:"ip"`
	UserAgent string    `json:"user_agent"`
	Referer   string    `json:"referer"`
	CreatedAt time.Time `json:"created_at"`
}
