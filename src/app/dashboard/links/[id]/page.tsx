'use client';

import { FormEvent, useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Layout from '@/components/Layout';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';

interface Link {
  _id: string;
  title: string;
  url: string;
  type: 'social' | 'spotify' | 'custom';
  icon?: string;
  isActive: boolean;
}

export default function EditLinkPage() {
  const router = useRouter();
  const { id } = useParams() as { id: string };
  const [link, setLink] = useState<Link | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    // Fetch link details
    fetch(`/api/links/${id}`)
      .then((res) => {
        if (res.status === 401) {
          router.push('/login');
          return Promise.reject(new Error('Unauthorized'));
        }
        if (!res.ok) throw new Error('Failed to fetch link');
        return res.json();
      })
      .then((data) => setLink(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id, router]);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setSaving(true);

    const formData = new FormData(e.currentTarget);
    const data = {
      title: formData.get('title') as string,
      url: formData.get('url') as string,
      type: formData.get('type') as Link['type'],
      icon: formData.get('icon') as string || null,
      isActive: Boolean(formData.get('isActive')),
    };

    try {
      const res = await fetch(`/api/links/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || 'Failed to update link');
      }

      router.push('/dashboard');
    } catch (error: any) {
      setError(error.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this link?')) return;

    try {
      const res = await fetch(`/api/links/${id}`, {
        method: 'DELETE',
        headers: {},
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || 'Failed to delete link');
      }

      router.push('/dashboard');
    } catch (error: any) {
      setError(error.message);
    }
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

  if (!link) {
    return (
      <Layout>
        <div className="text-center py-16">
          <h2 className="text-2xl font-bold mb-4">Link not found</h2>
          <Button onClick={() => router.push('/dashboard')}>
            Back to Dashboard
          </Button>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center gap-4 mb-8">
          <Button variant="ghost" onClick={() => router.back()}>
            ← Back
          </Button>
          <h1 className="text-3xl font-bold">Edit Link</h1>
        </div>

        {error && (
          <div className="alert alert-error mb-4">
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <Input
            label="Title"
            name="title"
            required
            defaultValue={link.title}
          />

          <Input
            label="URL"
            name="url"
            type="url"
            required
            defaultValue={link.url}
          />

          <div className="form-control w-full">
            <label className="label">
              <span className="label-text">Link Type</span>
            </label>
            <select
              name="type"
              className="select select-bordered w-full"
              defaultValue={link.type}
            >
              <option value="social">Social Media</option>
              <option value="spotify">Spotify</option>
              <option value="custom">Custom Link</option>
            </select>
          </div>

          <Input
            label="Icon (optional)"
            name="icon"
            defaultValue={link.icon}
          />

          <div className="form-control">
            <label className="label cursor-pointer">
              <span className="label-text">Active</span>
              <input
                type="checkbox"
                name="isActive"
                className="toggle toggle-primary"
                defaultChecked={link.isActive}
              />
            </label>
          </div>

          <div className="flex gap-4 pt-4">
            <Button
              type="submit"
              className="flex-1"
              loading={saving}
            >
              Save Changes
            </Button>
            <Button
              type="button"
              variant="outline"
              className="btn-error"
              onClick={handleDelete}
            >
              Delete
            </Button>
          </div>
        </form>
      </div>
    </Layout>
  );
}