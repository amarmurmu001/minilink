import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/utils/mongodb';
import { Link } from '@/models/Link';
import { User } from '@/models/User';

// GET /api/u/[username] - Get user's public profile and active links
export async function GET(
  request: NextRequest,
  { params }: { params: { username: string } }
) {
  try {
    await connectDB();
    const user = await User.findOne(
      { username: params.username.toLowerCase() },
      'username name bio profilePicture theme analytics'
    );

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    // Get active links ordered by order field
    const links = await Link.find(
      { user: user._id, isActive: true },
      'title url icon type'
    ).sort({ order: 1 });

    // Increment visit count
    await User.findByIdAndUpdate(user._id, {
      $inc: { 'analytics.visits': 1 },
      $set: { 'analytics.lastVisited': new Date() },
    });

    return NextResponse.json({
      user: {
        username: user.username,
        name: user.name,
        bio: user.bio,
        profilePicture: user.profilePicture,
        theme: user.theme,
        analytics: user.analytics,
      },
      links,
    });
  } catch (error: any) {
    console.error('Get public profile error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch profile' },
      { status: 500 }
    );
  }
}