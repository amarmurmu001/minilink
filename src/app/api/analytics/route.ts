import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/utils/mongodb';
import { getTokenFromHeader, getUserFromToken } from '@/utils/auth';
import { Link } from '@/models/Link';
import { User } from '@/models/User';

export async function GET(request: NextRequest) {
	try {
		await connectDB();
		const token = getTokenFromHeader(request);
		if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
		const user = await getUserFromToken(token);

		const links = await Link.find({ user: user._id }, 'title clicks').sort({ clicks: -1 });
		const profile = await User.findById(user._id, 'analytics');

		return NextResponse.json({
			visits: profile?.analytics?.visits || 0,
			links: links.map((l) => ({ id: l._id, title: l.title, clicks: l.clicks })),
		});
	} catch (e) {
		return NextResponse.json({ error: 'Failed to load analytics' }, { status: 500 });
	}
}


