'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import QRCode from 'react-qr-code';
import Layout from '@/components/Layout';
import Button from '@/components/ui/Button';
import { useRouter } from 'next/navigation';

interface Link {
  _id: string;
  title: string;
  url: string;
  icon?: string;
  type: 'social' | 'spotify' | 'custom';
  order: number;
  isActive: boolean;
}

export default function DashboardPage() {
  const router = useRouter();
  const [links, setLinks] = useState<Link[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [username, setUsername] = useState<string>('');
  const [analytics, setAnalytics] = useState<{ visits: number; linkClicks: { title: string; clicks: number }[] } | null>(null);
  const dragIndex = useRef<number | null>(null);
  const overIndex = useRef<number | null>(null);

  // Fetch links on component mount using cookie auth
  useEffect(() => {
    fetch('/api/links')
      .then((res) => {
        if (res.status === 401) {
          router.push('/login');
          return Promise.reject(new Error('Unauthorized'));
        }
        if (!res.ok) throw new Error('Failed to fetch links');
        return res.json();
      })
      .then((data) => setLinks(data.links))
      .catch((err) => {
        if (err.message !== 'Unauthorized') setError(err.message);
      })
      .finally(() => setLoading(false));
  }, [router]);

  // Fetch username for share URL
  useEffect(() => {
    fetch('/api/auth/me')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.user?.username) setUsername(data.user.username);
      })
      .catch(() => {});
  }, []);

  // Fetch analytics
  useEffect(() => {
    fetch('/api/analytics')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data) setAnalytics({ visits: data.visits, linkClicks: data.links });
      })
      .catch(() => {});
  }, []);

  const handleAddLink = () => {
    // Navigate to add link page
    router.push('/dashboard/links/new');
  };

  const profileUrl = useMemo(() => {
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    const handle = username || 'your-username';
    return origin + '/u/' + handle;
  }, [username]);

  if (loading) {
    return (
      <Layout>
        <div className="flex justify-center items-center min-h-[50vh]">
          <span className="loading loading-spinner loading-lg"></span>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="min-h-screen max-w-4xl mx-auto flex flex-col">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold">My Links</h1>
          <Button onClick={handleAddLink}>Add New Link</Button>
        </div>

        {error && (
          <div className="alert alert-error mb-4">
            <span>{error}</span>
          </div>
        )}

        {analytics && (
          <div className="card bg-base-200 shadow-lg mb-8">
            <div className="card-body">
              <h2 className="card-title">Analytics</h2>
              <div className="stats stats-vertical lg:stats-horizontal bg-base-100 shadow">
                <div className="stat">
                  <div className="stat-title">Total Visits</div>
                  <div className="stat-value text-primary">{analytics.visits}</div>
                </div>
              </div>
              <div className="mt-4">
                <h3 className="font-semibold mb-2">Top Links</h3>
                {analytics.linkClicks.length === 0 ? (
                  <p className="opacity-70">No clicks yet.</p>
                ) : (
                  <div className="space-y-2">
                    {analytics.linkClicks.slice(0, 5).map((l) => (
                      <div key={l.title} className="flex items-center gap-3">
                        <div className="w-40 truncate" title={l.title}>{l.title}</div>
                        <div className="flex-1 h-3 bg-base-300 rounded">
                          <div
                            className="h-3 rounded bg-primary"
                            style={{ width: Math.min(100, (l.clicks || 0) * 10) + '%' }}
                          />
                        </div>
                        <div className="w-10 text-right">{l.clicks}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {links.length === 0 ? (
          <div className="text-center py-16 flex-1 flex flex-col justify-center">
            <h2 className="text-2xl font-bold mb-4">No links yet</h2>
            <p className="text-base-content/60 mb-8">
              Add your first link to get started!
            </p>
            <Button onClick={handleAddLink}>Add Your First Link</Button>
          </div>
        ) : (
          <div className="space-y-2 flex-1">
            {links.map((link, index) => (
              <div
                key={link._id}
                draggable
                onDragStart={() => {
                  dragIndex.current = index;
                }}
                onDragOver={(e) => {
                  e.preventDefault();
                  overIndex.current = index;
                }}
                onDrop={async () => {
                  if (dragIndex.current === null || overIndex.current === null) return;
                  if (dragIndex.current === overIndex.current) return;

                  const updated = [...links];
                  const [moved] = updated.splice(dragIndex.current, 1);
                  updated.splice(overIndex.current, 0, moved);
                  // update local order numbers for UI consistency
                  const reordered = updated.map((l, idx) => ({ ...l, order: idx }));
                  setLinks(reordered);

                  // persist order (send array of ids)
                  try {
                    const res = await fetch('/api/links', {
                      method: 'PATCH',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ links: reordered.map((l) => l._id) }),
                    });
                    if (!res.ok) {
                      // revert if failed
                      setError('Failed to save order');
                    }
                  } catch (e) {
                    setError('Failed to save order');
                  } finally {
                    dragIndex.current = null;
                    overIndex.current = null;
                  }
                }}
                className="cursor-grab active:cursor-grabbing"
              >
                <LinkCard link={link} />
              </div>
            ))}
          </div>
        )}
        {/* Share section */}
        <div className="card bg-base-200 shadow-lg mt-10">
          <div className="card-body">
            <h2 className="card-title">Share your MiniLink</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
              <div className="space-y-3">
                <div className="join w-full">
                  <input className="input input-bordered join-item w-full" value={profileUrl} readOnly />
                  <button
                    className="btn btn-primary join-item"
                    onClick={() => {
                      navigator.clipboard.writeText(profileUrl);
                    }}
                  >
                    Copy
                  </button>
                  <a className="btn join-item" href={profileUrl} target="_blank" rel="noopener noreferrer">Open</a>
                </div>
                <p className="text-sm opacity-70">Share this URL or print the QR code.</p>
              </div>
              <div className="flex justify-center p-4 bg-base-100 rounded-xl">
                <QRCode value={profileUrl} size={144} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}

function LinkCard({ link }: { link: Link }) {
  const router = useRouter();

  return (
    <div className="card bg-base-100 shadow-lg">
      <div className="card-body flex flex-row items-center justify-between p-4">
        <div className="flex items-center gap-4">
          <div className="text-2xl">{link.icon || '🔗'}</div>
          <div>
            <h3 className="font-bold">{link.title}</h3>
            <a
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-base-content/60 hover:underline"
            >
              {link.url}
            </a>
          </div>
        </div>
        <div className="flex gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => router.push(`/dashboard/links/${link._id}`)}
          >
            Edit
          </Button>
        </div>
      </div>
    </div>
  );
}