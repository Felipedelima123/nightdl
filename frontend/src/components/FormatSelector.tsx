import { Film, Music } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { FORMAT_OPTIONS } from "@/lib/types";

interface FormatSelectorProps {
  value: string;
  onChange: (value: string) => void;
}

export function FormatSelector({ value, onChange }: FormatSelectorProps) {
  const videoFormats = FORMAT_OPTIONS.filter((f) => f.type === "video");
  const audioFormats = FORMAT_OPTIONS.filter((f) => f.type === "audio");

  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger>
        <SelectValue placeholder="Selecionar formato..." />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          <SelectLabel className="flex items-center gap-1.5">
            <Film className="h-3 w-3" /> Vídeo
          </SelectLabel>
          {videoFormats.map((f) => (
            <SelectItem key={f.value} value={f.value}>
              {f.label}
            </SelectItem>
          ))}
        </SelectGroup>
        <SelectGroup>
          <SelectLabel className="flex items-center gap-1.5">
            <Music className="h-3 w-3" /> Áudio
          </SelectLabel>
          {audioFormats.map((f) => (
            <SelectItem key={f.value} value={f.value}>
              {f.label}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  );
}
