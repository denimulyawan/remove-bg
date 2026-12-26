import BackgroundRemover from '@/components/BackgroundRemover';

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-zinc-50 to-zinc-100 dark:from-zinc-950 dark:to-zinc-900 px-5 py-14 md:py-20">
      <div className="max-w-5xl mx-auto">
        <header className="text-center mb-10 md:mb-14">
          <span className="inline-block text-xs font-medium uppercase tracking-widest text-zinc-500 dark:text-zinc-400 mb-3">
            Image Tool
          </span>
          <h1 className="text-4xl md:text-6xl font-semibold tracking-tight text-zinc-900 dark:text-white">
            Remove Background
          </h1>
          <p className="text-zinc-500 dark:text-zinc-400 mt-4 text-base md:text-lg max-w-xl mx-auto">
            Hapus background gambar langsung di browser kamu. Gratis, cepat, dan
            tanpa upload ke server.
          </p>
        </header>

        <BackgroundRemover />

        <footer className="mt-16 text-center text-xs text-zinc-400 dark:text-zinc-600">
          Diproses 100% di perangkat kamu · Tidak ada gambar yang dikirim ke server
        </footer>
      </div>
    </main>
  );
}