import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { ExternalLink } from 'lucide-react';
import { DEPLOYED_WEBSITE_URL } from '../data/birthdayContent';

interface WebsiteQRCodeProps {
  /** Override URL only if needed; defaults to centralized DEPLOYED_WEBSITE_URL. */
  url?: string;
}

export function WebsiteQRCode({ url = DEPLOYED_WEBSITE_URL }: WebsiteQRCodeProps) {
  const [qrDataUrl, setQrDataUrl] = useState<string>('');

  useEffect(() => {
    let cancelled = false;

    QRCode.toDataURL(url, {
      width: 512,
      margin: 2,
      errorCorrectionLevel: 'H',
      color: {
        dark: '#18051a',
        light: '#ffffff',
      },
    })
      .then((dataUrl) => {
        if (!cancelled) setQrDataUrl(dataUrl);
      })
      .catch(() => {
        if (!cancelled) setQrDataUrl('');
      });

    return () => {
      cancelled = true;
    };
  }, [url]);

  return (
    <div className="mt-8 flex flex-col items-center">
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Open ${url} in a new tab`}
        className="group relative inline-flex flex-col items-center rounded-2xl border border-pink-300/25 bg-white/[0.045] p-4 shadow-[0_14px_42px_rgba(255,46,147,0.18)] backdrop-blur-md transition-all duration-300 hover:border-pink-400/55 hover:bg-white/[0.07] hover:shadow-[0_18px_52px_rgba(255,46,147,0.34)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-400 sm:p-5"
      >
        {/* Subtle ambient pink-purple corner glow */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -inset-1 -z-10 rounded-2xl opacity-55 blur-xl transition-opacity duration-300 group-hover:opacity-90"
          style={{
            background:
              'radial-gradient(circle, rgba(255,46,147,0.35) 0%, rgba(147,51,234,0.22) 60%, transparent 80%)',
          }}
        />

        {/* High-contrast white scannable QR container */}
        <div className="flex h-36 w-36 items-center justify-center overflow-hidden rounded-xl bg-white p-2 shadow-[0_6px_20px_rgba(0,0,0,0.32)] transition-transform duration-300 group-hover:scale-[1.03] sm:h-44 sm:w-44">
          {qrDataUrl ? (
            <img
              src={qrDataUrl}
              alt={`QR code linking to ${url}`}
              width={512}
              height={512}
              className="h-full w-full select-none object-contain"
            />
          ) : (
            <div className="h-full w-full animate-pulse rounded-lg bg-pink-100/70" />
          )}
        </div>

        {/* Minimal themed caption */}
        <div className="mt-3 flex items-center gap-1.5 font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-pink-100/85">
          <span>Scan or click to open</span>
          <ExternalLink className="h-3 w-3 text-pink-300 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </div>
      </a>
    </div>
  );
}
