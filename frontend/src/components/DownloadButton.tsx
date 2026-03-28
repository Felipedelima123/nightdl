import { Download, X, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { StartDownload, CancelDownload } from "../../wailsjs/go/main/App";
import type { VideoInfo, FormatOption, HistoryEntry } from "@/lib/types";

interface DownloadButtonProps {
  info: VideoInfo | null;
  formatOption: FormatOption | null;
  outputDir: string;
  activeDownloadId: string | null;
  onStart: (downloadId: string) => void;
  onCancel: () => void;
  onComplete: (entry: HistoryEntry) => void;
}

export function DownloadButton({
  info,
  formatOption,
  outputDir,
  activeDownloadId,
  onStart,
  onCancel,
  onComplete: _onComplete,
}: DownloadButtonProps) {
  const isActive = !!activeDownloadId;
  const canDownload = !!info && !!formatOption && !!outputDir && !isActive;

  const handleDownload = async () => {
    if (!info || !formatOption || !outputDir) return;
    const id = crypto.randomUUID();
    onStart(id);
    try {
      await StartDownload(
        window.__currentUrl__ ?? "",
        formatOption.value,
        outputDir,
        id,
        formatOption.is_audio_only
      );
    } catch (err) {
      console.error("Download error:", err);
    }
  };

  const handleCancel = async () => {
    if (!activeDownloadId) return;
    try {
      await CancelDownload(activeDownloadId);
    } catch (err) {
      console.error("Cancel error:", err);
    }
    onCancel();
  };

  if (isActive) {
    return (
      <Button variant="destructive" onClick={handleCancel} className="w-full">
        <X className="h-4 w-4" />
        Cancelar Download
      </Button>
    );
  }

  return (
    <Button onClick={handleDownload} disabled={!canDownload} className="w-full gap-2">
      {canDownload ? (
        <Download className="h-4 w-4" />
      ) : (
        <Loader2 className="h-4 w-4 opacity-50" />
      )}
      Baixar
    </Button>
  );
}

declare global {
  interface Window {
    __currentUrl__?: string;
  }
}
