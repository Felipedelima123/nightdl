//go:build darwin

package main

import _ "embed"

//go:embed binaries/yt-dlp
var ytdlpBinary []byte

//go:embed binaries/ffmpeg-arm64
var ffmpegArm64Binary []byte

//go:embed binaries/ffmpeg-amd64
var ffmpegAmd64Binary []byte
