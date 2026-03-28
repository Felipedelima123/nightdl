//go:build darwin

package main

import (
	"os"
	"os/exec"
	"path/filepath"
	gort "runtime"
)

func getAppSupportDir() (string, error) {
	home, err := os.UserHomeDir()
	if err != nil {
		return "", err
	}
	return filepath.Join(home, "Library", "Application Support", "youtube-downloader"), nil
}

func ytdlpFilename() string  { return "yt-dlp" }
func ffmpegFilename() string { return "ffmpeg" }

func getFfmpegBinary() []byte {
	if gort.GOARCH == "arm64" {
		return ffmpegArm64Binary
	}
	return ffmpegAmd64Binary
}

func openFolder(path string) error {
	return exec.Command("open", path).Start()
}
