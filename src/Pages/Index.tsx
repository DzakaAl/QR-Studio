import { useEffect, useState } from "react";
import { Card } from "@/Components/ui/card";
import { Button } from "@/Components/ui/button";
import { Separator } from "@/Components/ui/separator";
import { QrCode, Moon, Sun, Sparkles } from "lucide-react";
import { QrForm } from "@/Components/qr/QrForm";
import { QrCustomizer } from "@/Components/qr/QrCustomizer";
import { QrPreview } from "@/Components/qr/QrPreview";
import { DEFAULT_OPTIONS, type QrPayload } from "@/lib/qr";

const Index = () => {
  const appName = "QR Studio";
  const [payload, setPayload] = useState<QrPayload>({ type: "url", data: {} });
  const [options, setOptions] = useState(DEFAULT_OPTIONS);
  const [dark, setDark] = useState(false);

  useEffect(() => {
    document.title = `${appName} — Generator QR Code`;
    const saved = localStorage.getItem("theme") === "dark";
    setDark(saved);
    document.documentElement.classList.toggle("dark", saved);
  }, []);

  const toggleTheme = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("theme", next ? "dark" : "light");
  };

  return (
    <>
      <div className="min-h-screen">
        {/* Header */}
        <header className="border-b border-border/60 bg-background/80 backdrop-blur-md sticky top-0 z-30">
          <div className="container max-w-7xl flex items-center justify-between py-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-primary flex items-center justify-center shadow-elegant">
                <QrCode className="h-5 w-5 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-lg font-bold leading-tight">{appName}</h1>
                <p className="text-xs text-muted-foreground">
                  Generator QR code modern
                </p>
              </div>
            </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={toggleTheme}
                  aria-label="Toggle theme"
                  className="rounded-full"
                >
                  {dark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
                </Button>
              </div>
          </div>
        </header>

        <main className="container max-w-7xl py-10 space-y-12">
          {/* Hero */}
          <section className="text-center max-w-2xl mx-auto space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent text-accent-foreground text-xs font-medium">
              <Sparkles className="h-3 w-3" />
              Cepat, gratis, tanpa watermark
            </div>
            <h2 className="text-4xl md:text-5xl font-bold tracking-tight">
              Buat QR Code dengan{" "}
              <span className="text-primary">Mudah</span>
            </h2>
            <p className="text-muted-foreground md:text-lg">
              Pilih jenis konten, sesuaikan tampilan, lalu unduh dalam format
              PNG, SVG, atau PDF.
            </p>
          </section>

          {/* Two-column workspace */}
          <section className="grid lg:grid-cols-2 gap-6 items-stretch">
            {/* Left: form + customizer */}
            <Card className="p-6 md:p-8 shadow-card rounded-2xl border-border/60 space-y-6 h-full flex flex-col">
              <div className="flex-1">
                <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-4">
                  1. Konten
                </h3>
                <QrForm payload={payload} onChange={setPayload} />
              </div>
              <Separator />
              <div className="flex-1">
                <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-4">
                  2. Kustomisasi
                </h3>
                <QrCustomizer options={options} onChange={setOptions} />
              </div>
            </Card>

            {/* Right: preview */}
            <div className="h-full">
              <QrPreview payload={payload} options={options} />
            </div>
          </section>

        </main>

        <footer className="border-t border-border/60 py-6 mt-12">
          <div className="container max-w-7xl text-center text-xs text-muted-foreground">
            © 2026 M. Dzaka Al Fikri. Built with React, Laravel, TypeScript, and Tailwind CSS.
          </div>
        </footer>
      </div>

    </>
  );
};

export default Index;
