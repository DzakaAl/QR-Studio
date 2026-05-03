import { useRef, useState } from "react";
import { HexColorPicker } from "react-colorful";
import { Label } from "@/Components/ui/label";
import { Button } from "@/Components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/Components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/Components/ui/select";
import { Slider } from "@/Components/ui/slider";
import { Upload, X } from "lucide-react";
import { removeLogoBackground, type QrOptions, type QrDotStyle } from "@/lib/qr";

interface Props {
  options: QrOptions;
  onChange: (next: QrOptions) => void;
}

function ColorField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      <Popover>
        <PopoverTrigger asChild>
          <button
            type="button"
            className="flex items-center gap-3 w-full rounded-md border border-input bg-background px-3 py-2 text-sm hover:bg-accent/30 transition-smooth"
          >
            <span
              className="h-6 w-6 rounded-md border border-border shadow-sm"
              style={{ backgroundColor: value }}
            />
            <span className="font-mono uppercase">{value}</span>
          </button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-3">
          <HexColorPicker color={value} onChange={onChange} />
        </PopoverContent>
      </Popover>
    </div>
  );
}

export function QrCustomizer({ options, onChange }: Props) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [logoName, setLogoName] = useState<string | null>(null);
  const [logoProcessing, setLogoProcessing] = useState(false);

  const readFileAsDataUrl = (file: File) =>
    new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = () => reject(new Error("Failed to read file"));
      reader.readAsDataURL(file);
    });

  const handleLogo = async (file: File) => {
    if (file.size > 1024 * 1024) return;
    setLogoProcessing(true);
    try {
      let dataUrl = await readFileAsDataUrl(file);
      if (file.type !== "image/svg+xml") {
        dataUrl = await removeLogoBackground(dataUrl);
      }
      onChange({ ...options, logoDataUrl: dataUrl });
      setLogoName(file.name);
    } finally {
      setLogoProcessing(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-4">
        <ColorField
          label="Warna QR"
          value={options.fgColor}
          onChange={(v) => onChange({ ...options, fgColor: v })}
        />
        <ColorField
          label="Warna Latar"
          value={options.bgColor}
          onChange={(v) => onChange({ ...options, bgColor: v })}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Style titik</Label>
          <Select
            value={options.dotStyle}
            onValueChange={(v) =>
              onChange({ ...options, dotStyle: v as QrDotStyle })
            }
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="square">Kotak</SelectItem>
              <SelectItem value="rounded">Rounded</SelectItem>
              <SelectItem value="dots">Bulat</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label>Koreksi error</Label>
          <Select
            value={options.errorLevel as string}
            onValueChange={(v) =>
              onChange({ ...options, errorLevel: v as QrOptions["errorLevel"] })
            }
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="L">Rendah (7%)</SelectItem>
              <SelectItem value="M">Sedang (15%)</SelectItem>
              <SelectItem value="Q">Tinggi (25%)</SelectItem>
              <SelectItem value="H">Maks (30%)</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label>Ukuran</Label>
          <span className="text-sm text-muted-foreground font-mono">
            {options.size}px
          </span>
        </div>
        <Slider
          value={[options.size]}
          min={256}
          max={1024}
          step={128}
          onValueChange={(v) => onChange({ ...options, size: v[0] })}
        />
      </div>

      <div className="space-y-2">
        <Label>Logo (opsional)</Label>
        <input
          ref={fileRef}
          type="file"
          accept="image/png,image/jpeg,image/svg+xml"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) handleLogo(f);
          }}
        />
        {options.logoDataUrl ? (
          <div className="flex items-center gap-3 rounded-md border border-input bg-background px-3 py-2">
            <img
              src={options.logoDataUrl}
              alt="Logo preview"
              className="h-10 w-10 rounded object-contain bg-muted"
            />
            <span className="flex-1 text-sm truncate text-muted-foreground">
              {logoName || "Logo aktif"}
            </span>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => {
                onChange({ ...options, logoDataUrl: null });
                setLogoName(null);
              }}
              aria-label="Hapus logo"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        ) : (
          <Button
            variant="outline"
            className="w-full"
            disabled={logoProcessing}
            onClick={() => fileRef.current?.click()}
          >
            <Upload className="h-4 w-4 mr-2" />
            {logoProcessing ? "Memproses logo..." : "Upload logo (max 1MB)"}
          </Button>
        )}
      </div>
    </div>
  );
}
