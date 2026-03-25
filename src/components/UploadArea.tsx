import React, { useCallback, useState } from 'react';
import { Upload } from 'lucide-react';
import { cn } from '../lib/utils';

interface UploadAreaProps {
  onUpload: (files: File[]) => void;
  disabled?: boolean;
}

export function UploadArea({ onUpload, disabled }: UploadAreaProps) {
  const [isDragging, setIsDragging] = useState(false);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    if (!disabled) setIsDragging(true);
  }, [disabled]);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (disabled) return;
    
    const files = (Array.from(e.dataTransfer.files) as File[]).filter(f => 
      f.type === 'application/pdf' || 
      f.type.includes('text') || 
      f.name.endsWith('.docx') || 
      f.name.endsWith('.doc')
    );
    
    if (files.length > 0) {
      onUpload(files);
    }
  }, [disabled, onUpload]);

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onUpload(Array.from(e.target.files) as File[]);
      e.target.value = ''; // Reset
    }
  };

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={cn(
        "border-2 border-dashed rounded-xl p-10 text-center transition-all duration-200",
        disabled ? "opacity-50 cursor-not-allowed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50" : 
        isDragging ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20" : "border-slate-300 dark:border-slate-700 hover:border-blue-400 dark:hover:border-blue-500 hover:bg-slate-50 dark:hover:bg-slate-800/50 bg-white dark:bg-slate-900"
      )}
    >
      <div className="flex flex-col items-center justify-center space-y-4">
        <div className={cn("p-4 rounded-full", isDragging ? "bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-400" : "bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400")}>
          <Upload className="w-8 h-8" />
        </div>
        <div>
          <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-200">
            {disabled ? "Select a Job Profile first" : "Upload CVs to screen"}
          </h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Drag and drop multiple PDFs or click to browse
          </p>
        </div>
        <label className={cn(
          "px-6 py-2 rounded-lg font-medium transition-colors cursor-pointer",
          disabled ? "bg-slate-200 dark:bg-slate-800 text-slate-400 dark:text-slate-500" : "bg-blue-600 text-white hover:bg-blue-700 dark:hover:bg-blue-500"
        )}>
          Browse Files
          <input
            type="file"
            multiple
            accept=".pdf,.txt,.doc,.docx"
            className="hidden"
            onChange={handleFileInput}
            disabled={disabled}
          />
        </label>
      </div>
    </div>
  );
}
