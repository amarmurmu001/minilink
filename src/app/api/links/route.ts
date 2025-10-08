import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/utils/mongodb';
import { getTokenFromHeader, getUserFromToken } from '@/utils/auth';
import { Link } from '@/models/Link';

// GET /api/links - Get all links for the authenticated user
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
    const links = await Link.find({ user: user._id }).sort({ order: 1 });

    return NextResponse.json({ links });
  } catch (error: any) {
    console.error('Get links error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch links' },
      { status: 500 }
    );
  }
}

// POST /api/links - Create a new link
export async function POST(request: NextRequest) {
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
    const { title, url, type = 'custom', icon } = await request.json();

    // Validate input
    if (!title || !url) {
      return NextResponse.json(
        { error: 'Title and URL are required' },
        { status: 400 }
      );
    }

    // Get highest order number for user's links
    const lastLink = await Link.findOne({ user: user._id }).sort({ order: -1 });
    const order = lastLink ? lastLink.order + 1 : 0;

    // Create new link
    const link = await Link.create({
      title,
      url,
      type,
      icon,
      order,
      user: user._id,
    });

    return NextResponse.json(link, { status: 201 });
  } catch (error: any) {
    console.error('Create link error:', error);
    return NextResponse.json(
      { error: 'Failed to create link' },
      { status: 500 }
    );
  }
}

// PATCH /api/links/reorder - Reorder links
export async function PATCH(request: NextRequest) {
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
    const { links } = await request.json();

    if (!Array.isArray(links)) {
      return NextResponse.json(
        { error: 'Invalid links data' },
        { status: 400 }
      );
    }

    // Update order for each link
    await Promise.all(
      links.map((linkId, index) =>
        Link.findOneAndUpdate(
          { _id: linkId, user: user._id },
          { order: index },
          { new: true }
        )
      )
    );

    const updatedLinks = await Link.find({ user: user._id }).sort({ order: 1 });
    return NextResponse.json({ links: updatedLinks });
  } catch (error: any) {
    console.error('Reorder links error:', error);
    return NextResponse.json(
      { error: 'Failed to reorder links' },
      { status: 500 }
    );
  }
}