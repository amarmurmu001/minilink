'use client';

import { useCallback } from 'react';

interface UseImageUploadProps {
  type?: 'profile' | 'link';
  onSuccess?: (url: string) => void;
  onError?: (error: string) => void;
}

interface UploadResponse {
  url: string;
  publicId: string;
}

export function useImageUpload({ type = 'profile', onSuccess, onError }: UseImageUploadProps = {}) {
  const uploadImage = useCallback(async (file: File) => {
    try {
      // Convert file to base64
      const base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = error => reject(error);
      });

      // Get token from localStorage
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('Authentication required');
      }

      // Upload image
      const response = await fetch('/api/upload', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          image: base64,
          type,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to upload image');
      }

      const data: UploadResponse = await response.json();
      onSuccess?.(data.url);
      return data;
    } catch (error: any) {
      const message = error.message || 'Failed to upload image';
      onError?.(message);
      throw error;
    }
  }, [type, onSuccess, onError]);

  const deleteImage = useCallback(async (publicId: string) => {
    try {
      // Get token from localStorage
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('Authentication required');
      }

      // Delete image
      const response = await fetch('/api/upload', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ publicId }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to delete image');
      }

      return true;
    } catch (error: any) {
      const message = error.message || 'Failed to delete image';
      onError?.(message);
      throw error;
    }
  }, [onError]);

  return { uploadImage, deleteImage };
}