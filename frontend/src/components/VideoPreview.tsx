import { Clock, Eye, User } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatDuration, formatViewCount } from "@/lib/utils";
import type { VideoInfo } from "@/lib/types";

interface VideoPreviewProps {
  info: VideoInfo;
}

export function VideoPreview({ info }: VideoPreviewProps) {
  return (
    <Card className="overflow-hidden">
      <div className="flex gap-4 p-4">
        <div className="relative shrink-0">
          <img
            src={info.thumbnail}
            alt={info.title}
            className="w-44 h-28 object-cover rounded-lg bg-secondary"
          />
          {info.duration > 0 && (
            <span className="absolute bottom-1 right-1 bg-black/80 text-white text-xs px-1.5 py-0.5 rounded font-mono">
              {formatDuration(info.duration)}
            </span>
          )}
        </div>

        <CardContent className="p-0 flex flex-col justify-between gap-2 min-w-0">
          <div className="flex flex-col gap-1">
            {info.is_playlist && (
              <Badge variant="cyan" className="w-fit">Playlist</Badge>
            )}
            <h2 className="font-semibold text-sm leading-snug line-clamp-3 text-foreground">
              {info.title}
            </h2>
          </div>

          <div className="flex flex-col gap-1">
            {info.uploader && (
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <User className="h-3 w-3 shrink-0" />
                <span className="truncate">{info.uploader}</span>
              </div>
            )}
            {info.duration > 0 && (
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Clock className="h-3 w-3 shrink-0" />
                <span>{formatDuration(info.duration)}</span>
              </div>
            )}
            {info.view_count > 0 && (
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Eye className="h-3 w-3 shrink-0" />
                <span>{formatViewCount(info.view_count)}</span>
              </div>
            )}
          </div>
        </CardContent>
      </div>
    </Card>
  );
}
