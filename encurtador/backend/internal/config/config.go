package config

import (
	"fmt"

	"github.com/spf13/viper"
)

type Config struct {
	Port       string
	DBPath     string
	CORSOrigin string
}

func Load() (*Config, error) {
	viper.SetConfigFile(".env")
	viper.SetConfigType("env")
	viper.AutomaticEnv()

	viper.SetDefault("PORT", "8080")
	viper.SetDefault("DB_PATH", "urlshortener.db")
	viper.SetDefault("CORS_ORIGIN", "http://localhost:5173")

	if err := viper.ReadInConfig(); err != nil {
		if _, ok := err.(viper.ConfigFileNotFoundError); !ok {
			return nil, fmt.Errorf("erro ao ler .env: %w", err)
		}
	}

	return &Config{
		Port:       viper.GetString("PORT"),
		DBPath:     viper.GetString("DB_PATH"),
		CORSOrigin: viper.GetString("CORS_ORIGIN"),
	}, nil
}
