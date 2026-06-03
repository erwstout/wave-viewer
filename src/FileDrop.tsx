import { useRef, useState } from "react";
import { Box, SectionLabel, Typography } from "@buschschwick/uac-ui";

type Props = {
  onFile: (file: File) => void;
  disabled?: boolean;
};

const ACCEPT = ".wav,.mp3,audio/wav,audio/mpeg,audio/x-wav";

/**
 * Dashed drop zone for an audio file. Borders/text use the theme's foreground
 * alpha ramp so it recolors with the rest of the app.
 */
export default function FileDrop({ onFile, disabled }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);

  function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    onFile(files[0]);
  }

  return (
    <Box
      onDragOver={(e) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        if (disabled) return;
        handleFiles(e.dataTransfer.files);
      }}
      onClick={() => !disabled && inputRef.current?.click()}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (disabled) return;
        if (e.key === "Enter" || e.key === " ") inputRef.current?.click();
      }}
      sx={{
        width: "100%",
        maxWidth: 672,
        mx: "auto",
        px: 5,
        py: 10,
        border: "1px dashed",
        borderColor: over ? "text.primary" : "divider",
        color: over ? "text.primary" : "text.secondary",
        cursor: disabled ? "not-allowed" : "pointer",
        userSelect: "none",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 1.5,
        transition: "color .15s, border-color .15s",
        "&:hover": disabled
          ? undefined
          : { borderColor: "text.primary", color: "text.primary" },
      }}
    >
      <SectionLabel>drop a .wav or .mp3 file</SectionLabel>
      <Typography variant="caption">or click to browse</Typography>
      <Box
        component="input"
        ref={inputRef}
        type="file"
        accept={ACCEPT}
        sx={{ display: "none" }}
        onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleFiles(e.target.files)}
      />
    </Box>
  );
}
