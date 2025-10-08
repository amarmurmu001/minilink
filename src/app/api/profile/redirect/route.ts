import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/utils/mongodb';
import { Link } from '@/models/Link';

// GET /api/profile/redirect?to=<url>&id=<linkId>
export async function GET(request: NextRequest) {
	const { searchParams } = new URL(request.url);
	const to = searchParams.get('to');
	const id = searchParams.get('id');

	if (!to) {
		return NextResponse.json({ error: 'Missing destination URL' }, { status: 400 });
	}

	try {
		await connectDB();
		if (id) {
			await Link.findByIdAndUpdate(id, { $inc: { clicks: 1 } });
		}
		return NextResponse.redirect(to, { status: 302 });
	} catch (e) {
		return NextResponse.redirect(to, { status: 302 });
	}
}


