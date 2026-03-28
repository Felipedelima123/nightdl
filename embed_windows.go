//go:build windows

package main

import _ "embed"

//go:embed binaries/yt-dlp.exe
var ytdlpBinary []byte

//go:embed binaries/ffmpeg.exe
var ffmpegArm64Binary []byte

// unused on Windows — amd64 binary serves all Windows targets
var ffmpegAmd64Binary []byte
