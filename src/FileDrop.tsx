import { useRef, useState } from "react";

type Props = {
  onFile: (file: File) => void;
  disabled?: boolean;
};

const ACCEPT = ".wav,.mp3,audio/wav,audio/mpeg,audio/x-wav";

export default function FileDrop({ onFile, disabled }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);

  function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    onFile(files[0]);
  }

  return (
    <div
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
      className={
        "w-full max-w-2xl mx-auto border border-dashed cursor-pointer select-none " +
        "px-10 py-20 flex flex-col items-center justify-center gap-3 transition-colors " +
        (over
          ? "border-white text-white"
          : "border-white/40 text-white/70 hover:border-white hover:text-white")
      }
    >
      <p className="font-mono text-sm uppercase tracking-wider">
        drop a .wav or .mp3 file
      </p>
      <p className="font-mono text-xs text-white/40">or click to browse</p>
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPT}
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />
    </div>
  );
}
