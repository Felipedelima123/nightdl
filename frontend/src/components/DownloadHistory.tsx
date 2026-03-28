import { FolderOpen, Trash2, Download, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { OpenFolder } from "../../wailsjs/go/main/App";
import type { HistoryEntry } from "@/lib/types";

interface DownloadHistoryProps {
  entries: HistoryEntry[];
  onClear: () => void;
}

export function DownloadHistory({ entries, onClear }: DownloadHistoryProps) {
  if (entries.length === 0) return null;

  const handleOpenFolder = async (path: string) => {
    try {
      await OpenFolder(path);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm flex items-center gap-2">
            <Clock className="h-4 w-4 text-muted-foreground" />
            Histórico ({entries.length})
          </CardTitle>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClear}
            className="h-7 text-xs text-muted-foreground hover:text-destructive"
          >
            <Trash2 className="h-3 w-3" />
            Limpar
          </Button>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <div className="max-h-56 overflow-y-auto divide-y divide-border">
          {entries.map((entry) => (
            <div key={entry.id} className="flex items-center gap-3 px-4 py-2.5 hover:bg-accent/30 transition-colors">
              <img
                src={entry.thumbnail}
                alt={entry.title}
                className="w-14 h-9 object-cover rounded shrink-0 bg-secondary"
              />
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium truncate text-foreground">{entry.title}</p>
                <div className="flex items-center gap-2 mt-0.5">
                  <Badge variant="purple" className="text-[10px] px-1.5 py-0">
                    {entry.format_label}
                  </Badge>
                  <span className="text-[10px] text-muted-foreground">
                    {new Date(entry.downloaded_at).toLocaleDateString("pt-BR")}
                  </span>
                </div>
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7 shrink-0 text-muted-foreground hover:text-foreground"
                onClick={() => handleOpenFolder(entry.output_dir)}
                title="Abrir pasta"
              >
                <FolderOpen className="h-3.5 w-3.5" />
              </Button>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
