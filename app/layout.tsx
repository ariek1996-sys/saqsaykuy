import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Saqsaykuy · Reservas',
  description: 'Restaurante Saqsaykuy - Cocina Peruana con Alma. Reservas de mesas y gastronomía criolla en Barranco, Lima.',
  icons: { icon: '/favicon.svg' }
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
