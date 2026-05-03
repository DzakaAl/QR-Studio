import QRCode, { QRCodeErrorCorrectionLevel } from "qrcode";

export type QrContentType = "url" | "text" | "email" | "wifi";

export type QrDotStyle = "square" | "rounded" | "dots";

export interface QrOptions {
  fgColor: string;
  bgColor: string;
  size: number;
  errorLevel: QRCodeErrorCorrectionLevel;
  dotStyle: QrDotStyle;
  logoDataUrl?: string | null;
}

export interface QrPayload {
  type: QrContentType;
  // Raw fields (not yet encoded)
  data: Record<string, string>;
}

export const DEFAULT_OPTIONS: QrOptions = {
  fgColor: "#1e1b4b",
  bgColor: "#ffffff",
  size: 512,
  errorLevel: "M",
  dotStyle: "square",
  logoDataUrl: null,
};

export function encodePayload(payload: QrPayload): string {
  const d = payload.data;
  switch (payload.type) {
    case "url":
      return d.url || "";
    case "text":
      return d.text || "";
    case "email": {
      const subject = d.subject ? `?subject=${encodeURIComponent(d.subject)}` : "";
      const body = d.body
        ? `${subject ? "&" : "?"}body=${encodeURIComponent(d.body)}`
        : "";
      return `mailto:${d.email || ""}${subject}${body}`;
    }
    case "wifi": {
      const esc = (s: string) => s.replace(/([\\;,":])/g, "\\$1");
      const t = d.encryption || "WPA";
      const h = d.hidden === "true" ? "true" : "false";
      return `WIFI:T:${t};S:${esc(d.ssid || "")};P:${esc(d.password || "")};H:${h};;`;
    }
  }
}

export function getSnippet(payload: QrPayload): string {
  const encoded = encodePayload(payload);
  if (!encoded) return "(kosong)";
  return encoded.length > 60 ? encoded.slice(0, 60) + "…" : encoded;
}

export function getTypeLabel(type: QrContentType): string {
  return {
    url: "URL",
    text: "Teks",
    email: "Email",
    wifi: "WiFi",
  }[type];
}

/** Render QR onto a canvas, optionally with logo overlay. */
export async function renderQrToCanvas(
  canvas: HTMLCanvasElement,
  payload: QrPayload,
  options: QrOptions
): Promise<void> {
  const data = encodePayload(payload);
  if (!data) {
    const ctx = canvas.getContext("2d");
    if (ctx) {
      canvas.width = options.size;
      canvas.height = options.size;
      ctx.fillStyle = options.bgColor;
      ctx.fillRect(0, 0, options.size, options.size);
    }
    return;
  }

  await QRCode.toCanvas(canvas, data, {
    width: options.size,
    margin: 2,
    errorCorrectionLevel: options.errorLevel,
    color: { dark: options.fgColor, light: options.bgColor },
  });

  // Style override: rounded / dots — repaint modules.
  if (options.dotStyle !== "square") {
    await repaintModules(canvas, data, options);
  }

  if (options.logoDataUrl) {
    await drawLogo(canvas, options.logoDataUrl, options.bgColor);
  }
}

async function repaintModules(
  canvas: HTMLCanvasElement,
  data: string,
  options: QrOptions
) {
  const qr = QRCode.create(data, { errorCorrectionLevel: options.errorLevel });
  const modules = qr.modules;
  const count = modules.size;
  const size = options.size;
  const margin = 2;
  const cellSize = size / (count + margin * 2);
  const offset = margin * cellSize;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.fillStyle = options.bgColor;
  ctx.fillRect(0, 0, size, size);
  ctx.fillStyle = options.fgColor;

  for (let r = 0; r < count; r++) {
    for (let c = 0; c < count; c++) {
      if (!modules.get(r, c)) continue;
      const x = offset + c * cellSize;
      const y = offset + r * cellSize;
      if (options.dotStyle === "dots") {
        ctx.beginPath();
        ctx.arc(x + cellSize / 2, y + cellSize / 2, cellSize / 2.2, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // rounded
        const radius = cellSize / 3;
        roundRect(ctx, x, y, cellSize, cellSize, radius);
        ctx.fill();
      }
    }
  }
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

async function drawLogo(
  canvas: HTMLCanvasElement,
  dataUrl: string,
  bgColor: string
) {
  return new Promise<void>((resolve) => {
    const img = new Image();
    img.onload = () => {
      const ctx = canvas.getContext("2d");
      if (!ctx) return resolve();
      const size = canvas.width;
      const logoSize = size * 0.22;
      const pad = logoSize * 0.12;
      const x = (size - logoSize) / 2;
      const y = (size - logoSize) / 2;
      ctx.fillStyle = bgColor;
      roundRect(ctx, x - pad, y - pad, logoSize + pad * 2, logoSize + pad * 2, pad);
      ctx.fill();
      ctx.drawImage(img, x, y, logoSize, logoSize);
      resolve();
    };
    img.onerror = () => resolve();
    img.src = dataUrl;
  });
}

export async function generateSvgString(
  payload: QrPayload,
  options: QrOptions
): Promise<string> {
  const data = encodePayload(payload);
  if (!data) return "";
  return QRCode.toString(data, {
    type: "svg",
    width: options.size,
    margin: 2,
    errorCorrectionLevel: options.errorLevel,
    color: { dark: options.fgColor, light: options.bgColor },
  });
}

export function downloadDataUrl(dataUrl: string, filename: string) {
  const a = document.createElement("a");
  a.href = dataUrl;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  downloadDataUrl(url, filename);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function removeLogoBackground(
  dataUrl: string,
  threshold = 32
): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const width = img.width || 1;
      const height = img.height || 1;
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) return resolve(dataUrl);

      ctx.drawImage(img, 0, 0);
      const imageData = ctx.getImageData(0, 0, width, height);
      const data = imageData.data;

      const sample = (x: number, y: number) => {
        const idx = (y * width + x) * 4;
        return [data[idx], data[idx + 1], data[idx + 2]] as const;
      };

      const corners = [
        sample(0, 0),
        sample(width - 1, 0),
        sample(0, height - 1),
        sample(width - 1, height - 1),
      ];

      const bg = corners.reduce(
        (acc, c) => [acc[0] + c[0], acc[1] + c[1], acc[2] + c[2]] as const,
        [0, 0, 0] as const
      );
      const bgColor = [
        Math.round(bg[0] / corners.length),
        Math.round(bg[1] / corners.length),
        Math.round(bg[2] / corners.length),
      ];

      const thresholdSq = threshold * threshold;
      for (let i = 0; i < data.length; i += 4) {
        if (data[i + 3] === 0) continue;
        const dr = data[i] - bgColor[0];
        const dg = data[i + 1] - bgColor[1];
        const db = data[i + 2] - bgColor[2];
        const dist = dr * dr + dg * dg + db * db;
        if (dist <= thresholdSq) {
          data[i + 3] = 0;
        }
      }

      ctx.putImageData(imageData, 0, 0);
      resolve(canvas.toDataURL("image/png"));
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}
