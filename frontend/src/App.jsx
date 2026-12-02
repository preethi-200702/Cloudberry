import { Sparkles } from 'lucide-react';

function App() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-pink-50 via-purple-50 to-sky-50 p-6">
      <div className="max-w-md w-full rounded-3xl bg-white/90 p-8 text-center shadow-lg border border-pink-100">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-pink-100 text-pink-600">
          <Sparkles className="h-7 w-7" />
        </div>
        <h1 className="text-2xl font-bold text-slate-800">Cloudberry</h1>
        <p className="mt-2 text-sm text-slate-600">
          Initial frontend setup is ready with React, Vite, Tailwind CSS, and Lucide icons.
        </p>
      </div>
    </div>
  );
}

export default App;
