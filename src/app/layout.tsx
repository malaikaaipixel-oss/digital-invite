import type { Metadata } from 'next';
import localFont from 'next/font/local';
import './globals.css';

const inter = localFont({
  src: '../fonts/inter-latin-var.woff2',
  variable: '--font-inter',
  display: 'swap',
  weight: '100 900',
});

const spaceGrotesk = localFont({
  src: '../fonts/space-grotesk-latin-var.woff2',
  variable: '--font-space-grotesk',
  display: 'swap',
  weight: '300 700',
});

export const metadata: Metadata = {
  title: 'Digital Invite',
  description: 'Create beautiful birthday and wedding invitations. Manage guests, track RSVPs, and send invitations effortlessly.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${spaceGrotesk.variable}`}>
      <body className="min-h-screen bg-paper text-ink font-sans antialiased">
        {children}
      </body>
    </html>
  );
}
