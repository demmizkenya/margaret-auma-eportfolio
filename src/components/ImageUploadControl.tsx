import React, { useRef, useState } from 'react';
import { Upload, RefreshCw, Trash2, Link as LinkIcon, CheckCircle2, AlertCircle, Camera, CloudCheck, Loader2 } from 'lucide-react';
import { uploadImageToFirebaseStorage } from '../lib/firebase';

interface ImageUploadControlProps {
  label: string;
  description?: string;
  currentImageUrl?: string;
  onImageChange: (newUrl: string) => void;
  aspectRatio?: 'square' | 'portrait' | 'landscape' | 'wide' | 'auto';
  idPrefix?: string;
  storageFolder?: string;
}

/**
 * Optimizes an image File/Blob before upload to ensure crisp mobile & desktop rendering
 * while keeping file sizes lightweight for fast downloads.
 */
async function optimizeImageForUpload(file: File): Promise<Blob> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('Selected file is not an image.'));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file.'));
      img.onload = () => {
        const MAX_WIDTH = 1800;
        const MAX_HEIGHT = 1800;
        let width = img.width;
        let height = img.height;

        if (width > MAX_WIDTH || height > MAX_HEIGHT) {
          if (width > height) {
            height = Math.round((height * MAX_WIDTH) / width);
            width = MAX_WIDTH;
          } else {
            width = Math.round((width * MAX_HEIGHT) / height);
            height = MAX_HEIGHT;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(file);
          return;
        }

        ctx.drawImage(img, 0, 0, width, height);
        const mimeType = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
        const quality = 0.90;
        canvas.toBlob(
          (blob) => {
            if (blob) {
              resolve(blob);
            } else {
              resolve(file);
            }
          },
          mimeType,
          quality
        );
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

export const ImageUploadControl: React.FC<ImageUploadControlProps> = ({
  label,
  description,
  currentImageUrl,
  onImageChange,
  aspectRatio = 'auto',
  idPrefix = 'upload',
  storageFolder = 'portfolio'
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgressText, setUploadProgressText] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [urlInputValue, setUrlInputValue] = useState('');
  const [previewUrl, setPreviewUrl] = useState<string | undefined>(currentImageUrl);

  // Sync preview when currentImageUrl prop updates
  React.useEffect(() => {
    setPreviewUrl(currentImageUrl);
  }, [currentImageUrl]);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setIsUploading(true);
      setErrorMessage(null);
      setUploadProgressText('Optimizing image for web & mobile...');

      // 1. Optimize image
      const optimizedBlob = await optimizeImageForUpload(file);

      // 2. Upload directly to Firebase Cloud Storage
      setUploadProgressText('Uploading to Firebase Cloud Storage...');
      const permanentStorageUrl = await uploadImageToFirebaseStorage(
        optimizedBlob,
        storageFolder,
        file.name
      );

      // 3. Set permanent storage URL in preview and pass to CMS state
      setPreviewUrl(permanentStorageUrl);
      onImageChange(permanentStorageUrl);
      setUploadProgressText('Uploaded to Firebase Storage!');
    } catch (err: any) {
      console.error('Image upload failed:', err);
      setErrorMessage(err.message || 'Could not upload photo to Firebase Storage. Please try again.');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleTriggerUpload = () => {
    fileInputRef.current?.click();
  };

  const handleRemove = () => {
    setPreviewUrl('');
    setUrlInputValue('');
    onImageChange('');
  };

  const handleApplyUrl = () => {
    if (urlInputValue.trim()) {
      setPreviewUrl(urlInputValue.trim());
      onImageChange(urlInputValue.trim());
      setShowUrlInput(false);
    }
  };

  const hasImage = Boolean(previewUrl && previewUrl.trim() !== '');

  const aspectClass =
    aspectRatio === 'square'
      ? 'aspect-square'
      : aspectRatio === 'portrait'
      ? 'aspect-[4/5]'
      : aspectRatio === 'landscape'
      ? 'aspect-[16/10]'
      : aspectRatio === 'wide'
      ? 'aspect-[21/9]'
      : 'aspect-[4/3]';

  return (
    <div className="bg-white border border-[#F0C9D9] rounded-2xl p-4 sm:p-5 shadow-2xs space-y-3.5 text-left">
      {/* Label and Info */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
        <div>
          <label className="block text-xs font-bold text-[#2D1522] uppercase tracking-wider">
            {label}
          </label>
          {description && (
            <p className="text-[11px] text-[#7E6070] leading-snug mt-0.5">{description}</p>
          )}
        </div>

        <button
          type="button"
          onClick={() => setShowUrlInput(!showUrlInput)}
          className="text-[11px] font-semibold text-[#861B4D] hover:underline flex items-center gap-1 self-start sm:self-auto"
        >
          <LinkIcon className="w-3 h-3" />
          <span>{showUrlInput ? 'Hide URL field' : 'Paste direct URL'}</span>
        </button>
      </div>

      {/* Optional Direct URL Input */}
      {showUrlInput && (
        <div className="flex items-center gap-2 pt-1">
          <input
            type="url"
            placeholder="https://example.com/image.jpg"
            value={urlInputValue}
            onChange={(e) => setUrlInputValue(e.target.value)}
            className="flex-1 px-3 py-2 text-xs rounded-xl border border-[#F0C9D9] bg-[#FCF9F6] text-[#2D1522] outline-none focus:border-[#861B4D]"
          />
          <button
            type="button"
            onClick={handleApplyUrl}
            className="px-3 py-2 text-xs font-bold bg-[#861B4D] text-white rounded-xl hover:bg-[#6D143D] transition"
          >
            Apply URL
          </button>
        </div>
      )}

      {/* Hidden File Input for Phone Gallery / Camera / File Manager */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        id={`${idPrefix}-file-input`}
        onChange={handleFileSelect}
        className="hidden"
      />

      {/* Image Preview & Upload / Replace / Remove Buttons */}
      <div className="space-y-3">
        {hasImage ? (
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center bg-[#FCF9F6] border border-[#F0C9D9] rounded-2xl p-3.5">
            {/* Thumbnail Preview */}
            <div
              className={`relative w-28 sm:w-36 ${aspectClass} rounded-xl overflow-hidden bg-[#F8E5EC] border border-[#F0C9D9] shrink-0 shadow-2xs`}
            >
              <img
                src={previewUrl}
                alt={label}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded-md bg-[#861B4D] text-[#FCF9F6] text-[9px] font-bold flex items-center gap-1 shadow-xs">
                <span>Stored</span>
              </div>
            </div>

            {/* Actions for Existing Image */}
            <div className="space-y-2 flex-1 w-full">
              <div className="flex items-center gap-1.5 text-xs text-[#861B4D] font-bold">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                <span>Image Active in Firebase Storage</span>
              </div>
              <p className="text-[11px] text-[#7E6070] leading-snug">
                Permanently stored in Cloud Storage. Visible to all public visitors across all browsers and devices.
              </p>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                {/* Replace Image Button */}
                <button
                  type="button"
                  onClick={handleTriggerUpload}
                  disabled={isUploading}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-[#861B4D] text-[#FCF9F6] hover:bg-[#6D143D] transition shadow-2xs active:scale-95 disabled:opacity-50"
                >
                  {isUploading ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <RefreshCw className="w-3.5 h-3.5" />
                  )}
                  <span>{isUploading ? 'Uploading to Firebase...' : 'REPLACE IMAGE'}</span>
                </button>

                {/* Remove Image Button */}
                <button
                  type="button"
                  onClick={handleRemove}
                  disabled={isUploading}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-white text-rose-700 hover:bg-rose-50 border border-rose-200 transition active:scale-95 disabled:opacity-50"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>REMOVE IMAGE</span>
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* Empty State: Direct Upload Button from Phone / Device */
          <div className="border-2 border-dashed border-[#F0C9D9] hover:border-[#861B4D]/50 rounded-2xl p-6 bg-[#FCF9F6] text-center transition flex flex-col items-center justify-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-[#F8E5EC] text-[#861B4D] border border-[#F0C9D9] flex items-center justify-center shadow-2xs">
              <Camera className="w-6 h-6" />
            </div>

            <div className="space-y-1 max-w-sm">
              <p className="text-xs font-bold text-[#2D1522]">No Image Uploaded</p>
              <p className="text-[11px] text-[#7E6070] leading-relaxed">
                Tap the button below to choose a photo from your phone gallery, camera, or files. It will be uploaded directly to Firebase Cloud Storage.
              </p>
            </div>

            {/* Prominent Upload Image Button */}
            <button
              type="button"
              onClick={handleTriggerUpload}
              disabled={isUploading}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-xs font-bold uppercase tracking-wider bg-[#861B4D] text-[#FCF9F6] hover:bg-[#6D143D] shadow-md shadow-[#861B4D]/20 transition active:scale-95 disabled:opacity-50"
            >
              {isUploading ? (
                <Loader2 className="w-4 h-4 text-[#C9A24A] animate-spin" />
              ) : (
                <Upload className="w-4 h-4 text-[#C9A24A]" />
              )}
              <span>{isUploading ? 'Uploading to Firebase Storage...' : 'UPLOAD IMAGE'}</span>
            </button>
          </div>
        )}

        {/* Upload status / progress */}
        {isUploading && (
          <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-center gap-2">
            <Loader2 className="w-4 h-4 animate-spin text-amber-700 shrink-0" />
            <span>{uploadProgressText}</span>
          </div>
        )}

        {/* Error Message */}
        {errorMessage && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}
      </div>
    </div>
  );
};
