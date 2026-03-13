'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function ResultPage({ params }: { params: { id: string } }) {
    const router = useRouter();
    const testId = params.id;
    const [test, setTest] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchResult();
    }, [testId]);

    const fetchResult = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`/api/tests/${testId}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (!res.ok) throw new Error('Failed to load result');

            const data = await res.json();
            setTest(data.test);
        } catch (e) {
            console.error(e);
            alert('Error loading result');
        } finally {
            setLoading(false);
        }
    };

    if (loading || !test) return <div className="page-center">Loading Results...</div>;

    const scorePercentage = Math.round((test.score || 0) / test.total * 100);
    // Need to know correct/incorrect counts. 
    // We can derive from questions array if we exposed 'isCorrect' or 'userAnswerIndex' vs 'correctOptionIndex'
    // GET /api/tests/[id] needs to return correct answer details IF status is COMPLETED.
    // I need to ensure my API implemented previously does this.
    // Checking previous implementation of GET /api/tests/[id]... 
    // It hides correct option "if isActive". Active = STARTED.
    // So if status is COMPLETED, it WILL return fields.
    // But wait, the previous code had:
    // "correctOptionIndex: isActive ? undefined : q.correctOptionIndex,"
    // So yes, it returns it if COMPLETED.
    // And it returns 'options' as array.

    // Also need "explanation". Previous code:
    // "explanation: isActive ? undefined : q.explanation,"
    // Perfect.

    return (
        <div className="container" style={{ padding: '2rem 1rem', maxWidth: '800px' }}>
            <header style={{ textAlign: 'center', marginBottom: '3rem' }}>
                <h1 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '1rem' }}>Test Results</h1>
                <div style={{
                    display: 'inline-flex', flexDirection: 'column', alignItems: 'center',
                    background: 'var(--bg-surface)', padding: '2rem', borderRadius: '50%',
                    width: '180px', height: '180px', justifyContent: 'center',
                    boxShadow: 'var(--shadow-lg)', border: `4px solid ${scorePercentage >= 70 ? 'var(--color-success)' : scorePercentage >= 40 ? 'var(--color-primary)' : 'var(--color-error)'}`
                }}>
                    <span style={{ fontSize: '3rem', fontWeight: '800' }}>{scorePercentage}%</span>
                    <span style={{ color: 'var(--text-secondary)' }}>{test.score} / {test.total}</span>
                </div>
            </header>

            <div className="mb-6" style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
                <Link href="/dashboard" className="btn btn-primary">Take Another Test</Link>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                {test.questions.map((q: any, idx: number) => {
                    const isCorrect = q.userAnswerIndex === q.correctOptionIndex;
                    return (
                        <div key={q.id} className="card" style={{
                            borderLeft: `5px solid ${isCorrect ? 'var(--color-success)' : 'var(--color-error)'}`
                        }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                                <span style={{ fontWeight: 'bold', color: 'var(--text-secondary)' }}>Question {idx + 1}</span>
                                <span style={{
                                    fontWeight: 'bold',
                                    color: isCorrect ? 'var(--color-success)' : 'var(--color-error)'
                                }}>
                                    {isCorrect ? 'Correct' : 'Incorrect'}
                                </span>
                            </div>

                            <h3 className="mb-4" style={{ fontSize: '1.1rem' }}>{q.text}</h3>

                            <div className="mb-4" style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                {q.options.map((opt: string, optIdx: number) => {
                                    const isSelected = q.userAnswerIndex === optIdx;
                                    const isAnswer = q.correctOptionIndex === optIdx;

                                    let bg = 'transparent';
                                    let color = 'inherit';
                                    let border = '1px solid var(--border-color)';

                                    if (isAnswer) {
                                        bg = 'rgba(16, 185, 129, 0.1)';
                                        border = '1px solid var(--color-success)';
                                        color = 'var(--text-primary)';
                                    }
                                    if (isSelected && !isAnswer) {
                                        bg = 'rgba(239, 68, 68, 0.1)';
                                        border = '1px solid var(--color-error)';
                                    }

                                    return (
                                        <div key={optIdx} style={{
                                            padding: '0.75rem 1rem', borderRadius: 'var(--radius-md)',
                                            background: bg, border: border, color: color,
                                            fontWeight: isAnswer || isSelected ? '500' : 'normal',
                                            display: 'flex', justifyContent: 'space-between'
                                        }}>
                                            <span>{String.fromCharCode(65 + optIdx)}. {opt}</span>
                                            {isAnswer && <span style={{ color: 'var(--color-success)' }}>✓</span>}
                                            {isSelected && !isAnswer && <span style={{ color: 'var(--color-error)' }}>✗</span>}
                                        </div>
                                    );
                                })}
                            </div>

                            <div style={{ background: 'var(--bg-secondary)', padding: '1rem', borderRadius: 'var(--radius-md)', fontSize: '0.95rem' }}>
                                <strong>Explanation:</strong> {q.explanation}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
