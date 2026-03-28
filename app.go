package main

import (
	"bufio"
	"context"
	"encoding/json"
	"fmt"
	"io"
	"os"
	"os/exec"
	"path/filepath"
	"regexp"
	"strconv"
	"strings"
	"sync"

	wailsruntime "github.com/wailsapp/wails/v2/pkg/runtime"
)

// App struct
type App struct {
	ctx             context.Context
	mu              sync.Mutex
	activeDownloads map[string]context.CancelFunc
	ytdlpPath       string
	ffmpegPath      string
}

func NewApp() *App {
	return &App{
		activeDownloads: make(map[string]context.CancelFunc),
	}
}

func (a *App) startup(ctx context.Context) {
	a.ctx = ctx
	a.ytdlpPath = extractBinary("yt-dlp", ytdlpBinary, ytdlpFilename())
	a.ffmpegPath = extractBinary("ffmpeg", getFfmpegBinary(), ffmpegFilename())
}

// extractBinary writes an embedded binary to the app support dir and returns its path.
// Falls back to PATH lookup if extraction fails.
func extractBinary(name string, data []byte, filename string) string {
	appDir, err := getAppSupportDir()
	if err != nil {
		return fallback(filename)
	}
	if err := os.MkdirAll(appDir, 0755); err != nil {
		return fallback(filename)
	}

	dest := filepath.Join(appDir, filename)

	info, err := os.Stat(dest)
	if err != nil || info.Size() != int64(len(data)) {
		if err := os.WriteFile(dest, data, 0755); err != nil {
			return fallback(filename)
		}
	}

	os.Chmod(dest, 0755)
	return dest
}

func fallback(filename string) string {
	path, _ := exec.LookPath(filename)
	return path
}

// ── Types ─────────────────────────────────────────────────────────────────────

type VideoInfo struct {
	ID         string   `json:"id"`
	Title      string   `json:"title"`
	Thumbnail  string   `json:"thumbnail"`
	Duration   int      `json:"duration"`
	Uploader   string   `json:"uploader"`
	ViewCount  int64    `json:"view_count"`
	IsPlaylist bool     `json:"is_playlist"`
	Formats    []Format `json:"formats"`
}

type Format struct {
	FormatID   string  `json:"format_id"`
	Ext        string  `json:"ext"`
	Resolution string  `json:"resolution"`
	Filesize   int64   `json:"filesize"`
	Vcodec     string  `json:"vcodec"`
	Acodec     string  `json:"acodec"`
	Tbr        float64 `json:"tbr"`
}

type DownloadEvent struct {
	DownloadID string  `json:"download_id"`
	Percent    float64 `json:"percent"`
	Speed      string  `json:"speed"`
	ETA        string  `json:"eta"`
	Size       string  `json:"size"`
	Status     string  `json:"status"`
}

// ── Commands ──────────────────────────────────────────────────────────────────

func (a *App) CheckYtDlp() bool  { return a.ytdlpPath != "" }
func (a *App) CheckFfmpeg() bool { return a.ffmpegPath != "" }

func (a *App) GetDefaultDownloadsDir() string {
	home, err := os.UserHomeDir()
	if err != nil {
		return ""
	}
	return filepath.Join(home, "Downloads")
}

func (a *App) SelectOutputDir() (string, error) {
	dir, err := wailsruntime.OpenDirectoryDialog(a.ctx, wailsruntime.OpenDialogOptions{
		Title:                "Selecionar pasta de destino",
		DefaultDirectory:     a.GetDefaultDownloadsDir(),
		CanCreateDirectories: true,
	})
	if err != nil {
		return "", err
	}
	return dir, nil
}

func (a *App) OpenFolder(path string) error {
	return openFolder(path) // platform-specific
}

func (a *App) FetchInfo(url string) (VideoInfo, error) {
	if a.ytdlpPath == "" {
		return VideoInfo{}, fmt.Errorf("yt-dlp não disponível")
	}

	out, err := exec.Command(a.ytdlpPath,
		"--dump-json", "--no-playlist", "--no-warnings", url,
	).Output()
	if err != nil {
		if exitErr, ok := err.(*exec.ExitError); ok {
			return VideoInfo{}, fmt.Errorf("%s", string(exitErr.Stderr))
		}
		return VideoInfo{}, err
	}

	var raw map[string]interface{}
	if err := json.Unmarshal(out, &raw); err != nil {
		return VideoInfo{}, fmt.Errorf("failed to parse metadata: %w", err)
	}

	info := VideoInfo{
		ID:        getString(raw, "id"),
		Title:     getString(raw, "title"),
		Thumbnail: getString(raw, "thumbnail"),
		Duration:  getInt(raw, "duration"),
		ViewCount: int64(getInt(raw, "view_count")),
	}
	info.Uploader = getString(raw, "uploader")
	if info.Uploader == "" {
		info.Uploader = getString(raw, "channel")
	}
	if t, ok := raw["_type"].(string); ok {
		info.IsPlaylist = t == "playlist"
	}
	if rawFormats, ok := raw["formats"].([]interface{}); ok {
		for _, f := range rawFormats {
			if fm, ok := f.(map[string]interface{}); ok {
				format := Format{
					FormatID:   getString(fm, "format_id"),
					Ext:        getString(fm, "ext"),
					Resolution: getString(fm, "resolution"),
					Vcodec:     getString(fm, "vcodec"),
					Acodec:     getString(fm, "acodec"),
				}
				if fs, ok := fm["filesize"].(float64); ok {
					format.Filesize = int64(fs)
				}
				if tbr, ok := fm["tbr"].(float64); ok {
					format.Tbr = tbr
				}
				info.Formats = append(info.Formats, format)
			}
		}
	}
	return info, nil
}

