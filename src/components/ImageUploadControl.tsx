import React, { useRef, useState, useEffect } from 'react';
import {
  Upload,
  RefreshCw,
  Trash2,
  Link as LinkIcon,
  CheckCircle2,
  AlertCircle,
  Camera,
  Loader2,
  XCircle,
  RotateCcw,
  Check
} from 'lucide-react';
import { uploadImageToFirebaseStorage, UploadProgressInfo } from '../lib/firebase';

interface ImageUploadControlProps {
  label: string;
  description?: string;
  currentImageUrl?: string;
  onImageChange: (newUrl: string) => void;
  aspectRatio?: 'square' | 'portrait' | 'landscape' | 'wide' | 'auto';
  idPrefix?: string;
  storageFolder?: string;
}

type UploadState = 'idle' | 'selecting' | 'optimizing' | 'uploading' | 'saving' | 'success' | 'error';

/**
 * Optimizes an image File/Blob for crisp mobile & web rendering
 * Safely handles large phone camera images (10-20MB) down to clean web dimensions.
 */
async function optimizeImageForUpload(file: File): Promise<Blob> {
  return new Promise((resolve) => {
    // If not standard web image type (like HEIC/SVG), pass raw file directly
    if (!file.type || (!file.type.includes('jpeg') && !file.type.includes('jpg') && !file.type.includes('png') && !file.type.includes('webp'))) {
      resolve(file);
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => resolve(file); // Fallback to raw file on read failure
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => resolve(file);
      img.onload = () => {
        const MAX_WIDTH = 1920;
        const MAX_HEIGHT = 1920;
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
        const quality = 0.88;

        canvas.toBlob(
          (blob) => {
            if (blob && blob.size > 0) {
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
  const activeTaskCancelRef = useRef<(() => void) | null>(null);
  const selectedFileRef = useRef<File | null>(null);

  const [uploadState, setUploadState] = useState<UploadState>('idle');
  const [progressPercent, setProgressPercent] = useState<number>(0);
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [urlInputValue, setUrlInputValue] = useState('');
  const [previewUrl, setPreviewUrl] = useState<string | undefined>(currentImageUrl);

  // Synchronize preview whenever currentImageUrl updates externally from Firestore
  useEffect(() => {
    setPreviewUrl(currentImageUrl);
  }, [currentImageUrl]);

  const isBusy = uploadState === 'selecting' || uploadState === 'optimizing' || uploadState === 'uploading' || uploadState === 'saving';

  const processUpload = async (file: File) => {
    selectedFileRef.current = file;
    setErrorMessage(null);
    setProgressPercent(0);

    // 1. Validation before dispatching anything
    if (!file) {
      setErrorMessage('No file was selected.');
      setUploadState('error');
      return;
    }

    if (file.size === 0) {
      setErrorMessage('Selected image file is empty (0 bytes). Please select a valid photo.');
      setUploadState('error');
      return;
    }

    if (file.size > 25 * 1024 * 1024) {
      setErrorMessage(`File is too large (${(file.size / (1024 * 1024)).toFixed(1)}MB). Please choose an image under 25MB.`);
      setUploadState('error');
      return;
    }

    try {
      // Step A: Optimizing image
      setUploadState('optimizing');
      setStatusMessage('Optimizing photo for mobile & web...');
      setProgressPercent(10);

      const optimizedBlob = await optimizeImageForUpload(file);

      // Step B: Uploading to Cloud Storage
      setUploadState('uploading');
      setStatusMessage('Uploading to Firebase Cloud Storage... 0%');

      const permanentStorageUrl = await uploadImageToFirebaseStorage(
        optimizedBlob,
        {
          folder: storageFolder,
          fileNameHint: file.name,
          timeoutMs: 20000,
          onTaskCreated: (task) => {
            activeTaskCancelRef.current = task.cancel;
          },
          onProgress: (prog: UploadProgressInfo) => {
            setProgressPercent(prog.percent);
            if (prog.message) {
              setStatusMessage(prog.message);
            }
          },
          onStatusChange: (text: string) => {
            setStatusMessage(text);
          }
        }
      );

      // Step C: Verify resulting permanent URL
      if (!permanentStorageUrl || permanentStorageUrl.startsWith('blob:')) {
        throw new Error('Upload returned an invalid or temporary image URL.');
      }

      // Step D: Apply to CMS State
      setUploadState('saving');
      setStatusMessage('Saving image reference to CMS...');
      setProgressPercent(100);

      setPreviewUrl(permanentStorageUrl);
      onImageChange(permanentStorageUrl);

      // Step E: Success State
      setUploadState('success');
      setStatusMessage('Image uploaded and saved successfully.');

      // Return to idle state after short confirmation
      setTimeout(() => {
        setUploadState('idle');
      }, 3500);

    } catch (err: any) {
      console.error('[ImageUploadControl Error]', err);
      setUploadState('error');
      setErrorMessage(err.message || 'Could not upload photo. Please check your connection and try again.');
    } finally {
      activeTaskCancelRef.current = null;
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processUpload(file);
    }
  };

  const handleCancelUpload = () => {
    if (activeTaskCancelRef.current) {
      activeTaskCancelRef.current();
    }
    setUploadState('idle');
    setProgressPercent(0);
    setStatusMessage('Upload cancelled.');
    setErrorMessage('Upload cancelled by user.');
  };

  const handleRetry = () => {
    if (selectedFileRef.current) {
      processUpload(selectedFileRef.current);
    } else {
      fileInputRef.current?.click();
    }
  };

  const handleTriggerUpload = () => {
    if (isBusy) return;
    fileInputRef.current?.click();
  };

  const handleRemove = () => {
    if (isBusy) return;
    setPreviewUrl('');
    setUrlInputValue('');
    onImageChange('');
    setUploadState('idle');
    setErrorMessage(null);
  };

  const handleApplyUrl = () => {
    const trimmed = urlInputValue.trim();
    if (trimmed) {
      if (trimmed.startsWith('blob:')) {
        setErrorMessage('Temporary blob: URLs cannot be saved. Please upload a real image file.');
        return;
      }
      setPreviewUrl(trimmed);
      onImageChange(trimmed);
      setShowUrlInput(false);
      setUploadState('success');
      setStatusMessage('Direct URL applied.');
      setTimeout(() => setUploadState('idle'), 2500);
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
    <div className="bg-white border border-[#F0C9D9] rounded-2xl p-4 sm:p-5 shadow-2xs space-y-3.5 text-left transition">
      {/* Top Header & Direct URL toggle */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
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
          disabled={isBusy}
          onClick={() => setShowUrlInput(!showUrlInput)}
          className="text-[11px] font-semibold text-[#861B4D] hover:underline flex items-center gap-1 self-start sm:self-auto disabled:opacity-50"
        >
          <LinkIcon className="w-3 h-3" />
          <span>{showUrlInput ? 'Hide URL field' : 'Paste direct URL'}</span>
        </button>
      </div>

      {/* Optional Direct URL Input Field */}
      {showUrlInput && (
        <div className="flex items-center gap-2 pt-1">
          <input
            type="url"
            disabled={isBusy}
            placeholder="https://images.example.com/photo.jpg"
            value={urlInputValue}
            onChange={(e) => setUrlInputValue(e.target.value)}
            className="flex-1 px-3 py-2 text-xs rounded-xl border border-[#F0C9D9] bg-[#FCF9F6] text-[#2D1522] outline-none focus:border-[#861B4D]"
          />
          <button
            type="button"
            disabled={isBusy || !urlInputValue.trim()}
            onClick={handleApplyUrl}
            className="px-3.5 py-2 text-xs font-bold bg-[#861B4D] text-white rounded-xl hover:bg-[#6D143D] transition disabled:opacity-50"
          >
            Apply URL
          </button>
        </div>
      )}

      {/* Hidden file input for Phone Gallery / Camera / Files */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/jpg,image/heic,image/heif,image/*"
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
                onError={(e) => {
                  console.warn('Image preview render error:', previewUrl);
                  e.currentTarget.style.opacity = '0.6';
                }}
              />
              <div className="absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded-md bg-[#861B4D] text-[#FCF9F6] text-[9px] font-bold flex items-center gap-1 shadow-xs">
                <span>Active</span>
              </div>
            </div>

            {/* Actions for Existing Image */}
            <div className="space-y-2 flex-1 w-full">
              <div className="flex items-center gap-1.5 text-xs text-[#861B4D] font-bold">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                <span>Image Active in Database</span>
              </div>
              <p className="text-[11px] text-[#7E6070] leading-snug">
                Permanently available to all public visitors across smartphones, computers, and incognito browsers.
              </p>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                {/* Replace Image Button */}
                <button
                  type="button"
                  onClick={handleTriggerUpload}
                  disabled={isBusy}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-[#861B4D] text-[#FCF9F6] hover:bg-[#6D143D] transition shadow-2xs active:scale-95 disabled:opacity-50"
                >
                  {isBusy ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <RefreshCw className="w-3.5 h-3.5" />
                  )}
                  <span>{isBusy ? 'Processing...' : 'REPLACE IMAGE'}</span>
                </button>

                {/* Remove Image Button */}
                <button
                  type="button"
                  onClick={handleRemove}
                  disabled={isBusy}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-white text-rose-700 hover:bg-rose-50 border border-rose-200 transition active:scale-95 disabled:opacity-50"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>REMOVE</span>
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
              <p className="text-xs font-bold text-[#2D1522]">No Photo Selected</p>
              <p className="text-[11px] text-[#7E6070] leading-relaxed">
                Tap the button below to pick a photo from your phone gallery, camera, or files.
              </p>
            </div>

            {/* Prominent Upload Image Button */}
            <button
              type="button"
              onClick={handleTriggerUpload}
              disabled={isBusy}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-xs font-bold uppercase tracking-wider bg-[#861B4D] text-[#FCF9F6] hover:bg-[#6D143D] shadow-md shadow-[#861B4D]/20 transition active:scale-95 disabled:opacity-50 cursor-pointer"
            >
              {isBusy ? (
                <Loader2 className="w-4 h-4 text-[#C9A24A] animate-spin" />
              ) : (
                <Upload className="w-4 h-4 text-[#C9A24A]" />
              )}
              <span>{isBusy ? 'Uploading...' : 'UPLOAD IMAGE'}</span>
            </button>
          </div>
        )}

        {/* Live Upload Progress / Status Banner */}
        {isBusy && (
          <div className="p-3.5 rounded-xl bg-[#F8E5EC] border border-[#F0C9D9] text-[#2D1522] text-xs space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-medium">
                <Loader2 className="w-4 h-4 animate-spin text-[#861B4D] shrink-0" />
                <span>{statusMessage || 'Uploading photo to Firebase Storage...'}</span>
              </div>
              <span className="font-bold text-[#861B4D]">{progressPercent}%</span>
            </div>

            {/* Visual Progress Bar */}
            <div className="w-full h-2 rounded-full bg-white/80 overflow-hidden border border-[#F0C9D9]/50">
              <div
                className="h-full bg-[#861B4D] transition-all duration-300 rounded-full"
                style={{ width: `${Math.max(5, Math.min(100, progressPercent))}%` }}
              />
            </div>

            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={handleCancelUpload}
                className="text-[11px] font-semibold text-rose-700 hover:underline flex items-center gap-1"
              >
                <XCircle className="w-3.5 h-3.5" />
                <span>Cancel Upload</span>
              </button>
            </div>
          </div>
        )}

        {/* Success Confirmation Banner */}
        {uploadState === 'success' && (
          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs flex items-center gap-2 animate-in fade-in duration-300">
            <Check className="w-4 h-4 text-emerald-600 shrink-0" />
            <span className="font-medium">{statusMessage || 'Image uploaded and saved successfully!'}</span>
          </div>
        )}

        {/* Actionable Error Banner with Retry & Clear */}
        {uploadState === 'error' && errorMessage && (
          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-900 text-xs space-y-2.5">
            <div className="flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="font-bold text-rose-800">Upload Failed</p>
                <p className="text-[11px] text-rose-700 leading-relaxed mt-0.5">{errorMessage}</p>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-1 border-t border-rose-200/60 justify-end">
              <button
                type="button"
                onClick={() => {
                  setErrorMessage(null);
                  setUploadState('idle');
                }}
                className="px-3 py-1.5 rounded-lg bg-white border border-rose-200 text-rose-700 font-semibold hover:bg-rose-100/50 text-[11px]"
              >
                Dismiss
              </button>
              <button
                type="button"
                onClick={handleRetry}
                className="px-3 py-1.5 rounded-lg bg-rose-700 text-white font-bold hover:bg-rose-800 text-[11px] flex items-center gap-1"
              >
                <RotateCcw className="w-3 h-3" />
                <span>RETRY UPLOAD</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
