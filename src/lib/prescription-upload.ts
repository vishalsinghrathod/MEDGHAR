import { PrescriptionAttachment } from "@/types/medicine";

export const MAX_PRESCRIPTION_FILES = 4;
const MAX_RAW_IMAGE_BYTES = 12 * 1024 * 1024;
const MAX_PDF_BYTES = 1.5 * 1024 * 1024;
const MAX_DIMENSION_PX = 1400;

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        resolve(reader.result);
      } else {
        reject(new Error("Could not read file."));
      }
    };
    reader.onerror = () => reject(new Error("Failed to read file."));
    reader.readAsDataURL(file);
  });
}

function compressImageDataUrl(rawDataUrl: string, originalName: string): Promise<{
  dataUrl: string;
  mimeType: string;
  fileName: string;
  sizeBytes: number;
}> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      let { width, height } = img;
      if (width > MAX_DIMENSION_PX || height > MAX_DIMENSION_PX) {
        if (width >= height) {
          height = Math.round((height * MAX_DIMENSION_PX) / width);
          width = MAX_DIMENSION_PX;
        } else {
          width = Math.round((width * MAX_DIMENSION_PX) / height);
          height = MAX_DIMENSION_PX;
        }
      }

      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, width);
      canvas.height = Math.max(1, height);
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        reject(new Error("Unable to prepare image preview."));
        return;
      }

      // White canvas fill prevents transparent PNGs from turning black on JPEG conversion
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

      let quality = 0.82;
      let outputUrl = canvas.toDataURL("image/jpeg", quality);
      while (outputUrl.length > 1_200_000 && quality > 0.45) {
        quality -= 0.12;
        outputUrl = canvas.toDataURL("image/jpeg", quality);
      }

      const base64Length = outputUrl.split(",")[1]?.length || 0;
      const estimatedBytes = Math.floor((base64Length * 3) / 4);
      const baseName = originalName.replace(/\.[^.]+$/, "") || "prescription";

      resolve({
        dataUrl: outputUrl,
        mimeType: "image/jpeg",
        fileName: `${baseName}.jpg`,
        sizeBytes: estimatedBytes,
      });
    };
    img.onerror = () =>
      reject(new Error(`"${originalName}" could not be processed. Please use JPG, PNG, WebP, or PDF.`));
    img.src = rawDataUrl;
  });
}

export async function processPrescriptionFiles(
  fileList: FileList | File[],
  existingCount: number
): Promise<{ attachments: PrescriptionAttachment[]; errors: string[] }> {
  const files = Array.from(fileList);
  const availableSlots = Math.max(0, MAX_PRESCRIPTION_FILES - existingCount);
  const errors: string[] = [];
  const attachments: PrescriptionAttachment[] = [];

  if (files.length > availableSlots) {
    errors.push(`You can attach up to ${MAX_PRESCRIPTION_FILES} prescription files per order.`);
  }

  for (const file of files.slice(0, availableSlots)) {
    const isPdf = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
    const isImage =
      file.type.startsWith("image/") && file.type !== "image/svg+xml" && !file.name.toLowerCase().endsWith(".svg");

    if (!isPdf && !isImage) {
      errors.push(`"${file.name}" is not supported. Upload JPG, PNG, WebP, or PDF.`);
      continue;
    }

    if (isPdf) {
      if (file.size > MAX_PDF_BYTES) {
        errors.push(`PDF "${file.name}" exceeds 1.5 MB. Please upload a smaller PDF or photo.`);
        continue;
      }
      try {
        const dataUrl = await readFileAsDataUrl(file);
        attachments.push({
          id: `rx-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          fileName: file.name,
          mimeType: "application/pdf",
          sizeBytes: file.size,
          dataUrl,
          uploadedAt: new Date().toISOString(),
        });
      } catch (err) {
        errors.push(err instanceof Error ? err.message : `Failed to read "${file.name}".`);
      }
      continue;
    }

    if (file.size > MAX_RAW_IMAGE_BYTES) {
      errors.push(`Image "${file.name}" is too large (max 12 MB).`);
      continue;
    }

    try {
      const rawUrl = await readFileAsDataUrl(file);
      const compressed = await compressImageDataUrl(rawUrl, file.name);
      attachments.push({
        id: `rx-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        fileName: compressed.fileName,
        mimeType: compressed.mimeType,
        sizeBytes: compressed.sizeBytes,
        dataUrl: compressed.dataUrl,
        uploadedAt: new Date().toISOString(),
      });
    } catch (err) {
      errors.push(err instanceof Error ? err.message : `Failed to process "${file.name}".`);
    }
  }

  return { attachments, errors };
}
