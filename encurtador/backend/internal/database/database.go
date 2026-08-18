package database

import (
	"log/slog"

	"github.com/glebarez/sqlite"
	"gorm.io/gorm"

	"linkcut/internal/models"
)

func Init(path string) (*gorm.DB, error) {
	db, err := gorm.Open(sqlite.Open(path), &gorm.Config{})
	if err != nil {
		return nil, err
	}

	if err := db.AutoMigrate(&models.URL{}, &models.ClickEvent{}); err != nil {
		return nil, err
	}

	slog.Info("banco de dados pronto", "path", path)
	return db, nil
}
