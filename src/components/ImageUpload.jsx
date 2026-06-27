import React, { useState, useRef } from 'react';
import { dbService } from '../services/db';
import { UploadCloud, X, Loader2, Image as ImageIcon } from 'lucide-react';

const ImageUpload = ({ images = [], onChange, multiple = false, folder = 'general' }) => {
  const [isDragOver, setIsDragOver] = useState(false);
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef(null);

  // Normalize images to always be an array
  const imageList = Array.isArray(images) ? images : (images ? [images] : []);

  const handleFileChange = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    await uploadFiles(files);
  };

  const uploadFiles = async (files) => {
    setLoading(true);
    try {
      const urls = [];
      const filesToUpload = multiple ? files : [files[0]];

      for (const file of filesToUpload) {
        // Validate it's an image
        if (!file.type.startsWith('image/')) {
          alert(`File ${file.name} is not an image.`);
          continue;
        }
        const url = await dbService.uploadImage(file, folder);
        if (url) {
          urls.push(url);
        }
      }

      if (multiple) {
        onChange([...imageList, ...urls]);
      } else {
        onChange(urls[0] || '');
      }
    } catch (err) {
      console.error('Upload failed:', err);
      alert('Failed to upload image. Please try again.');
    } finally {
      setLoading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = async (e) => {
    e.preventDefault();
    setIsDragOver(false);
    const files = Array.from(e.dataTransfer.files || []);
    if (files.length === 0) return;
    await uploadFiles(files);
  };

  const handleRemoveImage = (indexToRemove) => {
    if (multiple) {
      const updated = imageList.filter((_, idx) => idx !== indexToRemove);
      onChange(updated);
    } else {
      onChange('');
    }
  };

  const triggerBrowse = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  return (
    <div className="space-y-3.5 text-left">
      {/* Drag & Drop Zone */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={triggerBrowse}
        className={`border-2 border-dashed rounded-2xl p-6 flex flex-col items-center justify-center text-center cursor-pointer transition-all duration-350 min-h-[140px] relative overflow-hidden ${
          isDragOver
            ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/20'
            : 'border-gray-300 bg-gray-50 hover:bg-gray-100 hover:border-emerald-500/50 dark:border-green-950/30 dark:bg-[#020a05]/20 dark:hover:border-emerald-500/40 dark:hover:bg-[#020a05]/45'
        }`}
      >
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          multiple={multiple}
          accept="image/*"
          className="hidden"
        />

        {loading ? (
          <div className="flex flex-col items-center gap-2 text-emerald-500">
            <Loader2 className="w-8 h-8 animate-spin" />
            <span className="text-xs font-bold">Uploading files...</span>
          </div>
        ) : (
          <div className="flex flex-col items-center space-y-2 text-gray-400">
            <UploadCloud className="w-9 h-9 text-emerald-500/80 stroke-[1.5] group-hover:scale-105 transition" />
            <div className="text-xs font-extrabold text-gray-900 dark:text-gray-300">
              Drag & drop images here, or <span className="text-[#10b981] hover:underline">browse</span>
            </div>
            <p className="text-[10px] text-gray-500 font-semibold leading-none">
              Supports PNG, JPG, JPEG, WEBP. {multiple ? 'Select multiple files' : 'Single file only'}
            </p>
          </div>
        )}
      </div>

      {/* Previews Grid */}
      {imageList.length > 0 && (
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3.5 mt-2">
          {imageList.map((url, idx) => (
            <div
              key={idx}
              className="group relative rounded-xl overflow-hidden aspect-square border border-gray-200 bg-gray-100 dark:border-green-950/20 dark:bg-[#020a05]/40 flex items-center justify-center shadow-md hover:border-emerald-500/20 transition p-0"
            >
              <img
                src={url}
                alt="Preview"
                className="max-h-full max-w-full object-contain"
              />
              <button
                type="button"
                onClick={() => handleRemoveImage(idx)}
                className="absolute top-1.5 right-1.5 p-1 bg-red-600/90 text-white rounded-full hover:bg-red-750 hover:scale-105 shadow-md transition z-10 cursor-pointer"
                title="Remove image"
              >
                <X className="w-3 h-3" />
              </button>
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition flex items-center justify-center pointer-events-none">
                <ImageIcon className="w-4 h-4 text-white" />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ImageUpload;