func (a *App) StartDownload(url, formatID, outputDir, downloadID string, isAudioOnly bool) error {
	if a.ytdlpPath == "" {
		return fmt.Errorf("yt-dlp não disponível")
	}

	ctx, cancel := context.WithCancel(context.Background())
	a.mu.Lock()
	a.activeDownloads[downloadID] = cancel
	a.mu.Unlock()

	go func() {
		defer func() {
			a.mu.Lock()
			delete(a.activeDownloads, downloadID)
			a.mu.Unlock()
		}()

		args := buildArgs(url, formatID, outputDir, isAudioOnly, a.ffmpegPath)
		cmd := exec.CommandContext(ctx, a.ytdlpPath, args...)

		stdout, err := cmd.StdoutPipe()
		if err != nil {
			a.emit(downloadID, DownloadEvent{Status: "failed"})
			return
		}
		stderr, _ := cmd.StderrPipe()

		if err := cmd.Start(); err != nil {
			a.emit(downloadID, DownloadEvent{Status: "failed"})
			return
		}
		go io.Copy(io.Discard, stderr)

		scanner := bufio.NewScanner(stdout)
		for scanner.Scan() {
			if ev, ok := parseProgressLine(downloadID, scanner.Text()); ok {
				a.emit(downloadID, ev)
			}
		}

		if err := cmd.Wait(); err != nil {
			if ctx.Err() != nil {
				a.emit(downloadID, DownloadEvent{DownloadID: downloadID, Status: "cancelled"})
			} else {
				a.emit(downloadID, DownloadEvent{DownloadID: downloadID, Status: "failed"})
			}
			return
		}
		a.emit(downloadID, DownloadEvent{DownloadID: downloadID, Percent: 100, Status: "completed"})
	}()

	return nil
}

func (a *App) CancelDownload(downloadID string) error {
	a.mu.Lock()
	defer a.mu.Unlock()
	cancel, ok := a.activeDownloads[downloadID]
	if !ok {
		return fmt.Errorf("download %s not found", downloadID)
	}
	cancel()
	return nil
}

// ── Helpers ───────────────────────────────────────────────────────────────────

func (a *App) emit(downloadID string, ev DownloadEvent) {
	ev.DownloadID = downloadID
	wailsruntime.EventsEmit(a.ctx, "download:progress", ev)
}

var progressRe = regexp.MustCompile(`\[download\]\s+([\d.]+)%\s+of\s+~?\s*([\d.]+\S*)\s+at\s+([\S]+)\s+ETA\s+(\S+)`)
var mergeRe = regexp.MustCompile(`\[Merger\]|Merging formats`)

func parseProgressLine(id, line string) (DownloadEvent, bool) {
	if mergeRe.MatchString(line) {
		return DownloadEvent{DownloadID: id, Percent: 99, Status: "merging"}, true
	}
	m := progressRe.FindStringSubmatch(line)
	if m == nil {
		return DownloadEvent{}, false
	}
	pct, _ := strconv.ParseFloat(strings.TrimSpace(m[1]), 64)
	return DownloadEvent{
		DownloadID: id,
		Percent:    pct,
		Size:       m[2],
		Speed:      m[3],
		ETA:        m[4],
		Status:     "downloading",
	}, true
}

func buildArgs(url, formatID, outputDir string, isAudioOnly bool, ffmpegPath string) []string {
	tpl := filepath.Join(outputDir, "%(title)s.%(ext)s")
	var args []string
	if ffmpegPath != "" {
		args = append(args, "--ffmpeg-location", ffmpegPath)
	}
	if isAudioOnly {
		ext := "mp3"
		if formatID == "m4a" {
			ext = "m4a"
		}
		return append(args, "-f", "bestaudio/best", "--extract-audio",
			"--audio-format", ext, "--audio-quality", "0",
			"-o", tpl, "--no-playlist", url)
	}
	height := "1080"
	switch formatID {
	case "720p":
		height = "720"
	case "480p":
		height = "480"
	case "360p":
		height = "360"
	}
	format := fmt.Sprintf("bestvideo[height<=%s]+bestaudio/best[height<=%s]", height, height)
	return append(args, "-f", format, "--merge-output-format", "mp4",
		"-o", tpl, "--no-playlist", url)
}

func getString(m map[string]interface{}, key string) string {
	if v, ok := m[key].(string); ok {
		return v
	}
	return ""
}

func getInt(m map[string]interface{}, key string) int {
	switch v := m[key].(type) {
	case float64:
		return int(v)
	case int:
		return v
	}
	return 0
}
