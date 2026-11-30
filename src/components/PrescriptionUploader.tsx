"use client";

import React, { useRef, useState } from "react";
import {
  Camera,
  FileText,
  Upload,
  Trash2,
  Eye,
  X,
  Loader2,
  AlertCircle,
  ShieldCheck,
} from "lucide-react";
import { PrescriptionAttachment } from "@/types/medicine";
import {
  formatFileSize,
  MAX_PRESCRIPTION_FILES,
  processPrescriptionFiles,
} from "@/lib/prescription-upload";

interface PrescriptionUploaderProps {
  prescriptions: PrescriptionAttachment[];
  onAddPrescriptions: (items: PrescriptionAttachment[]) => void;
  onRemovePrescription: (id: string) => void;
  compact?: boolean;
  recommended?: boolean;
}

export function PrescriptionUploader({
  prescriptions,
  onAddPrescriptions,
  onRemovePrescription,
  compact = false,
  recommended = false,
}: PrescriptionUploaderProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const [processing, setProcessing] = useState(false);
  const [uploadErrors, setUploadErrors] = useState<string[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [previewItem, setPreviewItem] = useState<PrescriptionAttachment | null>(null);

  const handleFiles = async (files: FileList | File[] | null) => {
    if (!files || files.length === 0) return;
    setUploadErrors([]);
    setProcessing(true);
    try {
      const { attachments, errors } = await processPrescriptionFiles(files, prescriptions.length);
      if (attachments.length > 0) {
        onAddPrescriptions(attachments);
      }
      if (errors.length > 0) {
        setUploadErrors(errors);
      }
    } finally {
      setProcessing(false);
    }
  };

  const slotsLeft = Math.max(0, MAX_PRESCRIPTION_FILES - prescriptions.length);

  return (
    <div className="space-y-3">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*,application/pdf"
        multiple
        onChange={(e) => {
          handleFiles(e.target.files);
          e.target.value = "";
        }}
        className="hidden"
      />
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={(e) => {
          handleFiles(e.target.files);
          e.target.value = "";
        }}
        className="hidden"
      />

      {/* Upload Dropzone */}
      {slotsLeft > 0 && (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            handleFiles(e.dataTransfer.files);
          }}
          className={`rounded-2xl border-2 border-dashed transition ${
            isDragging
              ? "border-emerald-600 bg-emerald-50/70"
              : recommended
              ? "border-amber-300 bg-amber-50/60"
              : "border-slate-300 bg-slate-50/70 hover:border-emerald-400 hover:bg-emerald-50/30"
          } ${compact ? "p-3.5" : "p-5"}`}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
            <div className="min-w-0">
              <p className="text-sm font-bold text-slate-800 flex items-center gap-2">
                <Upload className="h-4 w-4 text-emerald-600 shrink-0" />
                <span>
                  {prescriptions.length > 0
                    ? `Attach More Prescription Pages (${slotsLeft} remaining)`
                    : recommended
                    ? "Attach Doctor Prescription (Required for Schedule Drugs)"
                    : "Upload Doctor Prescription (Photo or PDF)"}
                </span>
              </p>
              <p className="text-xs text-slate-500 mt-1">
                JPG, PNG, WebP or PDF (up to {MAX_PRESCRIPTION_FILES} files). Reviewed by our registered Siliguri pharmacist before dispatch.
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                disabled={processing}
                onClick={() => cameraInputRef.current?.click()}
                className="sm:hidden inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-50 cursor-pointer shadow-2xs"
              >
                <Camera className="h-4 w-4 text-emerald-600" /> Camera
              </button>
              <button
                type="button"
                disabled={processing}
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-4 py-2.5 text-xs font-bold text-white disabled:opacity-50 transition cursor-pointer shadow-sm"
              >
                {processing ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" /> Processing...
                  </>
                ) : (
                  <>
                    <Upload className="h-3.5 w-3.5" /> Choose File / Photo
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {uploadErrors.length > 0 && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700 space-y-1">
          {uploadErrors.map((msg, idx) => (
            <p key={idx} className="flex items-start gap-1.5">
              <AlertCircle className="h-3.5 w-3.5 shrink-0 mt-0.5 text-rose-600" />
              <span>{msg}</span>
            </p>
          ))}
        </div>
      )}

      {/* Uploaded Prescription Previews */}
      {prescriptions.length > 0 && (
        <div className="space-y-2">
          {prescriptions.map((rx) => {
            const isPdf = rx.mimeType === "application/pdf";
            return (
              <div
                key={rx.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50/40 p-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  {isPdf ? (
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-amber-300 bg-amber-100 text-amber-800">
                      <FileText className="h-5 w-5" />
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setPreviewItem(rx)}
                      className="h-11 w-11 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-white cursor-pointer group relative"
                      title="Preview prescription"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={rx.dataUrl}
                        alt={rx.fileName}
                        className="h-full w-full object-cover"
                      />
                    </button>
                  )}

                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-slate-800">{rx.fileName}</p>
                    <p className="text-[11px] text-emerald-700 flex items-center gap-1 font-medium mt-0.5">
                      <ShieldCheck className="h-3 w-3 shrink-0 text-emerald-600" />
                      <span>
                        {isPdf ? "PDF Document" : "Rx Photo"} • {formatFileSize(rx.sizeBytes)}
                      </span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  {!isPdf && (
                    <button
                      type="button"
                      onClick={() => setPreviewItem(rx)}
                      className="rounded-lg p-1.5 text-slate-500 hover:bg-white hover:text-slate-800 cursor-pointer"
                      aria-label={`Preview ${rx.fileName}`}
                    >
                      <Eye className="h-4 w-4" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onRemovePrescription(rx.id)}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                    aria-label={`Remove ${rx.fileName}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Lightbox Image Preview */}
      {previewItem && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-900/80 p-4"
          onClick={() => setPreviewItem(null)}
          role="dialog"
          aria-modal="true"
          aria-label="Prescription image preview"
        >
          <div
            className="relative max-h-[90vh] max-w-2xl w-full rounded-2xl border border-slate-200 bg-white p-4 space-y-3 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2">
              <p className="truncate text-sm font-bold text-slate-800">{previewItem.fileName}</p>
              <button
                type="button"
                onClick={() => setPreviewItem(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
                aria-label="Close preview"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="max-h-[75vh] overflow-auto rounded-xl bg-slate-100 flex items-center justify-center p-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={previewItem.dataUrl}
                alt={previewItem.fileName}
                className="max-h-[72vh] w-auto object-contain rounded-lg"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
