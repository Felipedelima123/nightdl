import { useState, useEffect } from "react";
import { EventsOn } from "../../wailsjs/runtime/runtime";
import type { DownloadEvent } from "@/lib/types";

export function useDownload() {
  const [downloads, setDownloads] = useState<Map<string, DownloadEvent>>(new Map());

  useEffect(() => {
    const unlisten = EventsOn("download:progress", (event: DownloadEvent) => {
      setDownloads((prev) => {
        const next = new Map(prev);
        next.set(event.download_id, event);

        if (["completed", "failed", "cancelled"].includes(event.status)) {
          setTimeout(() => {
            setDownloads((d) => {
              const m = new Map(d);
              m.delete(event.download_id);
              return m;
            });
          }, 4000);
        }

        return next;
      });
    });

    return () => {
      unlisten();
    };
  }, []);

  return { downloads };
}
