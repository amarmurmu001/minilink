
import { useEffect, useState, useTransition } from 'react';

export default function NavLinksClient() {
	const [isPending, startTransition] = useTransition();
	const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);

	useEffect(() => {
		// ping an auth-protected endpoint to check cookie
		fetch('/api/auth/me')
			.then((res) => setIsAuthenticated(res.ok))
			.catch(() => setIsAuthenticated(false));
	}, []);

	if (!isAuthenticated) {
		return (
			<div className="flex gap-2">
				<a href="/login" className="btn btn-ghost hover:bg-base-300">
					Login
				</a>
				<a href="/register" className="btn btn-primary hover:btn-primary-focus">
					Sign Up
				</a>
			</div>
		);
	}

	return (
		<div className="flex gap-2">
			<a href="/dashboard" className="btn btn-ghost hover:bg-base-300">
				Dashboard
			</a>
			<a href="/settings" className="btn btn-ghost hover:bg-base-300">
				Settings
			</a>
			<button
				disabled={isPending}
				onClick={() => {
					startTransition(async () => {
						await fetch('/api/auth/logout', { method: 'POST' });
						window.location.href = '/';
					});
				}}
				className="btn btn-error btn-outline hover:btn-error-focus"
			>
				Logout
			</button>
		</div>
	);
}


