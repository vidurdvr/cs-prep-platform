import Link from 'next/link';

export default function Home() {
  return (
    <div className="page-center" style={{ flexDirection: 'column', textAlign: 'center' }}>
      <h1 style={{ fontSize: '3.5rem', fontWeight: '800', marginBottom: '1.5rem', lineHeight: '1.1' }}>
        Master Your <br />
        <span style={{ color: 'var(--color-primary)' }}>CS Interviews</span>
      </h1>

      <p style={{ fontSize: '1.25rem', color: 'var(--text-secondary)', maxWidth: '600px', marginBottom: '2.5rem' }}>
        A comprehensive platform to practice MCQs, reasoning, and technical concepts for exams and interviews.
      </p>

      <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
        <Link href="/login" className="btn btn-primary" style={{ padding: '0.9rem 2rem', fontSize: '1.1rem' }}>
          Get Started
        </Link>
        <Link href="/register" className="btn" style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)' }}>
          Create Account
        </Link>
      </div>
    </div>
  );
}
