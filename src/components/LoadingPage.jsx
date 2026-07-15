import { Hotel } from 'lucide-react';

export default function LoadingPage() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center animate-pulse">
          <Hotel className="w-7 h-7 text-white" />
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce [animation-delay:-0.3s]" />
          <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce [animation-delay:-0.15s]" />
          <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce" />
        </div>
        <p className="text-sm text-slate-400 dark:text-slate-500 font-medium">
          Loading Grand Prestige...
        </p>
      </div>
    </div>
  );
}
