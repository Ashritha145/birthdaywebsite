import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import QRCode from 'qrcode';
import { AlertTriangle, Check, Copy, Download, Link2, QrCode, X } from 'lucide-react';

interface QRGeneratorProps {
  isOpen: boolean;
  onClose: () => void;
  defaultUrl: string;
  friendName: string;
  birthdayTitle: string;
}

function validatePublicUrl(raw: string): { valid: boolean; reason?: string; normalized?: string } {
  const trimmed = raw.trim();
  if (!trimmed) {
    return {
      valid: false,
      reason: 'Enter your deployed public website URL (e.g. https://your-birthday.vercel.app).',
    };
  }
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return {
      valid: false,
      reason: 'Please enter a full URL starting with https://',
    };
  }
  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    return { valid: false, reason: 'URL must start with https:// or http://' };
  }
  const host = parsed.hostname.toLowerCase();
  if (
    host === 'localhost' ||
    host === '127.0.0.1' ||
    host === '0.0.0.0' ||
    host.endsWith('.local') ||
    /^192\.168\./.test(host) ||
    /^10\./.test(host) ||
    /^172\.(1[6-9]|2\d|3[0-1])\./.test(host)
  ) {
    return {
      valid: false,
      reason:
        'Localhost or private network URLs will not open from another phone. Deploy to Vercel first and paste your public https:// link.',
    };
  }
  return { valid: true, normalized: parsed.toString() };
}

