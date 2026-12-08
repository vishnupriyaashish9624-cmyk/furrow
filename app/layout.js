import { Young_Serif, DM_Mono, Inter } from 'next/font/google';
import './globals.css';

const serif = Young_Serif({ subsets: ['latin'], weight: '400', variable: '--font-serif' });
const mono = DM_Mono({ subsets: ['latin'], weight: ['400', '500'], variable: '--font-mono' });
const sans = Inter({ subsets: ['latin'], variable: '--font-sans' });

export const metadata = {
  title: 'Furrow — Regenerative Farm Collective',
  description:
    'Furrow is a regenerative farm collective growing seasonal vegetables, grains, fruit and honey on six living fields — delivered from field to door in 48 hours.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${serif.variable} ${mono.variable} ${sans.variable}`}>
      <body>{children}</body>
    </html>
  );
}
