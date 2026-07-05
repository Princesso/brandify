import { DropZone } from "../shared/DropZone";
import { Skeleton } from "../shared/Skeleton";
import type { UploadedImage } from "../../utils/types";

interface ImageUploadProps {
  images: UploadedImage[];
  uploading: boolean;
  uploadError: string | null;
  maxImages: number;
  onFiles: (files: File[]) => void;
  onRemove: (publicId: string) => void;
}

export function ImageUpload({ images, uploading, uploadError, maxImages, onFiles, onRemove }: ImageUploadProps) {
  const atLimit = images.length >= maxImages;

  return (
    <section className="animate-fade-in">
      <h2 className="mb-1 text-sm font-semibold text-[#f4f2ef]">Step 2 — Upload Images</h2>
      <p className="mb-3 text-xs text-[#8a8781]">
        Up to {maxImages} JPG, PNG, or WEBP images. Each is uploaded to Cloudinary via the backend.
      </p>

      <DropZone accept="image/jpeg,image/png,image/webp" multiple disabled={uploading || atLimit} onFiles={onFiles}>
        <div className="space-y-1 text-[#a8a5a0]">
          <p className="text-sm font-medium text-[#e8e6e3]">
            {atLimit ? `Limit reached (${maxImages}/${maxImages})` : "Drag & drop images here"}
          </p>
          <p className="text-xs">or click to browse — {images.length}/{maxImages} uploaded</p>
        </div>
      </DropZone>

      {uploadError && (
        <p className="mt-2 rounded-md border border-red-900/50 bg-red-950/30 px-3 py-2 text-xs text-red-300">
          {uploadError}
        </p>
      )}

      {(images.length > 0 || uploading) && (
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
          {images.map((img) => (
            <div key={img.publicId} className="group relative overflow-hidden rounded-lg border border-border bg-surface">
              <img src={img.url} alt={img.publicId} className="aspect-square w-full object-cover" />
              <button
                type="button"
                onClick={() => onRemove(img.publicId)}
                className="absolute right-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-black/70 text-xs text-white opacity-0 transition-opacity group-hover:opacity-100"
                aria-label={`Remove ${img.publicId}`}
              >
                ×
              </button>
              <p className="truncate border-t border-border bg-bg/80 px-1.5 py-1 font-mono text-[10px] text-[#8a8781]">
                {img.publicId}
              </p>
            </div>
          ))}
          {uploading && <Skeleton className="aspect-square rounded-lg" />}
        </div>
      )}
    </section>
  );
}
