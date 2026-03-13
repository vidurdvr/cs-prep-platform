import { NextResponse } from 'next/server';
import { prisma } from '../../lib/prisma';
import { verify } from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-key-change-me';

async function getUser(req: Request) {
    const authHeader = req.headers.get('authorization');
    if (!authHeader) return null;
    const token = authHeader.split(' ')[1];
    try {
        return verify(token, JWT_SECRET) as any;
    } catch (e) {
        return null;
    }
}

export async function GET(req: Request) {
    try {
        const user = await getUser(req);
        if (!user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // 1. Fetch all completed tests for user
        const tests = await prisma.test.findMany({
            where: {
                userId: user.userId,
                status: 'COMPLETED'
            },
            include: {
                results: { // Needed for subject accuracy breakdown if config doesn't store it granularly
                    include: {
                        question: {
                            select: { subject: true }
                        }
                    }
                }
            },
            orderBy: { createdAt: 'desc' }
        });

        const totalTests = tests.length;
        if (totalTests === 0) {
            return NextResponse.json({
                stats: {
                    totalTests: 0,
                    averageScore: 0,
                    subjectAccuracy: {}
                },
                recentTests: []
            });
        }

        // 2. Calculate Stats
        const totalScorePercent = tests.reduce((acc, t) => acc + ((t.score || 0) / t.total), 0);
        const averageScore = Math.round((totalScorePercent / totalTests) * 100);

        // Subject Accuracy
        const subjectStats: Record<string, { correct: number, total: number }> = {};

        // We can rely on TestResult with Question subject
        // Or parse config subject if test is single subject.
        // Iterating results is more accurate if mixed tests allowed later.

        // Check first test just to see structure
        // If lots of data, this is heavy. For MVP it's fine.

        for (const test of tests) {
            for (const res of test.results) {
                const sub = res.question.subject;
                if (!subjectStats[sub]) subjectStats[sub] = { correct: 0, total: 0 };

                subjectStats[sub].total++;
                if (res.isCorrect) subjectStats[sub].correct++;
            }
        }

        const subjectAccuracy: Record<string, number> = {};
        for (const [sub, data] of Object.entries(subjectStats)) {
            subjectAccuracy[sub] = Math.round((data.correct / data.total) * 100);
        }

        const recentTests = tests.slice(0, 5).map(t => ({
            id: t.id,
            subject: JSON.parse(t.config).subject,
            score: t.score,
            total: t.total,
            date: t.createdAt
        }));

        return NextResponse.json({
            stats: {
                totalTests,
                averageScore,
                subjectAccuracy
            },
            recentTests
        });

    } catch (error) {
        console.error('Stats error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
