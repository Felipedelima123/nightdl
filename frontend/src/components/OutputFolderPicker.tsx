import { FolderOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SelectOutputDir } from "../../wailsjs/go/main/App";

interface OutputFolderPickerProps {
  value: string;
  onChange: (path: string) => void;
}

export function OutputFolderPicker({ value, onChange }: OutputFolderPickerProps) {
  const handleBrowse = async () => {
    const dir = await SelectOutputDir();
    if (dir) onChange(dir);
  };

  return (
    <div className="flex gap-2">
      <Input
        value={value}
        readOnly
        placeholder="Selecionar pasta de destino..."
        className="flex-1 font-mono text-xs cursor-default"
        title={value}
      />
      <Button variant="outline" onClick={handleBrowse} className="shrink-0 gap-1.5">
        <FolderOpen className="h-4 w-4" />
        Pasta
      </Button>
    </div>
  );
}
