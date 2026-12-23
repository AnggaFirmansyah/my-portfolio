import { Amatic_SC, Raleway } from 'next/font/google';
import './globals.css';

const display = Amatic_SC({ subsets: ['latin'], weight: '700', variable: '--font-display' });
const body = Raleway({ subsets: ['latin'], variable: '--font-body' });

export const metadata = {
  title: 'Angga Firmansyah · Software & AI Engineer',
  description: 'Drive around the portfolio of Angga Firmansyah: AI applications, full-stack web and Android.',
};

export default function Layout({ children }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`} suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
