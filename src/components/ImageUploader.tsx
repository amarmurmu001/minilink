'use client';

import { ChangeEvent, useRef, useState } from 'react';
import { useImageUpload } from '@/hooks/useImageUpload';

interface ImageUploaderProps {
  onUpload: (url: string) => void;
  onError?: (error: string) => void;
  defaultImage?: string;
  type?: 'profile' | 'link';
  className?: string;
}

export default function ImageUploader({
  onUpload,
  onError,
  defaultImage,
  type = 'profile',
  className = '',
}: ImageUploaderProps) {
  const [preview, setPreview] = useState(defaultImage);
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const { uploadImage } = useImageUpload({
    type,
    onSuccess: (url) => {
      setPreview(url);
      onUpload(url);
    },
    onError,
  });

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      onError?.('Please select an image file');
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      onError?.('Image size should be less than 5MB');
      return;
    }

    try {
      setLoading(true);
      await uploadImage(file);
    } catch (error: any) {
      onError?.(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div 
      className={`relative cursor-pointer group ${className}`}
      onClick={handleClick}
    >
      <input
        type="file"
        ref={fileInputRef}
        className="hidden"
        accept="image/*"
        onChange={handleFileChange}
      />
      
      {preview ? (
        <div className="relative">
          <img
            src={preview}
            alt="Preview"
            className="w-full h-full object-cover rounded-lg"
          />
          <div className="absolute inset-0 bg-black bg-opacity-50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center rounded-lg">
            <span className="text-white text-sm">Change Image</span>
          </div>
        </div>
      ) : (
        <div className="w-full h-full min-h-[100px] border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center p-4 hover:border-primary transition-colors">
          {loading ? (
            <span className="loading loading-spinner loading-md"></span>
          ) : (
            <span className="text-gray-500 text-sm text-center">
              Click to upload image
            </span>
          )}
        </div>
      )}
    </div>
  );
}