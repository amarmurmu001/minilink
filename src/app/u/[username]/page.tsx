import Image from 'next/image';
import type { Metadata } from 'next';
import VisitTracker from './VisitTracker';

async function fetchPublicProfile(username: string) {
	const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL || ''}/api/u/${username}`, { cache: 'no-store' });
	if (!res.ok) return null;
	return res.json();
}

export async function generateMetadata({ params }: { params: { username: string } }): Promise<Metadata> {
	const data = await fetchPublicProfile(params.username);
	if (!data) return { title: 'User not found' };
	const title = `${data.user.name} (@${data.user.username}) • MiniLink`;
	const description = data.user.bio || 'View links';
	return {
		title,
		description,
		openGraph: {
			title,
			description,
			images: data.user.profilePicture ? [{ url: data.user.profilePicture }] : undefined,
		},
	};
}

export default async function PublicProfilePage({ params }: { params: { username: string } }) {
	const data = await fetchPublicProfile(params.username);
	if (!data) {
		return (
			<div className="min-h-screen flex items-center justify-center">
				<div className="text-center">
					<h1 className="text-3xl font-bold mb-2">User not found</h1>
					<a className="btn btn-primary" href="/">Go Home</a>
				</div>
			</div>
		);
	}

	const { user, links } = data;

	return (
		<div className="min-h-screen bg-base-100 text-base-content">
			<div className="max-w-xl mx-auto px-4 py-10">
				<VisitTracker username={user.username} />
				<div className="flex flex-col items-center gap-4 mb-8">
					{user.profilePicture && (
						<Image src={user.profilePicture} alt={user.name} width={96} height={96} className="rounded-full" />
					)}
					<h1 className="text-2xl font-bold">{user.name}</h1>
					<p className="opacity-70">@{user.username}</p>
					{user.bio && <p className="text-center max-w-prose opacity-80">{user.bio}</p>}
				</div>
				<div className="space-y-3">
					{links.map((link: any) => (
						<a
							key={link._id || link.url}
							href={`/api/profile/redirect?to=${encodeURIComponent(link.url)}&id=${encodeURIComponent(link._id || '')}`}
							target="_blank"
							rel="noopener noreferrer"
							className="btn btn-block btn-lg"
						>
							<span className="text-xl mr-2">{link.icon || '🔗'}</span>
							{link.title}
						</a>
					))}
				</div>
			</div>
		</div>
	);
}


