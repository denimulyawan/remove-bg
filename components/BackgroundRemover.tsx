'use client';

import { useState, useRef, useCallback } from 'react';

type Status = 'idle' | 'processing' | 'done' | 'error';

type RemoveBackgroundFn = (
  file: File | Blob | string,
  config?: {
    progress?: (key: string, current: number, total: number) => void;
  }
) => Promise<Blob>;

const CDN_URL =
  'https://cdn.jsdelivr.net/npm/@imgly/background-removal@1.5.5/dist/index.mjs';

export default function BackgroundRemover() {
  const [original, setOriginal] = useState<string | null>(null);
  const [result, setResult] = useState<string | null>(null);
  const [status, setStatus] = useState<Status>('idle');
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const reset = () => {
    setOriginal(null);
    setResult(null);
    setStatus('idle');
    setProgress(0);
    setError(null);
  };

  const handleFile = useCallback(async (file: File) => {
    if (!file.type.startsWith('image/')) {
      setError('File harus berupa gambar (JPG, PNG, WEBP).');
      setStatus('error');
      return;
    }

    setError(null);
    setResult(null);
    setProgress(0);
    setOriginal(URL.createObjectURL(file));
    setStatus('processing');

    try {
      // Pakai Function constructor agar TypeScript tidak memeriksa URL CDN
      const dynamicImport = new Function('url', 'return import(url)') as (
        url: string
      ) => Promise<{ removeBackground: RemoveBackgroundFn }>;

      const mod = await dynamicImport(CDN_URL);
      const removeBackground = mod.removeBackground;

      const blob = await removeBackground(file, {
        progress: (_key: string, current: number, total: number) => {
          if (total > 0) {
            setProgress(Math.round((current / total) * 100));
          }
        },
      });

      setResult(URL.createObjectURL(blob));
      setStatus('done');
    } catch (e) {
      console.error(e);
      setError('Gagal memproses gambar. Coba lagi atau gunakan gambar lain.');
      setStatus('error');
    }
  }, []);

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  };

  const download = () => {
    if (!result) return;
    const a = document.createElement('a');
    a.href = result;
    a.download = 'removed-background.png';
    a.click();
  };

  return (
    <div className="w-full">
      {status === 'idle' && (
        <div
          onDrop={onDrop}
          onDragOver={(e) => e.preventDefault()}
          onClick={() => inputRef.current?.click()}
          className="border-2 border-dashed border-zinc-300 dark:border-zinc-700 rounded-3xl p-10 md:p-16 text-center cursor-pointer hover:border-zinc-500 dark:hover:border-zinc-400 transition-colors bg-white/60 dark:bg-zinc-900/60 backdrop-blur"
        >
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleFile(file);
              e.target.value = '';
            }}
          />
          <div className="mx-auto w-14 h-14 rounded-2xl bg-zinc-900 dark:bg-white flex items-center justify-center mb-5">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="text-white dark:text-zinc-900"
            >
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="17 8 12 3 7 8" />
              <line x1="12" y1="3" x2="12" y2="15" />
            </svg>
          </div>
          <p className="text-lg font-medium text-zinc-800 dark:text-zinc-100">
            Klik atau drag gambar ke sini
          </p>
          <p className="text-sm text-zinc-500 mt-2">
            JPG, PNG, WEBP · Diproses di browser kamu
          </p>
        </div>
      )}

      {status === 'processing' && (
        <div className="border border-zinc-200 dark:border-zinc-800 rounded-3xl p-10 md:p-16 text-center bg-white/60 dark:bg-zinc-900/60 backdrop-blur">
          <p className="text-zinc-700 dark:text-zinc-200 font-medium">
            Memproses gambar...
          </p>
          <div className="w-full max-w-md mx-auto h-2 bg-zinc-200 dark:bg-zinc-800 rounded-full overflow-hidden mt-5">
            <div
              className="h-full bg-zinc-900 dark:bg-white transition-all duration-200"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="text-xs text-zinc-500 mt-3">{progress}%</p>
          <p className="text-xs text-zinc-400 mt-6 max-w-sm mx-auto">
            Pertama kali bisa memakan waktu lebih lama karena model diunduh ke
            browser kamu.
          </p>
        </div>
      )}

      {status === 'error' && (
        <div className="border border-red-200 dark:border-red-900 rounded-3xl p-10 text-center bg-red-50 dark:bg-red-950/40">
          <p className="text-red-600 dark:text-red-400 font-medium">{error}</p>
          <button
            onClick={reset}
            className="mt-5 px-5 py-2.5 rounded-xl bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 text-sm font-medium hover:opacity-90 transition"
          >
            Coba lagi
          </button>
        </div>
      )}

      {status === 'done' && original && result && (
        <div className="space-y-6">
          <div className="grid md:grid-cols-2 gap-5">
            <div className="rounded-3xl overflow-hidden bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-4">
              <p className="text-xs uppercase tracking-wider text-zinc-500 mb-3">
                Original
              </p>
              <div className="rounded-2xl overflow-hidden bg-zinc-100 dark:bg-zinc-800">
                <img
                  src={original}
                  alt="Original"
                  className="w-full h-auto block"
                />
              </div>
            </div>

            <div className="rounded-3xl overflow-hidden bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-4">
              <p className="text-xs uppercase tracking-wider text-zinc-500 mb-3">
                Result
              </p>
              <div className="rounded-2xl overflow-hidden checkerboard">
                <img
                  src={result}
                  alt="Result"
                  className="w-full h-auto block"
                />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 justify-center">
            <button
              onClick={download}
              className="px-6 py-3 rounded-xl bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 font-medium hover:opacity-90 transition"
            >
              Download PNG
            </button>
            <button
              onClick={() => inputRef.current?.click()}
              className="px-6 py-3 rounded-xl border border-zinc-300 dark:border-zinc-700 font-medium hover:bg-zinc-100 dark:hover:bg-zinc-900 transition"
            >
              Ganti Gambar
            </button>
            <button
              onClick={reset}
              className="px-6 py-3 rounded-xl border border-zinc-300 dark:border-zinc-700 font-medium hover:bg-zinc-100 dark:hover:bg-zinc-900 transition"
            >
              Ulangi
            </button>
          </div>
        </div>
      )}
    </div>
  );
}