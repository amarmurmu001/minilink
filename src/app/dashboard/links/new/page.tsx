'use client';

import { FormEvent, useState } from 'react';
import Layout from '@/components/Layout';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { useRouter } from 'next/navigation';

interface LinkFormData {
  title: string;
  url: string;
  type: 'social' | 'spotify' | 'custom';
  icon?: string;
}

export default function NewLinkPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const data: LinkFormData = {
      title: formData.get('title') as string,
      url: formData.get('url') as string,
      type: formData.get('type') as 'social' | 'spotify' | 'custom',
      icon: formData.get('icon') as string,
    };

    try {
      const res = await fetch('/api/links', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || 'Failed to create link');
      }

      router.push('/dashboard');
    } catch (error: any) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center gap-4 mb-8">
          <Button variant="ghost" onClick={() => router.back()}>
            ← Back
          </Button>
          <h1 className="text-3xl font-bold">Add New Link</h1>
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
            placeholder="e.g., My Instagram"
          />

          <Input
            label="URL"
            name="url"
            type="url"
            required
            placeholder="https://..."
          />

          <div className="form-control w-full">
            <label className="label">
              <span className="label-text">Link Type</span>
            </label>
            <select
              name="type"
              className="select select-bordered w-full"
              defaultValue="custom"
            >
              <option value="social">Social Media</option>
              <option value="spotify">Spotify</option>
              <option value="custom">Custom Link</option>
            </select>
          </div>

          <Input
            label="Icon (optional)"
            name="icon"
            placeholder="e.g., 📸"
          />

          <div className="pt-4">
            <Button
              type="submit"
              className="w-full"
              loading={loading}
            >
              Add Link
            </Button>
          </div>
        </form>
      </div>
    </Layout>
  );
}