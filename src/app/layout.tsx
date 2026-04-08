import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Workopia Tailor — AI Resume Tailoring for Any Job Description',
  description:
    'Free, open-source AI tool that tailors your resume to match any job description. ATS keyword optimization, skill matching, and bullet rewriting powered by GPT.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-gray-50 text-gray-900 antialiased">{children}</body>
    </html>
  );
}
