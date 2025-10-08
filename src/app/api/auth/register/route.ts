import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/utils/mongodb';
import { User } from '@/models/User';
import { generateToken } from '@/utils/auth';

export async function POST(request: NextRequest) {
  try {
    await connectDB();
    const { email, password, username, name } = await request.json();

    // Validate input
    if (!email || !password || !username || !name) {
      return NextResponse.json(
        { error: 'All fields are required' },
        { status: 400 }
      );
    }

    // Check if user already exists
    const existingUser = await User.findOne({
      $or: [{ email }, { username }],
    });

    if (existingUser) {
      return NextResponse.json(
        { error: 'Email or username already exists' },
        { status: 409 }
      );
    }

    // Create new user
    const user = await User.create({
      email,
      password, // Will be hashed by the pre-save hook
      username,
      name,
    });

    // Generate JWT token
    const token = generateToken({
      userId: user._id.toString(),
      email: user.email,
      username: user.username,
    });

    // Set httpOnly cookie with JWT
    const res = NextResponse.json({
      user: {
        id: user._id,
        email: user.email,
        username: user.username,
        name: user.name,
      },
    });

    res.cookies.set('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 7,
    });

    return res;
  } catch (error: any) {
    console.error('Registration error:', error);
    return NextResponse.json(
      { error: 'Registration failed' },
      { status: 500 }
    );
  }
}