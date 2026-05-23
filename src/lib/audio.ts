let cachedContext: AudioContext | null = null;

function getContext(): AudioContext {
  if (!cachedContext) {
    const Ctor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    cachedContext = new Ctor();
  }
  return cachedContext;
}

export async function decodeAudioFile(file: File): Promise<AudioBuffer> {
  const arrayBuffer = await file.arrayBuffer();
  const ctx = getContext();
  return await ctx.decodeAudioData(arrayBuffer.slice(0));
}
