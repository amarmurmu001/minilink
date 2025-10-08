import { NextRequest, NextResponse } from 'next/server';
import { getTokenFromHeader, getUserFromToken } from '@/utils/auth';
import { uploadImage, deleteImage, updateImage } from '@/utils/cloudinary';

export async function POST(request: NextRequest) {
  try {
    // Verify authentication
    const token = getTokenFromHeader(request);
    if (!token) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    const user = await getUserFromToken(token);
    const { image, type = 'profile' } = await request.json();

    if (!image) {
      return NextResponse.json(
        { error: 'Image is required' },
        { status: 400 }
      );
    }

    // Upload new image
    const folder = `minilink/${type}/${user._id}`;
    let result;

    if (type === 'profile' && user.profilePicture) {
      // Extract public_id from the old profile picture URL
      const oldPublicId = user.profilePicture.split('/').slice(-2).join('/');
      result = await updateImage(image, oldPublicId, folder);
    } else {
      result = await uploadImage(image, folder);
    }

    // Update user profile if it's a profile picture
    if (type === 'profile') {
      user.profilePicture = result.url;
      await user.save();
    }

    return NextResponse.json(result);
  } catch (error: any) {
    console.error('Image upload error:', error);
    return NextResponse.json(
      { error: 'Failed to upload image' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    // Verify authentication
    const token = getTokenFromHeader(request);
    if (!token) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    const user = await getUserFromToken(token);
    const { publicId } = await request.json();

    if (!publicId) {
      return NextResponse.json(
        { error: 'Public ID is required' },
        { status: 400 }
      );
    }

    // Delete image from Cloudinary
    await deleteImage(publicId);

    // If it's the user's profile picture, remove the reference
    if (user.profilePicture && user.profilePicture.includes(publicId)) {
      user.profilePicture = undefined;
      await user.save();
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Image delete error:', error);
    return NextResponse.json(
      { error: 'Failed to delete image' },
      { status: 500 }
    );
  }
}