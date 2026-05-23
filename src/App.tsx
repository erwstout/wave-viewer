import { useState } from "react";
import FileDrop from "./FileDrop";
import Waveform from "./Waveform";
import { decodeAudioFile } from "./lib/audio";
import { exportWaveformPng } from "./lib/export";

type LoadedAudio = {
  buffer: AudioBuffer;
  fileName: string;
};

export default function App() {
  const [audio, setAudio] = useState<LoadedAudio | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [bgColor, setBgColor] = useState("#000000");
  const [primaryColor, setPrimaryColor] = useState("#ffffff");
  const [exporting, setExporting] = useState(false);

  async function handleFile(file: File) {
    setError(null);
    setLoading(true);
    try {
      const buffer = await decodeAudioFile(file);
      setAudio({ buffer, fileName: file.name });
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Failed to decode file";
      setError(msg);
    } finally {
      setLoading(false);
    }
  }

  async function handleExport() {
    if (!audio) return;
    setExporting(true);
    try {
      await exportWaveformPng(
        audio.buffer,
        primaryColor,
        bgColor,
        audio.fileName
      );
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Failed to export PNG";
      setError(msg);
    } finally {
      setExporting(false);
    }
  }

  const fg = readableForeground(bgColor);

  return (
    <div
      className="min-h-screen"
      style={{ backgroundColor: bgColor, color: fg }}
    >
      <header
        className="border-b"
        style={{ borderColor: withAlpha(fg, 0.15) }}
      >
        <div className="mx-auto max-w-6xl px-6 py-6 flex items-baseline justify-between">
          <h1 className="text-2xl font-semibold tracking-tight font-mono">
            wave-viewer
          </h1>
          <p
            className="text-xs font-mono"
            style={{ color: withAlpha(fg, 0.5) }}
          >
            waveform tool
          </p>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-10">
        {!audio ? (
          <div className="mt-8">
            <FileDrop onFile={handleFile} disabled={loading} />
            {loading && (
              <p
                className="mt-6 text-center font-mono text-xs uppercase tracking-wider"
                style={{ color: withAlpha(fg, 0.6) }}
              >
                decoding…
              </p>
            )}
            {error && (
              <p className="mt-6 text-center font-mono text-xs text-red-400">
                {error}
              </p>
            )}
          </div>
        ) : (
          <div className="flex flex-col gap-6">
            <div className="flex items-baseline justify-between gap-4 flex-wrap">
              <div>
                <p className="font-mono text-sm">{audio.fileName}</p>
                <p
                  className="font-mono text-xs uppercase tracking-wider mt-1"
                  style={{ color: withAlpha(fg, 0.5) }}
                >
                  {formatDuration(audio.buffer.duration)} ·{" "}
                  {audio.buffer.numberOfChannels === 1 ? "mono" : "stereo"} ·{" "}
                  {Math.round(audio.buffer.sampleRate / 1000)}k
                </p>
              </div>
            </div>

            <Waveform
              buffer={audio.buffer}
              primaryColor={primaryColor}
              bgColor={bgColor}
            />

            <div
              className="flex flex-wrap items-center gap-3 pt-2 border-t"
              style={{ borderColor: withAlpha(fg, 0.15) }}
            >
              <ColorField
                label="bg"
                value={bgColor}
                onChange={setBgColor}
                fg={fg}
              />
              <ColorField
                label="primary"
                value={primaryColor}
                onChange={setPrimaryColor}
                fg={fg}
              />
              <div className="flex-1" />
              <button
                onClick={handleExport}
                disabled={exporting}
                className="px-3 py-1.5 text-xs font-mono uppercase tracking-wider border disabled:opacity-50"
                style={{
                  borderColor: fg,
                  backgroundColor: fg,
                  color: bgColor,
                }}
              >
                {exporting ? "saving…" : "save png"}
              </button>
              <button
                onClick={() => {
                  setAudio(null);
                  setError(null);
                }}
                className="px-3 py-1.5 text-xs font-mono uppercase tracking-wider border hover:opacity-80"
                style={{ borderColor: withAlpha(fg, 0.4), color: fg }}
              >
                new file
              </button>
            </div>

            {error && (
              <p className="font-mono text-xs text-red-400">{error}</p>
            )}
          </div>
        )}
      </main>

      <footer
        className="mx-auto max-w-6xl px-6 py-10 text-center text-xs font-mono"
        style={{ color: withAlpha(fg, 0.4) }}
      >
        <p>client-side only · png export at 3840×1080</p>
      </footer>
    </div>
  );
}

function ColorField({
  label,
  value,
  onChange,
  fg,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  fg: string;
}) {
  return (
    <label className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider cursor-pointer">
      <span style={{ color: withAlpha(fg, 0.6) }}>{label}</span>
      <span
        className="relative inline-block w-8 h-8 border"
        style={{ borderColor: withAlpha(fg, 0.4), backgroundColor: value }}
      >
        <input
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="absolute inset-0 opacity-0 cursor-pointer"
        />
      </span>
      <span style={{ color: withAlpha(fg, 0.6) }}>{value}</span>
    </label>
  );
}

function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

function readableForeground(bgHex: string): string {
  const { r, g, b } = hexToRgb(bgHex);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.5 ? "#000000" : "#ffffff";
}

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  let h = hex.replace("#", "");
  if (h.length === 3)
    h = h
      .split("")
      .map((c) => c + c)
      .join("");
  const n = parseInt(h, 16);
  return { r: (n >> 16) & 0xff, g: (n >> 8) & 0xff, b: n & 0xff };
}

function withAlpha(hex: string, alpha: number): string {
  const { r, g, b } = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}
