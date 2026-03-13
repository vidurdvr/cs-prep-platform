'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

export default function ProgressPage() {
    const [stats, setStats] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchStats();
    }, []);

    const fetchStats = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await fetch('/api/user/stats', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (!res.ok) throw new Error('Failed to load stats');
            const data = await res.json();
            setStats(data);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div className="page-center">Loading Analytics...</div>;
    if (!stats) return <div className="page-center">Error loading data</div>;

    return (
        <div className="container" style={{ padding: '2rem 1rem' }}>
            <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3rem' }}>
                <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>Your Progress</h1>
                <Link href="/dashboard" className="btn" style={{ border: '1px solid var(--border-color)' }}>
                    Back to Dashboard
                </Link>
            </header>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem', marginBottom: '3rem' }}>
                <div className="card text-center">
                    <h3 style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '0.5rem' }}>Tests Taken</h3>
                    <div style={{ fontSize: '2.5rem', fontWeight: 'bold' }}>{stats.stats.totalTests}</div>
                </div>
                <div className="card text-center">
                    <h3 style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '0.5rem' }}>Average Score</h3>
                    <div style={{ fontSize: '2.5rem', fontWeight: 'bold', color: 'var(--color-primary)' }}>{stats.stats.averageScore}%</div>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
                <div className="card">
                    <h2 className="mb-4" style={{ fontSize: '1.25rem' }}>Subject Performance</h2>
                    <div>
                        {Object.entries(stats.stats.subjectAccuracy).map(([subject, acc]: [string, any]) => (
                            <div key={subject} className="mb-4">
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                                    <span>{subject}</span>
                                    <span style={{ fontWeight: 'bold' }}>{acc}%</span>
                                </div>
                                <div style={{ width: '100%', height: '8px', background: 'var(--bg-secondary)', borderRadius: '4px', overflow: 'hidden' }}>
                                    <div style={{
                                        width: `${acc}%`,
                                        height: '100%',
                                        background: acc >= 70 ? 'var(--color-success)' : acc >= 40 ? 'var(--color-primary)' : 'var(--color-error)'
                                    }}></div>
                                </div>
                            </div>
                        ))}
                        {Object.keys(stats.stats.subjectAccuracy).length === 0 && <p style={{ color: 'var(--text-secondary)' }}>No sufficient data yet.</p>}
                    </div>
                </div>

                <div className="card">
                    <h2 className="mb-4" style={{ fontSize: '1.25rem' }}>Recent Tests</h2>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        {stats.recentTests.map((t: any) => (
                            <div key={t.id} style={{
                                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                                padding: '1rem', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)'
                            }}>
                                <div>
                                    <div style={{ fontWeight: '500' }}>{t.subject}</div>
                                    <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{new Date(t.date).toLocaleDateString()}</div>
                                </div>
                                <div style={{ fontSize: '1.1rem', fontWeight: 'bold', color: 'var(--color-primary)' }}>
                                    {t.score} / {t.total}
                                </div>
                            </div>
                        ))}
                        {stats.recentTests.length === 0 && <p style={{ color: 'var(--text-secondary)' }}>No tests taken yet.</p>}
                    </div>
                </div>
            </div>
        </div>
    );
}
