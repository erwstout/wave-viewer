export type Peak = { min: number; max: number };

export function computePeaks(buffer: AudioBuffer, binCount: number): Peak[] {
  const channelCount = buffer.numberOfChannels;
  const length = buffer.length;
  const channels: Float32Array[] = [];
  for (let c = 0; c < channelCount; c++) channels.push(buffer.getChannelData(c));

  const samplesPerBin = length / binCount;
  const peaks: Peak[] = new Array(binCount);

  for (let i = 0; i < binCount; i++) {
    const start = Math.floor(i * samplesPerBin);
    const end = Math.min(length, Math.floor((i + 1) * samplesPerBin));
    let min = 1.0;
    let max = -1.0;
    for (let j = start; j < end; j++) {
      let sum = 0;
      for (let c = 0; c < channelCount; c++) sum += channels[c][j];
      const v = sum / channelCount;
      if (v < min) min = v;
      if (v > max) max = v;
    }
    if (end <= start) {
      min = 0;
      max = 0;
    }
    peaks[i] = { min, max };
  }
  return peaks;
}

export type DrawOptions = {
  barWidth: number;
  barGap: number;
  minBarHeight: number;
};

export function drawWaveform(
  ctx: CanvasRenderingContext2D,
  peaks: Peak[],
  width: number,
  height: number,
  primaryColor: string,
  bgColor: string,
  options: DrawOptions
): void {
  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, width, height);

  const { barWidth, barGap, minBarHeight } = options;
  const step = barWidth + barGap;
  const midY = height / 2;
  const halfHeight = height / 2;

  ctx.fillStyle = primaryColor;

  for (let i = 0; i < peaks.length; i++) {
    const x = i * step;
    if (x + barWidth > width) break;
    const { min, max } = peaks[i];
    const amp = Math.max(Math.abs(min), Math.abs(max));
    const barHeight = Math.max(minBarHeight, amp * halfHeight * 2);
    const y = midY - barHeight / 2;
    ctx.fillRect(x, y, barWidth, barHeight);
  }
}

export function binsForWidth(width: number, barWidth: number, barGap: number): number {
  const step = barWidth + barGap;
  return Math.max(1, Math.floor(width / step));
}
