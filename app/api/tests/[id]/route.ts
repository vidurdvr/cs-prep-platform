import { NextResponse } from 'next/server';
import { prisma } from '../../../lib/prisma';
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

export async function GET(req: Request, { params }: { params: { id: string } }) {
    try {
        const user = await getUser(req);
        // Determine userId. For MVP, we trust the token.
        // Ideally we check if Test belongs to User.

        // In Next.js App Router, params are async in latest versions, but sync in others.
        // We'll await params if needed or treat as object. 
        // Types say { params: { id: string } }.
        const id = params.id;

        const test = await prisma.test.findUnique({
            where: { id },
            include: {
                results: {
                    include: {
                        question: true
                    }
                }
            }
        });

        if (!test) {
            return NextResponse.json({ error: 'Test not found' }, { status: 404 });
        }

        if (user && test.userId !== user.userId) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
        }

        // Format response
        // We shouldn't send 'isCorrect' or 'explanation' if the test is IN_PROGRESS (STARTED).
        // But for MVP simplicity, we might send options.
        // We definitely hide 'correctOptionIndex' and 'explanation' if status is STARTED.

        const isActive = test.status === 'STARTED';

        const questions = test.results.map(r => {
            const q = r.question;
            const opts = JSON.parse(q.options); // Parse JSON string

            return {
                id: q.id,
                text: q.text,
                options: opts,
                // Hide correct answer if active
                // correctOptionIndex: isActive ? undefined : q.correctOptionIndex,
                // explanation: isActive ? undefined : q.explanation,
                userAnswerIndex: r.userAnswerIndex,
                questionId: q.id,
                resultId: r.id
            };
        });

        return NextResponse.json({
            test: {
                id: test.id,
                status: test.status,
                total: test.total,
                questions
            }
        });

    } catch (error) {
        console.error('Fetch test error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
