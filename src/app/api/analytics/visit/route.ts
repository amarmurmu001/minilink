import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/utils/mongodb';
import { User } from '@/models/User';

// POST /api/analytics/visit { username }
export async function POST(request: NextRequest) {
	try {
		await connectDB();
		const { username } = await request.json();
		if (!username) return NextResponse.json({ error: 'username required' }, { status: 400 });
		await User.updateOne(
			{ username: username.toLowerCase() },
			{ $inc: { 'analytics.visits': 1 }, $set: { 'analytics.lastVisited': new Date() } }
		);
		return NextResponse.json({ ok: true });
	} catch (e) {
		return NextResponse.json({ error: 'failed' }, { status: 500 });
	}
}


