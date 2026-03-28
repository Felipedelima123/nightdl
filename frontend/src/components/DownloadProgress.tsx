import { Zap, Clock, HardDrive, CheckCircle2, XCircle, AlertCircle } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import type { DownloadEvent } from "@/lib/types";

interface DownloadProgressProps {
  event: DownloadEvent;
  title?: string;
}

const statusConfig = {
  downloading: { label: "Baixando",  variant: "purple" as const, icon: Zap },
  merging:     { label: "Mesclando", variant: "cyan"   as const, icon: Zap },
  completed:   { label: "Concluído", variant: "green"  as const, icon: CheckCircle2 },
  failed:      { label: "Erro",      variant: "red"    as const, icon: XCircle },
  cancelled:   { label: "Cancelado", variant: "yellow" as const, icon: AlertCircle },
};

export function DownloadProgress({ event, title }: DownloadProgressProps) {
  const cfg = statusConfig[event.status] ?? statusConfig.downloading;
  const Icon = cfg.icon;

  const isActive = event.status === "downloading" || event.status === "merging";

  return (
    <Card className={isActive ? "border-primary/40 shadow-[0_0_12px_rgba(189,147,249,0.15)]" : ""}>
      <CardContent className="p-4 flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          {title && (
            <p className="text-sm font-medium truncate flex-1 text-foreground" title={title}>
              {title}
            </p>
          )}
          <Badge variant={cfg.variant} className="shrink-0 gap-1">
            <Icon className="h-3 w-3" />
            {cfg.label}
          </Badge>
        </div>

        <div className="flex flex-col gap-1.5">
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>{event.status === "merging" ? "Processando..." : `${event.percent.toFixed(1)}%`}</span>
            {event.size && <span className="flex items-center gap-1"><HardDrive className="h-3 w-3" />{event.size}</span>}
          </div>
          <Progress value={event.percent} className={isActive ? "h-2" : "h-1.5"} />
        </div>

        {isActive && (event.speed || event.eta) && (
          <div className="flex gap-4 text-xs text-muted-foreground">
            {event.speed && (
              <span className="flex items-center gap-1 text-[#bd93f9]">
                <Zap className="h-3 w-3" />{event.speed}
              </span>
            )}
            {event.eta && (
              <span className="flex items-center gap-1">
                <Clock className="h-3 w-3" />ETA {event.eta}
              </span>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
