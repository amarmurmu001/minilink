'use client';

import { useEffect, useRef } from 'react';

export default function VisitTracker({ username }: { username: string }) {
	const fired = useRef(false);
	useEffect(() => {
		if (fired.current) return;
		fired.current = true;
		fetch('/api/analytics/visit', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ username }),
		}).catch(() => {});
	}, [username]);
	return null;
}


