# QR Studio (React)

Generator QR code modern berbasis React + Vite + Tailwind.

## Fitur

- Generate QR untuk URL, teks, email, dan WiFi
- Kustomisasi warna, dot style, dan logo (auto remove background)
- Unduh PNG, SVG, atau PDF
- Toggle dark mode

## Menjalankan Project

```bash
npm install
npm run dev
```

## Build Production

```bash
npm run build
npm run preview
```

## Struktur Utama

- src/Pages/Index.tsx: halaman utama
- src/Components/qr: form, customizer, preview
- src/lib/qr.ts: util QR + render canvas
