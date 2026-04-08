'use client';

import { useState } from 'react';
import { FileText, Briefcase, Sparkles, Loader2, Copy, Check, ExternalLink } from 'lucide-react';

interface ResumeJson {
  profile?: { name?: string; email?: string; phone?: string; location?: string };
  summary?: string;
  experience?: Array<{
    title?: string;
    company?: string;
    startDate?: string;
    endDate?: string;
    bullets?: string[];
  }>;
  skills?: string[];
  education?: Array<{ degree?: string; school?: string; endDate?: string }>;
  [key: string]: any;
}

export default function Home() {
  const [resumeText, setResumeText] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [tailoredResume, setTailoredResume] = useState<ResumeJson | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  const handleTailor = async () => {
    setError('');
    setTailoredResume(null);

    if (!resumeText.trim() || !jobDescription.trim()) {
      setError('Please provide both your resume and the job description.');
      return;
    }

    // Parse resume as JSON or wrap as simple object
    let resumeJson: ResumeJson;
    try {
      resumeJson = JSON.parse(resumeText);
    } catch {
      resumeJson = {
        summary: resumeText,
        experience: [],
        skills: [],
        education: [],
      };
    }

    setLoading(true);
    try {
      const resp = await fetch('/api/tailor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ resumeJson, jobDescription }),
      });

      if (!resp.ok) {
        const data = await resp.json().catch(() => ({}));
        throw new Error(data.error || `API returned ${resp.status}`);
      }

      const result = await resp.json();
      setTailoredResume(result);
    } catch (e: any) {
      setError(e.message || 'Failed to tailor resume');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!tailoredResume) return;
    await navigator.clipboard.writeText(JSON.stringify(tailoredResume, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="bg-white border-b">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-blue-600" />
            <h1 className="text-xl font-bold">AI Resume Tailor</h1>
            <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-medium">
              Open Source
            </span>
          </div>
          <a
            href="https://workopia.io/pricing"
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1"
          >
            Get unlimited tailor at workopia.io <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </header>

      {/* Hero */}
      <div className="max-w-4xl mx-auto px-4 pt-12 pb-6 text-center">
        <h2 className="text-3xl font-bold mb-3">
          Tailor your resume to any job description
        </h2>
        <p className="text-gray-600 max-w-2xl mx-auto">
          Paste your resume and a job description. AI rewrites your bullets, skills, and summary
          to match ATS keywords — so your application gets past the filters.
        </p>
      </div>

      {/* Main UI */}
      <div className="max-w-6xl mx-auto px-4 pb-20">
        <div className="grid md:grid-cols-2 gap-6 mb-6">
          {/* Resume Input */}
          <div>
            <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
              <FileText className="w-4 h-4" />
              Your Resume (JSON or plain text)
            </label>
            <textarea
              value={resumeText}
              onChange={(e) => setResumeText(e.target.value)}
              placeholder={'Paste your resume here...\n\nJSON format preferred (e.g. { "summary": "...", "experience": [...], "skills": [...] })\n\nOr just paste plain text — we\'ll handle it.'}
              className="w-full h-72 border rounded-lg p-4 text-sm font-mono resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* JD Input */}
          <div>
            <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
              <Briefcase className="w-4 h-4" />
              Job Description
            </label>
            <textarea
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              placeholder="Paste the full job description here..."
              className="w-full h-72 border rounded-lg p-4 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* Tailor Button */}
        <div className="text-center mb-8">
          <button
            onClick={handleTailor}
            disabled={loading}
            className="bg-blue-600 text-white px-8 py-3 rounded-lg font-medium text-lg hover:bg-blue-700 transition disabled:opacity-50 flex items-center gap-2 mx-auto"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Tailoring...
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5" />
                Tailor Resume
              </>
            )}
          </button>
          {error && (
            <p className="text-red-500 text-sm mt-3">{error}</p>
          )}
        </div>

        {/* Result */}
        {tailoredResume && (
          <div className="bg-white border rounded-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Tailored Resume</h3>
              <button
                onClick={handleCopy}
                className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 transition"
              >
                {copied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                {copied ? 'Copied!' : 'Copy JSON'}
              </button>
            </div>

            {/* Rendered Preview */}
            <div className="space-y-4">
              {tailoredResume.profile?.name && (
                <h4 className="text-xl font-bold">{tailoredResume.profile.name}</h4>
              )}

              {tailoredResume.summary && (
                <div>
                  <h5 className="text-sm font-semibold text-gray-500 uppercase mb-1">Summary</h5>
                  <p className="text-sm text-gray-700">{tailoredResume.summary}</p>
                </div>
              )}

              {tailoredResume.experience && tailoredResume.experience.length > 0 && (
                <div>
                  <h5 className="text-sm font-semibold text-gray-500 uppercase mb-2">Experience</h5>
                  {tailoredResume.experience.map((exp, i) => (
                    <div key={i} className="mb-3">
                      <div className="font-medium text-sm">
                        {exp.title} at {exp.company}
                      </div>
                      <div className="text-xs text-gray-400 mb-1">
                        {exp.startDate} - {exp.endDate || 'Present'}
                      </div>
                      {exp.bullets && (
                        <ul className="list-disc list-inside text-sm text-gray-600 space-y-0.5">
                          {exp.bullets.map((b, j) => (
                            <li key={j}>{b}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {tailoredResume.skills && tailoredResume.skills.length > 0 && (
                <div>
                  <h5 className="text-sm font-semibold text-gray-500 uppercase mb-1">Skills</h5>
                  <div className="flex flex-wrap gap-1.5">
                    {tailoredResume.skills.map((s, i) => (
                      <span key={i} className="text-xs bg-blue-50 text-blue-700 px-2 py-0.5 rounded">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Raw JSON */}
            <details className="mt-6">
              <summary className="text-sm text-gray-400 cursor-pointer hover:text-gray-600">
                View raw JSON
              </summary>
              <pre className="mt-2 bg-gray-50 rounded p-4 text-xs overflow-x-auto max-h-96">
                {JSON.stringify(tailoredResume, null, 2)}
              </pre>
            </details>
          </div>
        )}
      </div>

      {/* Footer */}
      <footer className="bg-white border-t py-8">
        <div className="max-w-4xl mx-auto px-4 text-center text-sm text-gray-500">
          <p>
            Powered by{' '}
            <a href="https://workopia.io" className="text-blue-600 hover:underline" target="_blank" rel="noopener noreferrer">
              Workopia
            </a>
            {' '}— AI job search, resume builder, and career advice via MCP.
          </p>
          <p className="mt-1">
            Want unlimited tailoring + cover letters + ATS scoring?{' '}
            <a href="https://workopia.io/pricing" className="text-blue-600 hover:underline" target="_blank" rel="noopener noreferrer">
              Get Workopia Premium
            </a>
          </p>
          <p className="mt-3 text-xs text-gray-400">
            MIT License. Self-hosted version uses your own OpenAI API key.
          </p>
        </div>
      </footer>
    </div>
  );
}
