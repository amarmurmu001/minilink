'use client';

import { FormEvent, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Layout from '@/components/Layout';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import ImageUploader from '@/components/ImageUploader';

interface UserProfile {
  name: string;
  username: string;
  bio?: string;
  profilePicture?: string;
  theme: 'soft-pastel' | 'dark-mode' | 'neon-vibe' | 'minimal-white';
  analytics: {
    visits: number;
    lastVisited?: string;
  };
}

export default function SettingsPage() {
  const router = useRouter();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    // Fetch user profile
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/login');
      return;
    }

    fetch('/api/profile', {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then((res) => {
        if (!res.ok) throw new Error('Failed to fetch profile');
        return res.json();
      })
      .then((data) => setProfile(data.user))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [router]);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setSaving(true);

    const formData = new FormData(e.currentTarget);
    const data = {
      name: formData.get('name'),
      bio: formData.get('bio'),
      theme: formData.get('theme'),
    };

    try {
      const token = localStorage.getItem('token');
      if (!token) throw new Error('Authentication required');

      const res = await fetch('/api/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || 'Failed to update profile');
      }

      const updated = await res.json();
      setProfile(updated.user);
      alert('Profile updated successfully!');
    } catch (error: any) {
      setError(error.message);
    } finally {
      setSaving(false);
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

  if (!profile) {
    return (
      <Layout>
        <div className="text-center py-16">
          <h2 className="text-2xl font-bold mb-4">Profile not found</h2>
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
        <h1 className="text-3xl font-bold mb-8">Settings</h1>

        {error && (
          <div className="alert alert-error mb-4">
            <span>{error}</span>
          </div>
        )}

        <div className="card bg-base-200 shadow-lg">
          <div className="card-body">
            <h2 className="card-title text-primary">Profile Picture</h2>
            <ImageUploader
              defaultImage={profile.profilePicture}
              onUpload={(url) => setProfile({ ...profile, profilePicture: url })}
              onError={setError}
              className="w-32 h-32"
            />
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6 mt-8">
          <div className="grid gap-6 md:grid-cols-2">
            <Input
              label="Full Name"
              name="name"
              required
              value={profile.name}
              onChange={(e) => setProfile({ ...profile, name: e.target.value })}
            />

            <Input
              label="Username"
              name="username"
              value={profile.username}
              disabled
            />
          </div>

          <div className="form-control w-full">
            <label className="label">
              <span className="label-text font-medium">Bio</span>
            </label>
            <textarea
              name="bio"
              className="textarea textarea-bordered h-24 focus:textarea-primary"
              value={profile.bio || ''}
              onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
              placeholder="Tell visitors about yourself..."
            />
          </div>

          <div className="form-control w-full">
            <label className="label">
              <span className="label-text font-medium">Profile Theme</span>
            </label>
            <select
              name="theme"
              className="select select-bordered w-full focus:select-primary"
              value={profile.theme}
              onChange={(e) => setProfile({
                ...profile,
                theme: e.target.value as UserProfile['theme'],
              })}
            >
              <option value="minimal-white">Minimal White</option>
              <option value="dark-mode">Dark Mode</option>
              <option value="soft-pastel">Soft Pastel</option>
              <option value="neon-vibe">Neon Vibe</option>
            </select>
          </div>

          <div className="card bg-base-200 shadow-lg mt-8">
            <div className="card-body">
              <h2 className="card-title text-primary">Analytics</h2>
              <div className="stats stats-vertical lg:stats-horizontal bg-base-100 shadow">
                <div className="stat">
                  <div className="stat-title font-medium">Total Visits</div>
                  <div className="stat-value text-primary">{profile.analytics.visits}</div>
                </div>
                {profile.analytics.lastVisited && (
                  <div className="stat">
                    <div className="stat-title font-medium">Last Visit</div>
                    <div className="stat-value text-primary">
                      {new Date(profile.analytics.lastVisited).toLocaleDateString()}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="pt-4">
            <Button
              type="submit"
              className="w-full"
              loading={saving}
            >
              Save Changes
            </Button>
          </div>
        </form>
      </div>
    </Layout>
  );
}