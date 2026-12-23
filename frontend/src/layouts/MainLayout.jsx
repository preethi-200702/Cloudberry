import { Outlet } from 'react-router-dom';
import { Cloud, Sparkles, Star } from 'lucide-react';
import Navbar from '../components/Navbar.jsx';
import Footer from '../components/Footer.jsx';

export default function MainLayout() {
  return (
    <div className="relative min-h-screen flex flex-col cb-page-bg overflow-x-hidden">
      {/* Subtle decorative pastel accents */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden z-0"
      >
        <Cloud
          className="cb-float absolute right-8 top-24 h-16 w-16 opacity-[0.08]"
          style={{ color: 'var(--cb-accent)' }}
        />
        <Sparkles
          className="cb-float absolute left-6 top-44 h-8 w-8 opacity-[0.10]"
          style={{ color: 'var(--cb-accent)', animationDelay: '1.5s' }}
        />
        <Star
          className="cb-float absolute right-14 bottom-28 h-7 w-7 opacity-[0.08]"
          style={{ color: 'var(--cb-accent)', animationDelay: '3s' }}
        />
      </div>

      <Navbar />
      <main className="relative z-10 flex-1 mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 cb-fade-in">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
