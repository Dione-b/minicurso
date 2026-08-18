package handler

import (
	"encoding/json"
	"errors"
	"log/slog"
	"net"
	"net/http"
	"time"

	"github.com/go-chi/chi/v5"

	"linkcut/internal/models"
	"linkcut/internal/service"
)

type URLHandler struct {
	svc *service.URLService
}

func NewURLHandler(svc *service.URLService) *URLHandler {
	return &URLHandler{svc: svc}
}

type shortenRequest struct {
	URL        string `json:"url"`
	CustomCode string `json:"custom_code"`
	ExpiresAt  string `json:"expires_at"`
}

type shortenResponse struct {
	Code        string `json:"code"`
	ShortURL    string `json:"short_url"`
	OriginalURL string `json:"original_url"`
	Clicks      uint   `json:"clicks"`
	CreatedAt   string `json:"created_at"`
}

func (h *URLHandler) Shorten(w http.ResponseWriter, r *http.Request) {
	var req shortenRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeError(w, http.StatusBadRequest, "corpo da requisição inválido")
		return
	}

	expiresAt, err := parseExpiry(req.ExpiresAt)
	if err != nil {
		writeError(w, http.StatusBadRequest, "data de expiração inválida")
		return
	}

	u, err := h.svc.Create(req.URL, req.CustomCode, expiresAt)
	if err != nil {
		switch {
		case errors.Is(err, service.ErrInvalidURL),
			errors.Is(err, service.ErrInvalidCode),
			errors.Is(err, service.ErrCodeInUse):
			writeError(w, http.StatusBadRequest, err.Error())
		default:
			slog.Error("falha ao encurtar", "error", err)
			writeError(w, http.StatusInternalServerError, "erro interno")
		}
		return
	}

	writeJSON(w, http.StatusCreated, toResponse(u, r))
}

func parseExpiry(s string) (*time.Time, error) {
	if s == "" {
		return nil, nil
	}

	for _, layout := range []string{"2006-01-02", time.RFC3339} {
		if t, err := time.Parse(layout, s); err == nil {
			return &t, nil
		}
	}
	return nil, errors.New("formato inválido")
}

func (h *URLHandler) Redirect(w http.ResponseWriter, r *http.Request) {
	code := chi.URLParam(r, "code")

	u, err := h.svc.Resolve(code)
	if err != nil {
		switch {
		case errors.Is(err, service.ErrNotFound):
			writeError(w, http.StatusNotFound, "link não encontrado")
		default:
			slog.Error("falha ao resolver link", "error", err)
			writeError(w, http.StatusInternalServerError, "erro interno")
		}
		return
	}

	if !u.IsActive {
		writeError(w, http.StatusGone, "link desativado")
		return
	}

	if h.svc.IsExpired(u) {
		writeError(w, http.StatusGone, "link expirado")
		return
	}

	if err := h.svc.RegisterClick(u, clientIP(r), r.UserAgent(), r.Referer()); err != nil {
		slog.Error("falha ao registrar clique", "error", err)
	}

	http.Redirect(w, r, u.OriginalURL, http.StatusFound)
}

func (h *URLHandler) Stats(w http.ResponseWriter, r *http.Request) {
	code := chi.URLParam(r, "code")

	u, events, err := h.svc.Stats(code)
	if err != nil {
		switch {
		case errors.Is(err, service.ErrNotFound):
			writeError(w, http.StatusNotFound, "link não encontrado")
		default:
			slog.Error("falha ao buscar stats", "error", err)
			writeError(w, http.StatusInternalServerError, "erro interno")
		}
		return
	}

	type click struct {
		ID        uint   `json:"id"`
		IP        string `json:"ip"`
		UserAgent string `json:"user_agent"`
		Referer   string `json:"referer"`
		CreatedAt string `json:"created_at"`
	}

	recent := make([]click, 0, len(events))
	for _, e := range events {
		recent = append(recent, click{
			ID:        e.ID,
			IP:        e.IP,
			UserAgent: e.UserAgent,
			Referer:   e.Referer,
			CreatedAt: e.CreatedAt.Format("2006-01-02 15:04:05"),
		})
	}

	writeJSON(w, http.StatusOK, map[string]any{
		"code":          u.Code,
		"original_url":  u.OriginalURL,
		"clicks":        u.Clicks,
		"is_active":     u.IsActive,
		"created_at":    u.CreatedAt.Format("2006-01-02 15:04:05"),
		"expires_at":    formatExpiry(u.ExpiresAt),
		"recent_clicks": recent,
	})
}

func formatExpiry(t *time.Time) string {
	if t == nil {
		return ""
	}
	return t.Format("2006-01-02 15:04:05")
}

func clientIP(r *http.Request) string {
	host, _, err := net.SplitHostPort(r.RemoteAddr)
	if err != nil {
		return r.RemoteAddr
	}
	return host
}

func (h *URLHandler) Delete(w http.ResponseWriter, r *http.Request) {
	code := chi.URLParam(r, "code")

	err := h.svc.Deactivate(code)
	if err != nil {
		switch {
		case errors.Is(err, service.ErrNotFound):
			writeError(w, http.StatusNotFound, "link não encontrado")
		default:
			slog.Error("falha ao desativar link", "error", err)
			writeError(w, http.StatusInternalServerError, "erro interno")
		}
		return
	}

	w.WriteHeader(http.StatusNoContent)
}

func toResponse(u *models.URL, r *http.Request) shortenResponse {
	return shortenResponse{
		Code:        u.Code,
		ShortURL:    "http://localhost:8080/" + u.Code,
		OriginalURL: u.OriginalURL,
		Clicks:      u.Clicks,
		CreatedAt:   u.CreatedAt.Format("2006-01-02 15:04:05"),
	}
}

func writeJSON(w http.ResponseWriter, status int, v any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	json.NewEncoder(w).Encode(v)
}

func writeError(w http.ResponseWriter, status int, msg string) {
	writeJSON(w, status, map[string]string{"error": msg})
}
