import { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { FileText } from 'lucide-react';
import { AnimatedUploadIcon } from './ui21/AnimatedIcons';

interface ResumeUploadBoxProps {
  multiple?: boolean;
  files: File[];
  onFilesSelected: (files: File[]) => void;
  label?: string;
}

export function ResumeUploadBox({
  multiple = false,
  files,
  onFilesSelected,
  label = 'Drop your PDF or DOCX resume here',
}: ResumeUploadBoxProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [dragging, setDragging] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files ? Array.from(e.target.files) : [];
    onFilesSelected(selected);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    const dropped = Array.from(e.dataTransfer.files || []);
    if (dropped.length > 0) {
      onFilesSelected(multiple ? dropped : [dropped[0]]);
    }
  };

  return (
    <div>
      <motion.div
        whileHover={{ scale: 1.005 }}
        whileTap={{ scale: 0.995 }}
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') inputRef.current?.click();
        }}
        className={`cursor-pointer rounded-2xl border-2 border-dashed p-6 text-center transition-all duration-200 ${
          dragging
            ? 'border-cyan-400 bg-cyan-500/15 shadow-[0_0_30px_rgba(56,189,248,0.22)]'
            : 'border-white/15 bg-zinc-950/60 hover:border-cyan-400/50 hover:bg-zinc-900/80'
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          multiple={multiple}
          onChange={handleChange}
          className="hidden"
        />

        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-cyan-400/30 bg-cyan-500/15 text-cyan-300 shadow-[0_0_20px_rgba(56,189,248,0.2)]">
          <AnimatedUploadIcon className="h-6 w-6" />
        </div>
        <div className="text-sm font-semibold text-zinc-100">{label}</div>
        <div className="mt-1 text-xs text-zinc-400">
          {multiple
            ? 'Click or drag & drop multiple .pdf / .docx files (max 5 MB each)'
            : 'Click or drag & drop a .pdf or .docx file (max 5 MB)'}
        </div>
      </motion.div>

      {files.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {files.map((f) => (
            <span
              key={`${f.name}-${f.size}`}
              className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-400/30 bg-cyan-500/15 px-3 py-1 font-mono-tech text-xs font-medium text-cyan-200"
            >
              <FileText className="h-3.5 w-3.5" />
              {f.name} ({Math.max(1, Math.round(f.size / 1024))} KB)
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
