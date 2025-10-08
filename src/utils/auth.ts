import jwt from 'jsonwebtoken';
import { User } from '@/models/User';
import { NextRequest } from 'next/server';

const JWT_SECRET = process.env.JWT_SECRET!;

export interface JWTPayload {
  userId: string;
  email: string;
  username: string;
}

export const generateToken = (payload: JWTPayload): string => {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });
};

export const verifyToken = (token: string): JWTPayload => {
  try {
    return jwt.verify(token, JWT_SECRET) as JWTPayload;
  } catch (error) {
    throw new Error('Invalid token');
  }
};

export const getTokenFromHeader = (req: NextRequest): string | null => {
  try {
    // Prefer httpOnly cookie
    const cookieToken = req.cookies.get('token')?.value;
    if (cookieToken) return cookieToken;

    // Fallback to Authorization header
    const authHeader = req.headers.get('authorization');
    if (!authHeader?.startsWith('Bearer ')) return null;
    return authHeader.split(' ')[1];
  } catch (error) {
    return null;
  }
};

export const getUserFromToken = async (token: string) => {
  try {
    const decoded = verifyToken(token);
    const user = await User.findById(decoded.userId).select('-password');
    if (!user) throw new Error('User not found');
    return user;
  } catch (error) {
    throw new Error('Authentication failed');
  }
};