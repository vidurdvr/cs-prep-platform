'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function DashboardPage() {
    const router = useRouter();
    const [user, setUser] = useState<{ email: string } | null>(null);
    const [config, setConfig] = useState({
        subject: 'DSA',
        language: 'All',
        topic: 'All',
        difficulty: 'Intermediate',
        count: 10
    });

    useEffect(() => {
        const token = localStorage.getItem('token');
        const userData = localStorage.getItem('user');

        if (!token || !userData) {
            router.push('/login');
        } else {
            setUser(JSON.parse(userData));
        }
    }, [router]);

    const handleStartTest = () => {
        // Generate a temporary test ID locally or call API to create test session
        // For now, we will navigate to a test config confirmation or just start.
        // Let's call API to create a test -> redirect to /test/[id]

        // MVP: Navigate to test page with query params or create test via API first.
        // API creation is better.
        createTestSession();
    };

    const createTestSession = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await fetch('/api/tests', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(config)
            });

            if (!res.ok) throw new Error('Failed to create test');

            const data = await res.json();
            router.push(`/test/${data.testId}`);
        } catch (e) {
            console.error(e);
            alert('Failed to start test');
        }
    };

    if (!user) return null;

    return (
        <div className="container" style={{ padding: '2rem 1rem' }}>
            <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3rem' }}>
                <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>Dashboard</h1>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <a href="/progress" className="btn" style={{ fontSize: '0.9rem', border: 'none', background: 'transparent' }}>My Progress</a>
                    <span style={{ color: 'var(--text-secondary)' }}>{user.email}</span>
                    <button
                        onClick={() => { localStorage.clear(); router.push('/login'); }}
                        className="btn"
                        style={{ padding: '0.5rem 1rem', fontSize: '0.9rem', border: '1px solid var(--border-color)' }}
                    >
                        Logout
                    </button>
                </div>
            </header>

            <main>
                <div className="card" style={{ maxWidth: '600px', margin: '0 auto' }}>
                    <h2 className="mb-6" style={{ fontSize: '1.25rem', fontWeight: '600' }}>Configure New Test</h2>

                    <div className="mb-4">
                        <label className="mb-4" style={{ display: 'block', fontWeight: '500' }}>Subject</label>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.5rem' }}>
                            {['DSA', 'DBMS', 'OS', 'Networks', 'OOP'].map(sub => (
                                <button
                                    key={sub}
                                    className="btn"
                                    style={{
                                        border: '1px solid var(--border-color)',
                                        background: config.subject === sub ? 'var(--color-primary)' : 'transparent',
                                        color: config.subject === sub ? 'white' : 'var(--text-primary)',
                                        justifyContent: 'flex-start'
                                    }}
                                    onClick={() => setConfig({ ...config, subject: sub })}
                                >
                                    {sub}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="mb-4">
                        <label className="mb-4" style={{ display: 'block', fontWeight: '500' }}>Programming Language</label>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.5rem' }}>
                            {['All', 'Python', 'Java', 'C++', 'JavaScript'].map(lang => (
                                <button
                                    key={lang}
                                    className="btn"
                                    style={{
                                        border: '1px solid var(--border-color)',
                                        background: config.language === lang ? 'var(--color-primary)' : 'transparent',
                                        color: config.language === lang ? 'white' : 'var(--text-primary)',
                                        justifyContent: 'center',
                                        fontSize: '0.9rem'
                                    }}
                                    onClick={() => setConfig({ ...config, language: lang })}
                                >
                                    {lang}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="mb-4">
                        <label className="mb-4" style={{ display: 'block', fontWeight: '500' }}>Difficulty</label>
                        <select
                            className="input-field"
                            value={config.difficulty}
                            onChange={(e) => setConfig({ ...config, difficulty: e.target.value })}
                        >
                            <option>Basics</option>
                            <option>Intermediate</option>
                            <option>Expert</option>
                        </select>
                    </div>

                    <div className="mb-6">
                        <label className="mb-4" style={{ display: 'block', fontWeight: '500' }}>Number of Questions</label>
                        <input
                            type="number"
                            className="input-field"
                            value={config.count}
                            onChange={(e) => setConfig({ ...config, count: Number(e.target.value) })}
                            min={5}
                            max={50}
                        />
                    </div>

                    <button
                        className="btn btn-primary"
                        style={{ width: '100%' }}
                        onClick={handleStartTest}
                    >
                        Start Test
                    </button>
                </div>
            </main>
        </div>
    );
}
