import { useState, useEffect } from "react";
import { AlertTriangle, Youtube } from "lucide-react";
import { URLInput } from "@/components/URLInput";
import { VideoPreview } from "@/components/VideoPreview";
import { FormatSelector } from "@/components/FormatSelector";
import { OutputFolderPicker } from "@/components/OutputFolderPicker";
import { DownloadButton } from "@/components/DownloadButton";
import { DownloadProgress } from "@/components/DownloadProgress";
import { DownloadHistory } from "@/components/DownloadHistory";
import { useDownload } from "@/hooks/useDownload";
import { useHistory } from "@/hooks/useHistory";
import { FetchInfo, CheckYtDlp, CheckFfmpeg, GetDefaultDownloadsDir } from "../wailsjs/go/main/App";
import type { VideoInfo, FormatOption, HistoryEntry } from "@/lib/types";
import { FORMAT_OPTIONS } from "@/lib/types";

export default function App() {
  const [url, setUrl] = useState("");
  const [info, setInfo] = useState<VideoInfo | null>(null);
  const [fetchLoading, setFetchLoading] = useState(false);
  const [fetchError, setFetchError] = useState("");

  const [selectedFormat, setSelectedFormat] = useState("1080p");
  const selectedOption = FORMAT_OPTIONS.find((f) => f.value === selectedFormat) ?? null;
  const [outputDir, setOutputDir] = useState("");
  const [activeDownloadId, setActiveDownloadId] = useState<string | null>(null);

  const [ytdlpMissing, setYtdlpMissing] = useState(false);
  const [ffmpegMissing, setFfmpegMissing] = useState(false);

  const { downloads } = useDownload();
  const { history, addEntry, clearHistory } = useHistory();

  // Check for yt-dlp and set default output dir on mount
  useEffect(() => {
    CheckYtDlp().then((ok) => setYtdlpMissing(!ok));
    CheckFfmpeg().then((ok) => setFfmpegMissing(!ok));
    GetDefaultDownloadsDir().then((dir) => {
      setOutputDir(localStorage.getItem("yt-output-dir") || dir);
    });
  }, []);

  // Watch for download completion to add to history
  useEffect(() => {
    if (!activeDownloadId) return;
    const event = downloads.get(activeDownloadId);
    if (event?.status === "completed" && info) {
      const entry: HistoryEntry = {
        id: crypto.randomUUID(),
        download_id: activeDownloadId,
        title: info.title,
        thumbnail: info.thumbnail,
        url,
        format_label: selectedOption?.label ?? selectedFormat,
        output_dir: outputDir,
        downloaded_at: new Date().toISOString(),
      };
      addEntry(entry);
      setActiveDownloadId(null);
    }
    if (event?.status === "failed" || event?.status === "cancelled") {
      setActiveDownloadId(null);
    }
  }, [downloads, activeDownloadId]);

  const handleFetch = async (fetchUrl: string) => {
    setFetchLoading(true);
    setFetchError("");
    setInfo(null);
    setUrl(fetchUrl);
    window.__currentUrl__ = fetchUrl;

    try {
      const result = await FetchInfo(fetchUrl);
      setInfo(result);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      setFetchError(msg || "Erro ao buscar informações do vídeo");
    } finally {
      setFetchLoading(false);
    }
  };

  const handleOutputDirChange = (dir: string) => {
    setOutputDir(dir);
    localStorage.setItem("yt-output-dir", dir);
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-3xl mx-auto px-6 py-3 flex items-center gap-3">
          <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-primary/20">
            <Youtube className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h1 className="text-sm font-semibold text-foreground">YouTube Downloader</h1>
            <p className="text-[10px] text-muted-foreground">Baixe vídeos e áudios do YouTube</p>
          </div>
        </div>
      </header>

      {/* Main */}
      <main className="flex-1 max-w-3xl mx-auto w-full px-6 py-6 flex flex-col gap-5">

        {/* yt-dlp warning */}
        {ytdlpMissing && (
          <div className="flex items-start gap-3 rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-sm">
            <AlertTriangle className="h-4 w-4 text-destructive mt-0.5 shrink-0" />
            <div>
              <p className="font-medium text-destructive">yt-dlp não encontrado</p>
              <p className="text-muted-foreground text-xs mt-0.5">
                Instale com: <code className="bg-secondary px-1 rounded">brew install yt-dlp</code>
              </p>
            </div>
          </div>
        )}

        {/* ffmpeg warning — only relevant for video formats */}
        {ffmpegMissing && !selectedOption?.is_audio_only && (
          <div className="flex items-start gap-3 rounded-lg border border-[#ffb86c]/40 bg-[#ffb86c]/10 p-3 text-sm">
            <AlertTriangle className="h-4 w-4 text-[#ffb86c] mt-0.5 shrink-0" />
            <div>
              <p className="font-medium text-[#ffb86c]">ffmpeg não encontrado</p>
              <p className="text-muted-foreground text-xs mt-0.5">
                Necessário para unir vídeo e áudio. Instale com:{" "}
                <code className="bg-secondary px-1 rounded">brew install ffmpeg</code>
              </p>
            </div>
          </div>
        )}

        {/* URL Input */}
        <URLInput onFetch={handleFetch} loading={fetchLoading} />

        {fetchError && (
          <div className="flex items-start gap-2 rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-xs text-destructive">
            <AlertTriangle className="h-3.5 w-3.5 mt-0.5 shrink-0" />
            {fetchError}
          </div>
        )}

        {/* Video info + format selector */}
        {info && (
          <div className="flex flex-col gap-4">
            <VideoPreview info={info} />

            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-muted-foreground">Formato</label>
                <FormatSelector
                  value={selectedFormat}
                  onChange={(val) => setSelectedFormat(val)}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-muted-foreground">Pasta de destino</label>
                <OutputFolderPicker value={outputDir} onChange={handleOutputDirChange} />
              </div>
            </div>

            <DownloadButton
              info={info}
              formatOption={selectedOption}
              outputDir={outputDir}
              activeDownloadId={activeDownloadId}
              onStart={setActiveDownloadId}
              onCancel={() => setActiveDownloadId(null)}
              onComplete={addEntry}
            />
          </div>
        )}

        {/* Active downloads */}
        {downloads.size > 0 && (
          <div className="flex flex-col gap-2">
            {Array.from(downloads.values()).map((event) => (
              <DownloadProgress
                key={event.download_id}
                event={event}
                title={info?.title}
              />
            ))}
          </div>
        )}

        {/* History */}
        <DownloadHistory entries={history} onClear={clearHistory} />
      </main>
    </div>
  );
}
