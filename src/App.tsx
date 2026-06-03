import { useState } from "react";
import {
  UacThemeProvider,
  useUacColors,
  ColorField,
  Box,
  Stack,
  Button,
  Typography,
  SectionLabel,
  CircularProgress,
} from "@buschschwick/uac-ui";
import FileDrop from "./FileDrop";
import Waveform from "./Waveform";
import { decodeAudioFile } from "./lib/audio";
import { exportWaveformPng } from "./lib/export";

type LoadedAudio = {
  buffer: AudioBuffer;
  fileName: string;
};

/**
 * Owns the user-chosen colors and hands them to `UacThemeProvider`, which
 * recolors the whole UI live (background + primary, with a readable foreground
 * derived automatically). Everything below reads those colors via
 * `useUacColors`.
 */
export default function App() {
  const [bgColor, setBgColor] = useState("#000000");
  const [primaryColor, setPrimaryColor] = useState("#ffffff");

  return (
    <UacThemeProvider
      backgroundColor={bgColor}
      primaryColor={primaryColor}
      onColorsChange={({ backgroundColor, primaryColor }) => {
        setBgColor(backgroundColor);
        setPrimaryColor(primaryColor);
      }}
    >
      <Studio />
    </UacThemeProvider>
  );
}

const SHELL_SX = { width: "100%", maxWidth: 1152, mx: "auto", px: 3 } as const;

function Studio() {
  const { backgroundColor, primaryColor, foreground, setBackgroundColor, setPrimaryColor } =
    useUacColors();
  const [audio, setAudio] = useState<LoadedAudio | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);

  async function handleFile(file: File) {
    setError(null);
    setLoading(true);
    try {
      const buffer = await decodeAudioFile(file);
      setAudio({ buffer, fileName: file.name });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to decode file");
    } finally {
      setLoading(false);
    }
  }

  async function handleExport() {
    if (!audio) return;
    setExporting(true);
    try {
      await exportWaveformPng(audio.buffer, primaryColor, backgroundColor, audio.fileName);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to export PNG");
    } finally {
      setExporting(false);
    }
  }

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "background.default", color: "text.primary" }}>
      <Box component="header" sx={{ borderBottom: 1, borderColor: "divider" }}>
        <Box
          sx={{ ...SHELL_SX, py: 3, display: "flex", alignItems: "baseline", justifyContent: "space-between" }}
        >
          <Typography variant="h1">wave-viewer</Typography>
          <SectionLabel>waveform tool</SectionLabel>
        </Box>
      </Box>

      <Box component="main" sx={{ ...SHELL_SX, py: 5 }}>
        {!audio ? (
          <Stack spacing={4} sx={{ mt: 4 }}>
            <FileDrop onFile={handleFile} disabled={loading} />
            {loading && (
              <Stack direction="row" spacing={1.5} justifyContent="center" alignItems="center">
                <CircularProgress size={14} />
                <SectionLabel>decoding…</SectionLabel>
              </Stack>
            )}
            {error && (
              <Typography variant="caption" color="error" align="center">
                {error}
              </Typography>
            )}
          </Stack>
        ) : (
          <Stack spacing={3}>
            <Box>
              <Typography variant="body2">{audio.fileName}</Typography>
              <SectionLabel sx={{ mt: 0.5 }}>
                {formatDuration(audio.buffer.duration)} ·{" "}
                {audio.buffer.numberOfChannels === 1 ? "mono" : "stereo"} ·{" "}
                {Math.round(audio.buffer.sampleRate / 1000)}k
              </SectionLabel>
            </Box>

            <Waveform buffer={audio.buffer} primaryColor={primaryColor} bgColor={backgroundColor} />

            <Stack
              direction="row"
              spacing={3}
              alignItems="center"
              flexWrap="wrap"
              useFlexGap
              sx={{ pt: 1, borderTop: 1, borderColor: "divider" }}
            >
              <ColorField label="bg" value={backgroundColor} onChange={setBackgroundColor} />
              <ColorField label="primary" value={primaryColor} onChange={setPrimaryColor} />
              <Box sx={{ flex: 1 }} />
              <Button variant="contained" onClick={handleExport} disabled={exporting}>
                {exporting ? "saving…" : "save png"}
              </Button>
              <Button
                variant="outlined"
                onClick={() => {
                  setAudio(null);
                  setError(null);
                }}
              >
                new file
              </Button>
            </Stack>

            {error && (
              <Typography variant="caption" color="error">
                {error}
              </Typography>
            )}
          </Stack>
        )}
      </Box>

      <Box
        component="footer"
        sx={{ ...SHELL_SX, py: 5, textAlign: "center", color: foreground, opacity: 0.4 }}
      >
        <Typography variant="caption">client-side only · png export at 3840×1080</Typography>
      </Box>
    </Box>
  );
}

function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}
