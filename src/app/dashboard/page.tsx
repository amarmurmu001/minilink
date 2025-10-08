'use client';

import { useEffect, useState } from 'react';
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

  const handleAddLink = () => {
    // Navigate to add link page
    router.push('/dashboard/links/new');
  };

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
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold">My Links</h1>
          <Button onClick={handleAddLink}>Add New Link</Button>
        </div>

        {error && (
          <div className="alert alert-error mb-4">
            <span>{error}</span>
          </div>
        )}

        {links.length === 0 ? (
          <div className="text-center py-16">
            <h2 className="text-2xl font-bold mb-4">No links yet</h2>
            <p className="text-base-content/60 mb-8">
              Add your first link to get started!
            </p>
            <Button onClick={handleAddLink}>Add Your First Link</Button>
          </div>
        ) : (
          <div className="space-y-4">
            {links.map((link) => (
              <LinkCard key={link._id} link={link} />
            ))}
          </div>
        )}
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