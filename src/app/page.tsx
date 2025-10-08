'use client';

import { useEffect, useState } from 'react';
import Button from '@/components/ui/Button';
import { useRouter } from 'next/navigation';

export default function Home() {
  const router = useRouter();
  const [demoLinks] = useState([
    { title: 'Instagram', url: '#', icon: '📸' },
    { title: 'Twitter', url: '#', icon: '🐦' },
    { title: 'My Blog', url: '#', icon: '✍️' },
    { title: 'Spotify Playlist', url: '#', icon: '🎵' },
  ]);

  // Check if user is already logged in
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      router.push('/dashboard');
    }
  }, [router]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-base-200 to-base-100">
      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-16">
          <h1 className="text-5xl font-bold mb-4">
            Your Digital Personality in One Page
          </h1>
          <p className="text-xl text-base-content/80 mb-8">
            Create a beautiful link hub for all your online content
          </p>
          <div className="flex gap-4 justify-center">
            <Button
              variant="primary"
              size="lg"
              onClick={() => router.push('/register')}
            >
              Get Started Free
            </Button>
            <Button
              variant="outline"
              size="lg"
              onClick={() => router.push('/login')}
            >
              Login
            </Button>
          </div>
        </div>

        {/* Demo Section */}
        <div className="max-w-md mx-auto bg-base-100 rounded-lg shadow-xl p-8">
          <div className="flex flex-col items-center mb-8">
            <div className="w-24 h-24 rounded-full bg-primary/20 flex items-center justify-center text-4xl mb-4">
              👋
            </div>
            <h2 className="text-2xl font-bold">Demo Profile</h2>
            <p className="text-base-content/60">@demouser</p>
          </div>

          <div className="space-y-4">
            {demoLinks.map((link, index) => (
              <a
                key={index}
                href={link.url}
                className="btn btn-outline w-full normal-case text-lg"
              >
                <span className="mr-2">{link.icon}</span>
                {link.title}
              </a>
            ))}
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="bg-base-200 py-16">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">
            Everything You Need
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <FeatureCard
              icon="🎨"
              title="Beautiful Themes"
              description="Choose from multiple themes to match your style"
            />
            <FeatureCard
              icon="📊"
              title="Analytics"
              description="Track visits and engagement on your page"
            />
            <FeatureCard
              icon="🔗"
              title="Custom Links"
              description="Add any type of link with custom icons"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: string;
  title: string;
  description: string;
}) {
  return (
    <div className="card bg-base-100 shadow-xl">
      <div className="card-body text-center">
        <div className="text-4xl mb-4">{icon}</div>
        <h3 className="card-title justify-center">{title}</h3>
        <p>{description}</p>
      </div>
    </div>
  );
}

