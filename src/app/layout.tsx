import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'AI Resume Tailor — Auto Tailor Resume to Any Job Description',
  description:
    'Free, open-source AI resume tailor. Automatically rewrite your resume to match any job description. ATS keyword optimization, skill matching, and bullet rewriting powered by GPT.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-gray-50 text-gray-900 antialiased">{children}</body>
    </html>
  );
}
