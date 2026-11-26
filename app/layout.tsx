import type { Metadata } from 'next';
import { Manrope, Plus_Jakarta_Sans, IBM_Plex_Mono } from 'next/font/google';
import './globals.css';

const manrope = Manrope({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-manrope',
  display: 'swap',
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-jakarta',
  display: 'swap',
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-plex-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'OrthoIntel AI — Intelligent Orthopedic Decision Support',
  description:
    'Interactive clinical workstation prototype for orthopedic surgeons demonstrating simulated multimodal imaging review, femoral neck fracture assessment, differential diagnosis, and evidence-based treatment planning.',
  openGraph: {
    title: 'OrthoIntel AI — Intelligent Orthopedic Decision Support',
    description:
      'Interactive clinical workstation prototype for orthopedic surgeons demonstrating simulated multimodal imaging review and evidence-based treatment planning.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'OrthoIntel AI — Intelligent Orthopedic Decision Support',
    description:
      'Interactive clinical workstation prototype for orthopedic surgeons.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${manrope.variable} ${plusJakarta.variable} ${ibmPlexMono.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-screen bg-[#F5F7FA] text-[#172B4D] dark:bg-[#070F1C] dark:text-slate-100 transition-colors duration-200" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
