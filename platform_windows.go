//go:build windows

package main

import (
	"os"
	"os/exec"
	"path/filepath"
)

func getAppSupportDir() (string, error) {
	appData := os.Getenv("APPDATA")
	if appData == "" {
		home, err := os.UserHomeDir()
		if err != nil {
			return "", err
		}
		appData = filepath.Join(home, "AppData", "Roaming")
	}
	return filepath.Join(appData, "youtube-downloader"), nil
}

func ytdlpFilename() string  { return "yt-dlp.exe" }
func ffmpegFilename() string { return "ffmpeg.exe" }

func getFfmpegBinary() []byte {
	return ffmpegArm64Binary // single Windows binary
}

func openFolder(path string) error {
	return exec.Command("explorer", path).Start()
}
