import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/utils/mongodb';
import { getTokenFromHeader, getUserFromToken } from '@/utils/auth';

// GET /api/profile - Get current user's profile
export async function GET(request: NextRequest) {
  try {
    await connectDB();
    const token = getTokenFromHeader(request);
    if (!token) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    const user = await getUserFromToken(token);
    return NextResponse.json({
      user: {
        id: user._id,
        email: user.email,
        username: user.username,
        name: user.name,
        bio: user.bio,
        profilePicture: user.profilePicture,
        theme: user.theme,
        analytics: user.analytics,
      },
    });
  } catch (error: any) {
    console.error('Get profile error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch profile' },
      { status: 500 }
    );
  }
}

// PUT /api/profile - Update current user's profile
export async function PUT(request: NextRequest) {
  try {
    await connectDB();
    const token = getTokenFromHeader(request);
    if (!token) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    const user = await getUserFromToken(token);
    const { name, bio, theme } = await request.json();

    // Update only allowed fields
    user.name = name || user.name;
    if (bio !== undefined) user.bio = bio;
    if (theme) user.theme = theme;

    await user.save();

    return NextResponse.json({
      user: {
        id: user._id,
        email: user.email,
        username: user.username,
        name: user.name,
        bio: user.bio,
        profilePicture: user.profilePicture,
        theme: user.theme,
        analytics: user.analytics,
      },
    });
  } catch (error: any) {
    console.error('Update profile error:', error);
    return NextResponse.json(
      { error: 'Failed to update profile' },
      { status: 500 }
    );
  }
}