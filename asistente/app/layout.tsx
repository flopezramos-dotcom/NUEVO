import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Asistente de Despachos Comisorios',
  description: 'Registra despachos comisorios en la base de datos de la Comisaría de Familia de Cartagena',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body className="antialiased">{children}</body>
    </html>
  );
}
