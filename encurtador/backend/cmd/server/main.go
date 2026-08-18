package main

import (
	"encoding/json"
	"log/slog"
	"net/http"
	"os"
	"time"

	"github.com/go-chi/chi/v5"
	"github.com/go-chi/cors"
	"golang.org/x/time/rate"

	"linkcut/internal/config"
	"linkcut/internal/database"
	"linkcut/internal/handler"
	"linkcut/internal/middleware"
	"linkcut/internal/service"
)

func main() {
	cfg, err := config.Load()
	if err != nil {
		slog.Error("falha ao carregar config", "error", err)
		os.Exit(1)
	}

	logger := slog.New(slog.NewTextHandler(os.Stdout, nil))
	slog.SetDefault(logger)

	db, err := database.Init(cfg.DBPath)
	if err != nil {
		slog.Error("falha ao inicializar banco", "error", err)
		os.Exit(1)
	}

	urlSvc := service.NewURLService(db)
	urlHandler := handler.NewURLHandler(urlSvc)
	shortenLimiter := middleware.NewRateLimiter(rate.Every(time.Minute)/10, 10)

	r := chi.NewRouter()
	r.Use(cors.Handler(cors.Options{
		AllowedOrigins:   []string{cfg.CORSOrigin},
		AllowedMethods:   []string{"GET", "POST", "DELETE", "OPTIONS"},
		AllowedHeaders:   []string{"Accept", "Content-Type"},
		AllowCredentials: false,
		MaxAge:           300,
	}))
	r.Use(middleware.Logger)

	r.Get("/{code}", urlHandler.Redirect)

	r.Route("/api/v1", func(r chi.Router) {
		r.Get("/health", func(w http.ResponseWriter, req *http.Request) {
			w.Header().Set("Content-Type", "application/json")
			json.NewEncoder(w).Encode(map[string]string{"status": "OK"})
		})
		r.Group(func(r chi.Router) {
			r.Use(shortenLimiter.Limit)
			r.Post("/shorten", urlHandler.Shorten)
		})
		r.Delete("/shorten/{code}", urlHandler.Delete)
		r.Get("/stats/{code}", urlHandler.Stats)
	})

	slog.Info("servidor iniciado", "port", cfg.Port)
	if err := http.ListenAndServe(":"+cfg.Port, r); err != nil {
		slog.Error("servidor falhou", "error", err)
		os.Exit(1)
	}
}
