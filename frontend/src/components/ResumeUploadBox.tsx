import { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { FileText, Upload } from 'lucide-react';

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
  label = 'DROP PDF OR DOCX RESUME HERE',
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
        whileTap={{ scale: 0.99 }}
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
        className={`cursor-pointer border-2 border-dashed border-[#111111] p-6 text-center transition-colors ${
          dragging ? 'bg-[#D4FF38]/50' : 'bg-[#F6F3EC] hover:bg-[#D4FF38]/25'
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

        <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center border-2 border-[#111111] bg-[#D4FF38] text-[#111111] shadow-[3px_3px_0px_#111111]">
          <Upload className="h-5 w-5" />
        </div>
        <div className="font-mono-tech text-xs font-bold uppercase tracking-wide text-[#111111]">
          {label}
        </div>
        <div className="mt-1 text-xs text-neutral-600">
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
              className="inline-flex items-center gap-1.5 border-2 border-[#111111] bg-[#D4FF38] px-2.5 py-1 font-mono-tech text-xs font-bold text-[#111111]"
            >
              <FileText className="h-3.5 w-3.5" />
              {f.name} ({Math.max(1, Math.round(f.size / 1024))}KB)
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
