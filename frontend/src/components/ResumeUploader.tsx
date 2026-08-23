import React, { useState, useRef } from 'react';
import { UploadCloud, FileText, X, CheckCircle2, Loader2, AlertCircle, Sparkles } from 'lucide-react';
import { api } from '../services/api';
import { Resume } from '../types';

interface ResumeUploaderProps {
  onUploadSuccess: (resumes: Resume[]) => void;
  onTriggerBatchScreening: () => void;
  isEvaluating: boolean;
}

export const ResumeUploader: React.FC<ResumeUploaderProps> = ({
  onUploadSuccess,
  onTriggerBatchScreening,
  isEvaluating,
}) => {
  const [dragActive, setDragActive] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);
  const [uploadMessage, setUploadMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFiles(Array.from(e.dataTransfer.files));
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      handleFiles(Array.from(e.target.files));
    }
  };

  const handleFiles = (newFiles: File[]) => {
    const validFiles = newFiles.filter((file) => {
      const ext = file.name.split('.').pop()?.toLowerCase();
      return ['pdf', 'docx', 'doc', 'txt'].includes(ext || '');
    });

    if (validFiles.length < newFiles.length) {
      setErrorMessage('Some files were ignored. Supported formats: .pdf, .docx, and .txt');
    } else {
      setErrorMessage(null);
    }

    setSelectedFiles((prev) => [...prev, ...validFiles]);
  };

  const removeFile = (index: number) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleUpload = async () => {
    if (selectedFiles.length === 0) return;

    setUploading(true);
    setErrorMessage(null);
    setUploadMessage(null);

    try {
      const res = await api.uploadResumes(selectedFiles);
      setUploadMessage(`Indexed ${res.uploaded_count} candidate file(s) into database.`);
      setSelectedFiles([]);
      onUploadSuccess(res.resumes);
    } catch (err: any) {
      setErrorMessage(err?.response?.data?.detail || err.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="editorial-card rounded-xl p-6 mb-6">
      <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 mb-4">
        <div>
          <h2 className="font-serif text-lg font-bold text-white tracking-tight">
            Document Ingestion & Parser
          </h2>
          <p className="text-xs text-[#8c92a0]">
            Upload resumes for structured entity parsing and semantic matching
          </p>
        </div>
        <span className="text-[11px] font-mono text-[#6b7280]">
          PDF • DOCX • TXT
        </span>
      </div>

      {/* Dropzone */}
      <div
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`border-2 border-dashed rounded-xl p-7 text-center cursor-pointer transition-all duration-200 ${
          dragActive
            ? 'border-[#d97706] bg-[#d97706]/10'
            : 'border-[#232730] bg-[#090a0c]/60 hover:border-[#383d4c] hover:bg-[#0f1013]'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept=".pdf,.docx,.doc,.txt"
          onChange={handleChange}
          className="hidden"
        />

        <div className="w-11 h-11 mx-auto mb-2.5 rounded-lg bg-[#14161a] border border-[#232730] flex items-center justify-center text-[#d97706]">
          <UploadCloud className="w-5 h-5" />
        </div>

        <p className="text-xs font-semibold text-[#e2e5eb] mb-0.5">
          Drop candidate resumes here, or <span className="text-[#d97706] underline underline-offset-2">browse files</span>
        </p>
        <p className="text-[11px] text-[#6b7280]">
          PyMuPDF and layout extractors preserve document integrity automatically
        </p>
      </div>

      {/* Selected File Queue */}
      {selectedFiles.length > 0 && (
        <div className="mt-4 space-y-2">
          <div className="flex items-center justify-between text-xs font-mono text-[#8c92a0]">
            <span>Queued Files ({selectedFiles.length})</span>
            <button
              onClick={() => setSelectedFiles([])}
              className="text-[#6b7280] hover:text-[#e0e3eb] transition-colors"
            >
              Clear
            </button>
          </div>

          <div className="max-h-36 overflow-y-auto space-y-1.5 pr-1">
            {selectedFiles.map((file, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between p-2.5 rounded-lg editorial-inset text-xs text-[#c3c7d2]"
              >
                <div className="flex items-center gap-2 truncate">
                  <FileText className="w-4 h-4 text-[#8c92a0] flex-shrink-0" />
                  <span className="truncate font-medium">{file.name}</span>
                  <span className="font-mono text-[10px] text-[#6b7280]">
                    ({(file.size / 1024).toFixed(1)} KB)
                  </span>
                </div>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    removeFile(idx);
                  }}
                  className="p-1 text-[#6b7280] hover:text-[#f87171] transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Status Messages */}
      {errorMessage && (
        <div className="mt-3.5 p-3 rounded-lg bg-[#281318] border border-[#4a1d26] text-xs text-[#f87171] flex items-center gap-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {uploadMessage && (
        <div className="mt-3.5 p-3 rounded-lg bg-[#0f2316] border border-[#1a4027] text-xs text-[#4ade80] flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
          <span>{uploadMessage}</span>
        </div>
      )}

      {/* Actions */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#1e2128]">
        <div>
          {selectedFiles.length > 0 && (
            <button
              onClick={handleUpload}
              disabled={uploading}
              className="px-4 py-2 rounded-lg bg-[#181a20] hover:bg-[#232731] text-[#e0e3eb] border border-[#2b303d] text-xs font-semibold transition-colors disabled:opacity-50 flex items-center gap-2"
            >
              {uploading ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Extracting Text...</span>
                </>
              ) : (
                <span>Upload & Extract ({selectedFiles.length})</span>
              )}
            </button>
          )}
        </div>

        <button
          onClick={onTriggerBatchScreening}
          disabled={isEvaluating}
          className="px-5 py-2.5 rounded-lg bg-[#d97706] hover:bg-[#b45309] text-white text-xs font-bold transition-all duration-150 disabled:opacity-50 flex items-center gap-2 shadow-sm"
        >
          {isEvaluating ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Evaluating Rubrics...</span>
            </>
          ) : (
            <>
              <span>✦ Run Semantic Screening</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};
