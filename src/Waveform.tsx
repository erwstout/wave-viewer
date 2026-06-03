import { useEffect, useMemo, useRef, useState } from "react";
import { Box } from "@buschschwick/uac-ui";
import {
  binsForWidth,
  computePeaks,
  drawWaveform,
  type Peak,
} from "./lib/waveform";

type Props = {
  buffer: AudioBuffer;
  primaryColor: string;
  bgColor: string;
  height?: number;
  barWidth?: number;
  barGap?: number;
};

export default function Waveform({
  buffer,
  primaryColor,
  bgColor,
  height = 420,
  barWidth = 3,
  barGap = 2,
}: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.floor(entry.contentRect.width);
        if (w > 0) setWidth(w);
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const peaks = useMemo<Peak[] | null>(() => {
    if (width <= 0) return null;
    const bins = binsForWidth(width, barWidth, barGap);
    return computePeaks(buffer, bins);
  }, [buffer, width, barWidth, barGap]);

  useEffect(() => {
    if (!peaks || width <= 0) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawWaveform(ctx, peaks, width, height, primaryColor, bgColor, {
      barWidth,
      barGap,
      minBarHeight: 1,
    });
  }, [peaks, width, height, primaryColor, bgColor, barWidth, barGap]);

  return (
    <Box ref={containerRef} sx={{ width: "100%", backgroundColor: bgColor, height }}>
      <canvas ref={canvasRef} />
    </Box>
  );
}