export function QRGenerator({
  isOpen,
  onClose,
  defaultUrl,
  friendName,
  birthdayTitle,
}: QRGeneratorProps) {
  const [urlInput, setUrlInput] = useState(defaultUrl);
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const validation = useMemo(() => validatePublicUrl(urlInput), [urlInput]);

  useEffect(() => {
    if (!isOpen) return;
    if (!validation.valid || !validation.normalized) {
      setQrDataUrl(null);
      return;
    }

    let cancelled = false;
    QRCode.toDataURL(validation.normalized, {
      width: 680,
      margin: 3,
      errorCorrectionLevel: 'H',
      color: {
        dark: '#1c061d',
        light: '#ffffff',
      },
    })
      .then((dataUrl) => {
        if (!cancelled) setQrDataUrl(dataUrl);
      })
      .catch(() => {
        if (!cancelled) setQrDataUrl(null);
      });

    return () => {
      cancelled = true;
    };
  }, [isOpen, validation]);

  // Render styled birthday-framed QR card onto offscreen canvas for download & preview
  const drawStyledCard = useCallback(
    async (targetCanvas: HTMLCanvasElement, targetUrl: string) => {
      const W = 1080;
      const H = 1360;
      targetCanvas.width = W;
      targetCanvas.height = H;
      const ctx = targetCanvas.getContext('2d');
      if (!ctx) return;

      // Deep obsidian velvet gradient background
      const bg = ctx.createLinearGradient(0, 0, W, H);
      bg.addColorStop(0, '#130417');
      bg.addColorStop(0.5, '#07020b');
      bg.addColorStop(1, '#1a0620');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // Soft magenta & purple ambient glows
      const glowTop = ctx.createRadialGradient(W * 0.5, H * 0.22, 10, W * 0.5, H * 0.22, 460);
      glowTop.addColorStop(0, 'rgba(255, 46, 147, 0.36)');
      glowTop.addColorStop(1, 'rgba(255, 46, 147, 0)');
      ctx.fillStyle = glowTop;
      ctx.fillRect(0, 0, W, H);

      const glowBottom = ctx.createRadialGradient(W * 0.5, H * 0.85, 10, W * 0.5, H * 0.85, 420);
      glowBottom.addColorStop(0, 'rgba(147, 51, 234, 0.32)');
      glowBottom.addColorStop(1, 'rgba(147, 51, 234, 0)');
      ctx.fillStyle = glowBottom;
      ctx.fillRect(0, 0, W, H);

      // Twinkling subtle stars
      for (let i = 0; i < 64; i++) {
        const sx = Math.abs(Math.sin(i * 19.31)) * W;
        const sy = Math.abs(Math.cos(i * 41.73)) * H;
        const sr = 1 + (i % 3) * 1.1;
        ctx.beginPath();
        ctx.arc(sx, sy, sr, 0, Math.PI * 2);
        ctx.fillStyle = i % 3 === 0 ? 'rgba(255, 168, 214, 0.65)' : 'rgba(255, 255, 255, 0.45)';
        ctx.fill();
      }

      // Elegant outer frame border
      ctx.strokeStyle = 'rgba(255, 158, 206, 0.45)';
      ctx.lineWidth = 3;
      ctx.strokeRect(52, 52, W - 104, H - 104);

      ctx.strokeStyle = 'rgba(183, 122, 255, 0.28)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(72, 72, W - 144, H - 144);

      // Top heading
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ffb8dc';
      ctx.font = '600 24px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('SCAN TO OPEN YOUR SURPRISE', W / 2, 168);

      ctx.fillStyle = '#fff3f9';
      ctx.font = '600 66px "Playfair Display", Georgia, serif';
      ctx.fillText(birthdayTitle.toUpperCase(), W / 2, 258);

      ctx.fillStyle = '#ff77bc';
      ctx.font = 'italic 46px "Playfair Display", Georgia, serif';
      ctx.fillText(friendName, W / 2, 326);

      // Crisp white scannable QR container with generous quiet zone
      const boxSize = 620;
      const boxX = (W - boxSize) / 2;
      const boxY = 390;

      ctx.save();
      ctx.shadowColor = 'rgba(255, 46, 147, 0.42)';
      ctx.shadowBlur = 46;
      ctx.fillStyle = '#ffffff';
      const r = 34;
      ctx.beginPath();
      ctx.moveTo(boxX + r, boxY);
      ctx.arcTo(boxX + boxSize, boxY, boxX + boxSize, boxY + boxSize, r);
      ctx.arcTo(boxX + boxSize, boxY + boxSize, boxX, boxY + boxSize, r);
      ctx.arcTo(boxX, boxY + boxSize, boxX, boxY, r);
      ctx.arcTo(boxX, boxY, boxX + boxSize, boxY, r);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Draw crisp high-error-correction QR code inside white card
      const qrCanvas = document.createElement('canvas');
      await QRCode.toCanvas(qrCanvas, targetUrl, {
        width: 536,
        margin: 2,
        errorCorrectionLevel: 'H',
        color: {
          dark: '#160518',
          light: '#ffffff',
        },
      });
      ctx.drawImage(qrCanvas, boxX + (boxSize - 536) / 2, boxY + (boxSize - 536) / 2);

      // Footer note
      ctx.fillStyle = 'rgba(255, 224, 240, 0.85)';
      ctx.font = 'italic 30px "Cormorant Garamond", Georgia, serif';
      ctx.fillText('Open your camera and point it at the code', W / 2, 1110);

      // Heart accent
      ctx.fillStyle = '#ff4ea2';
      ctx.font = '34px sans-serif';
      ctx.fillText('♥', W / 2, 1178);

      // Clean public URL footer (truncated safely if very long)
      const displayUrl =
        targetUrl.length > 52 ? `${targetUrl.slice(0, 49)}...` : targetUrl;
      ctx.fillStyle = 'rgba(215, 180, 255, 0.72)';
      ctx.font = '500 21px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(displayUrl, W / 2, 1236);
    },
    [birthdayTitle, friendName]
  );

  // Keep live preview canvas in sync
  useEffect(() => {
    if (!isOpen || !validation.valid || !validation.normalized) return;
    if (!previewCanvasRef.current) return;
    void drawStyledCard(previewCanvasRef.current, validation.normalized);
  }, [isOpen, validation, drawStyledCard]);

  const handleDownloadCard = async () => {
    if (!validation.valid || !validation.normalized) return;
    setDownloading(true);
    try {
      const offscreen = document.createElement('canvas');
      await drawStyledCard(offscreen, validation.normalized);
      const link = document.createElement('a');
      link.download = `birthday-qr-${friendName.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'surprise'}.png`;
      link.href = offscreen.toDataURL('image/png');
      link.click();
    } finally {
      setDownloading(false);
    }
  };

  const handleDownloadPlain = () => {
    if (!qrDataUrl) return;
    const link = document.createElement('a');
    link.download = 'birthday-qr-plain.png';
    link.href = qrDataUrl;
    link.click();
  };

  const handleCopy = async () => {
    if (!validation.normalized) return;
    try {
      await navigator.clipboard.writeText(validation.normalized);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard may be unavailable in non-HTTPS contexts
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="qr-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-label="Birthday QR code generator"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-2xl border border-pink-300/25 bg-[#100614]/95 p-6 text-pink-50 shadow-[0_28px_80px_rgba(0,0,0,0.85)] sm:p-7"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close QR code studio"
              className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/5 text-pink-100/75 transition hover:border-pink-400/50 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-pink-500/15 ring-1 ring-pink-400/35">
                <QrCode className="h-5 w-5 text-pink-300" />
              </div>
              <div>
                <h3 className="font-display text-xl font-semibold text-white">
                  Birthday QR Studio
                </h3>
                <p className="font-sans text-xs text-pink-200/70">
                  Generate a scannable keepsake card for your deployed URL
                </p>
              </div>
            </div>

            {/* Public URL input */}
            <div className="mt-5">
              <label
                htmlFor="public-url-input"
                className="mb-1.5 flex items-center gap-1.5 font-sans text-xs font-medium text-pink-200/90"
              >
                <Link2 className="h-3.5 w-3.5 text-pink-400" />
                <span>Deployed Public Website URL</span>
              </label>
              <div className="flex gap-2">
                <input
                  id="public-url-input"
                  type="url"
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  placeholder="https://your-birthday-site.vercel.app"
                  className="w-full rounded-xl border border-pink-300/25 bg-black/45 px-3.5 py-2.5 font-sans text-sm text-white placeholder:text-white/30 focus:border-pink-400 focus:outline-none focus:ring-2 focus:ring-pink-500/25"
                />
                {validation.valid && (
                  <button
                    type="button"
                    onClick={handleCopy}
                    title="Copy URL"
                    className="inline-flex shrink-0 items-center justify-center rounded-xl border border-pink-300/25 bg-white/5 px-3 text-pink-100 transition hover:bg-pink-500/15"
                  >
                    {copied ? <Check className="h-4 w-4 text-emerald-300" /> : <Copy className="h-4 w-4" />}
                  </button>
                )}
              </div>

              {!validation.valid && (
                <div className="mt-3 flex items-start gap-2.5 rounded-xl border border-amber-400/30 bg-amber-500/10 p-3 text-xs leading-relaxed text-amber-100">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                  <div>
                    <p className="font-medium text-amber-200">{validation.reason}</p>
                    <ol className="mt-2 list-decimal space-y-1 pl-4 text-amber-100/85">
                      <li>Deploy this project to Vercel (push to GitHub &rarr; Import in Vercel).</li>
                      <li>Copy your live <code className="text-amber-200">https://...vercel.app</code> URL.</li>
                      <li>Paste it above (and optionally save it in <code className="text-amber-200">src/data/birthdayContent.ts</code>).</li>
                    </ol>
                  </div>
                </div>
              )}
            </div>

            {/* Live Birthday QR Card Preview */}
            {validation.valid && (
              <div className="mt-5 flex flex-col items-center">
                <div className="overflow-hidden rounded-xl border border-pink-300/25 shadow-[0_14px_40px_rgba(255,46,147,0.22)]">
                  <canvas
                    ref={previewCanvasRef}
                    className="block h-auto w-56 sm:w-64"
                    aria-label="Preview of birthday QR code card"
                  />
                </div>

                <div className="mt-5 flex w-full flex-col gap-2.5 sm:flex-row">
                  <button
                    type="button"
                    onClick={handleDownloadCard}
                    disabled={downloading}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-pink-500 via-fuchsia-500 to-purple-500 px-4 py-2.5 font-sans text-xs font-semibold uppercase tracking-[0.14em] text-white shadow-[0_0_24px_rgba(255,46,147,0.38)] transition hover:brightness-110 disabled:opacity-60"
                  >
                    <Download className="h-4 w-4" />
                    <span>{downloading ? 'Preparing...' : 'Download QR Card'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleDownloadPlain}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-pink-300/25 bg-white/5 px-4 py-2.5 font-sans text-xs font-medium uppercase tracking-[0.12em] text-pink-100 transition hover:bg-pink-500/15"
                  >
                    <span>Plain PNG</span>
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
