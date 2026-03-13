'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function TestPage({ params }: { params: { id: string } }) {
    const router = useRouter();
    const testId = params.id;
    const [test, setTest] = useState<any>(null);
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [answers, setAnswers] = useState<Record<string, number>>({}); // questionId -> optionIndex
    const [loading, setLoading] = useState(true);
    const [timeLeft, setTimeLeft] = useState(0); // in seconds

    useEffect(() => {
        fetchTest();
    }, [testId]);

    useEffect(() => {
        if (!test || test.status !== 'STARTED') return;

        // Simple timer: 60 seconds per question roughly?
        // Or just count up/down. Let's do 1 min per question total.
        if (timeLeft === 0 && test.questions) {
            setTimeLeft(test.questions.length * 60);
        }

        const timer = setInterval(() => {
            setTimeLeft((prev) => {
                if (prev <= 1) {
                    clearInterval(timer);
                    handleSubmit(); // Auto submit
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(timer);
    }, [test]);

    const fetchTest = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`/api/tests/${testId}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (!res.ok) throw new Error('Failed to load test');
            const data = await res.json();
            setTest(data.test);

            // Initialize answers from existing results if any (for resume capability - advanced)
            // For MVP, we start fresh or relying on local state.
        } catch (e) {
            console.error(e);
            alert('Error loading test');
            router.push('/dashboard');
        } finally {
            setLoading(false);
        }
    };

    const handleAnswer = (questionId: string, optionIndex: number) => {
        setAnswers(prev => ({ ...prev, [questionId]: optionIndex }));
    };

    const handleSubmit = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem('token');
            // Construct payload: map answers to resultIds
            // We need to send { answers: [{ questionId, answerIndex }] }

            const payload = {
                testId,
                answers: Object.entries(answers).map(([qId, idx]) => ({
                    questionId: qId,
                    userAnswerIndex: idx
                }))
            };

            const res = await fetch('/api/test/submit', { // We need to create this!
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(payload)
            });

            if (!res.ok) throw new Error('Submit failed');

            router.push(`/result/${testId}`);
        } catch (e) {
            console.error(e);
            alert('Failed to submit test');
            setLoading(false);
        }
    };

    if (loading || !test) return <div className="page-center">Loading Test...</div>;

    const currentQuestion = test.questions[currentQuestionIndex];
    const progress = ((currentQuestionIndex + 1) / test.questions.length) * 100;

    const formatTime = (s: number) => {
        const mins = Math.floor(s / 60);
        const secs = s % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    return (
        <div className="container" style={{ padding: '2rem 1rem', maxWidth: '800px' }}>
            {/* Header with Timer and Progress */}
            <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div>
                    <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Question {currentQuestionIndex + 1} / {test.questions.length}</span>
                    <div style={{ width: '200px', height: '6px', background: 'var(--bg-secondary)', borderRadius: '10px', marginTop: '0.5rem', overflow: 'hidden' }}>
                        <div style={{ width: `${progress}%`, height: '100%', background: 'var(--color-primary)', transition: 'width 0.3s ease' }}></div>
                    </div>
                </div>
                <div style={{ fontSize: '1.25rem', fontWeight: 'bold', fontFamily: 'monospace', color: timeLeft < 60 ? 'var(--color-error)' : 'inherit' }}>
                    {formatTime(timeLeft)}
                </div>
            </header>

            {/* Question Card */}
            <main className="card" style={{ padding: '3rem 2rem', minHeight: '400px', display: 'flex', flexDirection: 'column' }}>
                <h2 style={{ fontSize: '1.25rem', lineHeight: '1.6', marginBottom: '2rem' }}>
                    {currentQuestion.text}
                </h2>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    {currentQuestion.options.map((opt: string, idx: number) => (
                        <button
                            key={idx}
                            className="btn"
                            style={{
                                justifyContent: 'flex-start',
                                padding: '1rem',
                                border: answers[currentQuestion.id] === idx
                                    ? '2px solid var(--color-primary)'
                                    : '1px solid var(--border-color)',
                                background: answers[currentQuestion.id] === idx
                                    ? 'rgba(59, 130, 246, 0.05)'
                                    : 'transparent',
                                color: 'var(--text-primary)',
                                textAlign: 'left'
                            }}
                            onClick={() => handleAnswer(currentQuestion.id, idx)}
                        >
                            <span style={{
                                width: '28px', height: '28px',
                                border: '1px solid currentColor', borderRadius: '50%',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                marginRight: '1rem', flexShrink: 0,
                                background: answers[currentQuestion.id] === idx ? 'var(--color-primary)' : 'transparent',
                                color: answers[currentQuestion.id] === idx ? 'white' : 'currentColor'
                            }}>
                                {String.fromCharCode(65 + idx)}
                            </span>
                            {opt}
                        </button>
                    ))}
                </div>

                <div style={{ marginTop: 'auto', paddingTop: '2rem', display: 'flex', justifyContent: 'space-between' }}>
                    <button
                        className="btn"
                        style={{ border: '1px solid var(--border-color)' }}
                        onClick={() => setCurrentQuestionIndex(prev => Math.max(0, prev - 1))}
                        disabled={currentQuestionIndex === 0}
                    >
                        Previous
                    </button>

                    {currentQuestionIndex < test.questions.length - 1 ? (
                        <button
                            className="btn btn-primary"
                            onClick={() => setCurrentQuestionIndex(prev => prev + 1)}
                        >
                            Next
                        </button>
                    ) : (
                        <button
                            className="btn"
                            style={{ background: 'var(--color-success)', color: 'white' }}
                            onClick={handleSubmit}
                        >
                            Submit Test
                        </button>
                    )}
                </div>
            </main>
        </div>
    );
}
