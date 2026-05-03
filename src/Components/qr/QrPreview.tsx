import { useEffect, useRef, useState } from "react";
import { Button } from "@/Components/ui/button";
import { Card } from "@/Components/ui/card";
import { Download, FileImage, FileType2, Sparkles } from "lucide-react";
import jsPDF from "jspdf";
import {
  downloadBlob,
  downloadDataUrl,
  encodePayload,
  generateSvgString,
  getTypeLabel,
  renderQrToCanvas,
  type QrOptions,
  type QrPayload,
} from "@/lib/qr";

interface Props {
  payload: QrPayload;
  options: QrOptions;
}

export function QrPreview({ payload, options }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);

  const isEmpty = !encodePayload(payload);

  useEffect(() => {
    let cancelled = false;
    const id = setTimeout(async () => {
      if (!canvasRef.current) return;
      try {
        await renderQrToCanvas(canvasRef.current, payload, options);
        if (!cancelled) {
          setReady(!isEmpty);
        }
      } catch {
        if (!cancelled) setReady(false);
      }
    }, 120);
    return () => {
      cancelled = true;
      clearTimeout(id);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [payload, options]);

  const downloadPng = () => {
    if (!canvasRef.current || !ready) return;
    const url = canvasRef.current.toDataURL("image/png");
    downloadDataUrl(url, `qrcode-${Date.now()}.png`);
  };

  const downloadSvg = async () => {
    if (!ready) return;
    const svg = await generateSvgString(payload, options);
    if (!svg) return;
    downloadBlob(new Blob([svg], { type: "image/svg+xml" }), `qrcode-${Date.now()}.svg`);
  };

  const downloadPdf = () => {
    if (!canvasRef.current || !ready) return;
    const dataUrl = canvasRef.current.toDataURL("image/png");
    const pdf = new jsPDF({ unit: "mm", format: "a4" });
    const pageW = pdf.internal.pageSize.getWidth();
    const sizeMm = 100;
    const x = (pageW - sizeMm) / 2;
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(18);
    pdf.text("QR Code", pageW / 2, 30, { align: "center" });
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(11);
    pdf.text(getTypeLabel(payload.type), pageW / 2, 38, { align: "center" });
    pdf.addImage(dataUrl, "PNG", x, 50, sizeMm, sizeMm);
    pdf.save(`qrcode-${Date.now()}.pdf`);
  };

  return (
    <Card className="p-6 md:p-8 shadow-card border-border/60 rounded-2xl flex flex-col items-center justify-center gap-6 h-full">
      <div className="relative w-full aspect-square max-w-lg rounded-2xl bg-surface border border-border/60 p-6 flex items-center justify-center">
        {!ready && (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-muted-foreground gap-2">
            <Sparkles className="h-8 w-8 opacity-50" />
            <p className="text-sm">Mulai isi konten untuk melihat preview</p>
          </div>
        )}
        <canvas
          ref={canvasRef}
          className="max-w-full max-h-full rounded-lg transition-all duration-500"
          style={{
            opacity: ready ? 1 : 0,
            transform: ready ? "scale(1)" : "scale(0.92)",
          }}
        />
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-2 w-full">
        <Button
          onClick={downloadPng}
          disabled={!ready}
          variant="outline"
          className="shadow-elegant md:col-span-1 active:bg-primary active:text-primary-foreground active:border-primary"
        >
          <Download className="h-4 w-4 mr-1.5" />
          PNG
        </Button>
        <Button onClick={downloadSvg} disabled={!ready} variant="outline">
          <FileImage className="h-4 w-4 mr-1.5" />
          SVG
        </Button>
        <Button onClick={downloadPdf} disabled={!ready} variant="outline">
          <FileType2 className="h-4 w-4 mr-1.5" />
          PDF
        </Button>
      </div>
    </Card>
  );
}
