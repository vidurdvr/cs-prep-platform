import { NextResponse } from 'next/server';
import { prisma } from '../../lib/prisma';
import { sign, verify } from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-key-change-me';

// Helper to get user from token
async function getUser(req: Request) {
    // Check header or cookie
    // For MVP, we'll assume Authorization header logic or just parse body if passed (insecure).
    // Better: Parse cookie or header.
    // We'll rely on the header 'Authorization: Bearer <token>' sent from client.

    const authHeader = req.headers.get('authorization');
    if (!authHeader) return null;

    const token = authHeader.split(' ')[1];
    try {
        const decoded = verify(token, JWT_SECRET) as any;
        return decoded;
    } catch (e) {
        return null;
    }
}

export async function POST(req: Request) {
    try {
        const user = await getUser(req);
        if (!user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { subject, difficulty, count, language } = await req.json();

        // 1. Fetch matching questions
        // Since we need random selection, we'll fetch IDs first or all matching (if small DB).
        // Given the seed size is small, we fetch all matching.

        const where = {
            subject,
            ...(difficulty && difficulty !== 'All' ? { difficulty } : {}),
            ...(language && language !== 'All' ? { language } : {}),
        };

        const allQuestions = await prisma.question.findMany({
            where,
            select: { id: true }
        });

        if (allQuestions.length === 0) {
            return NextResponse.json({ error: 'No questions found for criteria' }, { status: 404 });
        }

        // Shuffle
        const shuffled = allQuestions.sort(() => 0.5 - Math.random());
        const selected = shuffled.slice(0, count || 10);

        // 2. Create Test
        const test = await prisma.test.create({
            data: {
                userId: user.userId,
                config: JSON.stringify({ subject, difficulty, count: selected.length, language }),
                total: selected.length,
                status: 'STARTED',
                results: {
                    create: selected.map(q => ({
                        userId: user.userId, // Required by our schema relation
                        questionId: q.id,
                        userAnswerIndex: -1, // -1 indicates not answered
                        isCorrect: false
                    }))
                }
            },
            include: {
                results: true // Return results so client has question IDs (API response might just want Test ID)
            }
        });

        return NextResponse.json({ testId: test.id });

    } catch (error) {
        console.error('Create test error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
