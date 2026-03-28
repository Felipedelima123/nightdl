export interface VideoInfo {
  id: string;
  title: string;
  thumbnail: string;
  duration: number;
  uploader: string;
  view_count: number;
  is_playlist: boolean;
  formats: Format[];
}

export interface Format {
  format_id: string;
  ext: string;
  resolution: string;
  filesize: number;
  vcodec: string;
  acodec: string;
  tbr: number;
}

export type DownloadStatus =
  | "downloading"
  | "merging"
  | "completed"
  | "failed"
  | "cancelled";

export interface DownloadEvent {
  download_id: string;
  percent: number;
  speed: string;
  eta: string;
  size: string;
  status: DownloadStatus;
}

export interface HistoryEntry {
  id: string;
  download_id: string;
  title: string;
  thumbnail: string;
  url: string;
  format_label: string;
  output_dir: string;
  downloaded_at: string;
}

export interface FormatOption {
  label: string;
  value: string;
  type: "video" | "audio";
  is_audio_only: boolean;
}

export const FORMAT_OPTIONS: FormatOption[] = [
  { label: "MP4 1080p", value: "1080p", type: "video", is_audio_only: false },
  { label: "MP4 720p",  value: "720p",  type: "video", is_audio_only: false },
  { label: "MP4 480p",  value: "480p",  type: "video", is_audio_only: false },
  { label: "MP4 360p",  value: "360p",  type: "video", is_audio_only: false },
  { label: "MP3 Audio", value: "mp3",   type: "audio", is_audio_only: true  },
  { label: "M4A Audio", value: "m4a",   type: "audio", is_audio_only: true  },
];
