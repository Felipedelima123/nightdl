# nightdl — The Night is Dark and Full of Downloads

> *"The night is dark and full of terrors."* — and so are online video downloaders.

![Platform](https://img.shields.io/badge/platform-macOS%20%7C%20Windows-blueviolet)
![Built with](https://img.shields.io/badge/built%20with-Go%20%2B%20Wails%20%2B%20React-8be9fd)
![License](https://img.shields.io/badge/license-MIT-50fa7b)

<br />

![nightdl ready to download](https://raw.githubusercontent.com/Felipedelima123/nightdl/main/images/nigthdl-ready.png)

---

## The story behind this app

My father-in-law loves watching videos. Tutorials, music, documentaries — you name it.
The problem? Every time he wanted to save something for offline viewing, he'd end up on
some shady website full of pop-ups, fake download buttons, and malware disguised as video converters.

He's not very tech-savvy, and I got tired of cleaning up his computer.

So I built **nightdl** — a clean, simple, no-nonsense desktop app that does one thing well:
downloads YouTube videos safely, without ads, trackers, or suspicious installers.

No browser extension. No website. No bullshit. Just open the app, paste the link, and download.

---

## Screenshots

### Pick your format and hit download
![Ready to download](https://raw.githubusercontent.com/Felipedelima123/nightdl/main/images/nigthdl-ready.png)

### Real-time progress — no black boxes
![Download in progress](https://raw.githubusercontent.com/Felipedelima123/nightdl/main/images/nigthdl-downloading.png)

### The app
![nightdl](https://raw.githubusercontent.com/Felipedelima123/nightdl/main/images/nightdl.png)

---

## Features

- **One-click downloads** — paste a YouTube URL and go
- **Video + Audio merged** automatically into a single MP4
- **Audio-only** export as MP3 or M4A
- **Quality selector** — 1080p, 720p, 480p, 360p
- **Download history** with quick folder access
- **100% offline after install** — no accounts, no telemetry, no internet required beyond the actual download
- **Zero dependencies for the end user** — yt-dlp and ffmpeg are bundled inside the app

---

## Download

Head to the [Releases](../../releases) page and grab the build for your platform:

| Platform | File |
|----------|------|
| macOS (Apple Silicon + Intel) | `YouTube-Downloader-macOS.dmg` |
| Windows 64-bit | `YouTube-Downloader-Windows.exe` |

Just install and run. No setup required.

---

## Built with

| Layer | Technology |
|-------|-----------|
| Desktop framework | [Wails v2](https://wails.io) (Go + native WebView) |
| Backend | Go |
| Frontend | React + TypeScript + Tailwind CSS |
| UI components | shadcn/ui — Dracula theme |
| Video engine | [yt-dlp](https://github.com/yt-dlp/yt-dlp) (bundled) |
| Merge engine | [ffmpeg](https://ffmpeg.org) (bundled) |

---

## Building from source

### Requirements

- [Go 1.23+](https://go.dev)
- [Bun](https://bun.sh)
- [Wails CLI](https://wails.io/docs/gettingstarted/installation)

```bash
go install github.com/wailsapp/wails/v2/cmd/wails@latest
```

### Download bundled binaries

These are not committed to the repository. Download them before building:

**macOS:**
```bash
mkdir -p binaries

# yt-dlp
curl -L https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp_macos \
  -o binaries/yt-dlp && chmod +x binaries/yt-dlp

# ffmpeg (arm64)
curl -L https://github.com/eugeneware/ffmpeg-static/releases/download/b6.1.1/ffmpeg-darwin-arm64 \
  -o binaries/ffmpeg-arm64 && chmod +x binaries/ffmpeg-arm64

# ffmpeg (amd64)
curl -L https://evermeet.cx/ffmpeg/getrelease/ffmpeg/zip -o /tmp/ffmpeg.zip
unzip /tmp/ffmpeg.zip -d /tmp/ffmpeg-extract
cp /tmp/ffmpeg-extract/ffmpeg binaries/ffmpeg-amd64 && chmod +x binaries/ffmpeg-amd64
```

**Windows (PowerShell):**
```powershell
mkdir binaries

# yt-dlp
curl -L https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp.exe `
  -o binaries/yt-dlp.exe

# ffmpeg
curl -L "https://github.com/BtbN/FFmpeg-Builds/releases/download/latest/ffmpeg-master-latest-win64-gpl.zip" `
  -o ffmpeg.zip
Expand-Archive ffmpeg.zip -DestinationPath ffmpeg-extract
cp ffmpeg-extract\ffmpeg-master-latest-win64-gpl\bin\ffmpeg.exe binaries\ffmpeg.exe
```

### Run in development

```bash
wails dev
```

### Build for production

```bash
# macOS universal binary (arm64 + amd64)
wails build -platform darwin/universal -clean

# Windows
wails build -platform windows/amd64 -clean
```

Automated builds for both platforms are handled by GitHub Actions on every version tag push (`v*`).

---

## Why not just use an online downloader?

Because they're terrible:

- **Malware** — fake download buttons that install adware, toolbars, or worse
- **Privacy** — your video history is logged and sold
- **Reliability** — they go down, change domains, or get taken down constantly
- **Quality** — most cap downloads at 720p or add watermarks

nightdl bundles yt-dlp and ffmpeg directly. Everything runs locally on your machine.

---

## License

MIT — do whatever you want with it.

---

*Made with love for my father-in-law, who deserved better than whatever "FreeVideoDownloader2024.exe" was doing to his computer.*
