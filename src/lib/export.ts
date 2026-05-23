import {
  binsForWidth,
  computePeaks,
  drawWaveform,
} from "./waveform";

const EXPORT_WIDTH = 3840;
const EXPORT_HEIGHT = 1080;
const EXPORT_BAR_WIDTH = 4;
const EXPORT_BAR_GAP = 2;

export async function exportWaveformPng(
  buffer: AudioBuffer,
  primaryColor: string,
  bgColor: string,
  fileName: string
): Promise<void> {
  const canvas = document.createElement("canvas");
  canvas.width = EXPORT_WIDTH;
  canvas.height = EXPORT_HEIGHT;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Could not get 2D context for export");

  const binCount = binsForWidth(EXPORT_WIDTH, EXPORT_BAR_WIDTH, EXPORT_BAR_GAP);
  const peaks = computePeaks(buffer, binCount);

  drawWaveform(ctx, peaks, EXPORT_WIDTH, EXPORT_HEIGHT, primaryColor, bgColor, {
    barWidth: EXPORT_BAR_WIDTH,
    barGap: EXPORT_BAR_GAP,
    minBarHeight: 2,
  });

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/png")
  );
  if (!blob) throw new Error("Failed to encode PNG");

  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = baseName(fileName) + "-waveform.png";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function baseName(fileName: string): string {
  const dot = fileName.lastIndexOf(".");
  return dot > 0 ? fileName.slice(0, dot) : fileName;
}
