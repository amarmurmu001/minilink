import { v2 as cloudinary } from 'cloudinary';

// Configure Cloudinary with credentials
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

interface UploadResponse {
  url: string;
  publicId: string;
}

export async function uploadImage(
  file: string, // Base64 encoded image
  folder: string = 'minilink'
): Promise<UploadResponse> {
  try {
    const result = await cloudinary.uploader.upload(file, {
      folder,
      resource_type: 'auto',
      allowed_formats: ['jpg', 'png', 'gif', 'webp'],
      transformation: [
        { width: 500, height: 500, crop: 'limit' }, // Resize large images
        { quality: 'auto:good' }, // Optimize quality
      ],
    });

    return {
      url: result.secure_url,
      publicId: result.public_id,
    };
  } catch (error: any) {
    throw new Error(`Failed to upload image: ${error.message}`);
  }
}

export async function deleteImage(publicId: string): Promise<void> {
  try {
    await cloudinary.uploader.destroy(publicId);
  } catch (error: any) {
    throw new Error(`Failed to delete image: ${error.message}`);
  }
}

export async function updateImage(
  file: string,
  oldPublicId: string | null,
  folder: string = 'minilink'
): Promise<UploadResponse> {
  // Delete old image if it exists
  if (oldPublicId) {
    await deleteImage(oldPublicId);
  }

  // Upload new image
  return await uploadImage(file, folder);
}