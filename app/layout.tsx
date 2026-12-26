import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Remove Background — Gratis di Browser',
  description:
    'Hapus background gambar langsung di browser. Tanpa upload ke server, gratis, dan cepat.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id">
      <body className="antialiased">{children}</body>
    </html>
  );
}