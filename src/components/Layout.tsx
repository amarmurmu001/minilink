"use client";
import { ReactNode } from 'react';
import ThemeToggle from './ThemeToggle';
import NavLinksClient from './NavLinksClient';

interface LayoutProps {
  children: ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  return (
    <div className="min-h-screen bg-base-100 text-base-content">
      <header className="navbar bg-base-200 shadow-md">
        <div className="navbar-start">
          <a href="/" className="text-2xl font-bold text-primary hover:text-primary-focus transition-colors">
            MiniLink
          </a>
        </div>
        <div className="navbar-center">
          <ThemeToggle />
        </div>
        <div className="navbar-end">
          <NavLinksClient />
        </div>
      </header>
      <main className="container mx-auto px-4 py-8">{children}</main>
      <footer className="footer footer-center p-6 bg-base-200 text-base-content border-t">
        <div>
          <p className="font-medium">© 2025 MiniLink - Your Digital Personality in One Page</p>
        </div>
      </footer>
    </div>
  );
}
