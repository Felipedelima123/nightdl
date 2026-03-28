import { useState, type FormEvent } from "react";
import { Search, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface URLInputProps {
  onFetch: (url: string) => Promise<void>;
  loading: boolean;
}

const YT_REGEX = /^https?:\/\/(www\.)?(youtube\.com\/(watch|shorts|playlist)|youtu\.be\/)/;

export function URLInput({ onFetch, loading }: URLInputProps) {
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = url.trim();
    if (!trimmed) return;
    if (!YT_REGEX.test(trimmed)) {
      setError("Cole um link válido do YouTube");
      return;
    }
    setError("");
    await onFetch(trimmed);
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-2">
      <div className="flex gap-2">
        <Input
          value={url}
          onChange={(e) => { setUrl(e.target.value); setError(""); }}
          placeholder="https://www.youtube.com/watch?v=..."
          className="flex-1 font-mono text-sm"
          disabled={loading}
          autoFocus
        />
        <Button type="submit" disabled={loading || !url.trim()} className="shrink-0">
          {loading ? (
            <Loader2 className="animate-spin" />
          ) : (
            <Search className="h-4 w-4" />
          )}
          {loading ? "Buscando..." : "Buscar"}
        </Button>
      </div>
      {error && <p className="text-xs text-destructive">{error}</p>}
    </form>
  );
}
