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

export async function POST(req: Request) {
    try {
        const user = await getUser(req);
        if (!user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { testId, answers } = await req.json();

        if (!testId || !answers) {
            return NextResponse.json({ error: 'Invalid payload' }, { status: 400 });
        }

        // 1. Fetch Test and ensure it belongs to user
        const test = await prisma.test.findUnique({
            where: { id: testId },
            include: { results: { include: { question: true } } }
        });

        if (!test) {
            return NextResponse.json({ error: 'Test not found' }, { status: 404 });
        }

        if (test.userId !== user.userId) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
        }

        if (test.status === 'COMPLETED') {
            return NextResponse.json({ error: 'Test already completed' }, { status: 400 });
        }

        // 2. Calculate Score
        let score = 0;
        const updatePromises = [];

        // Map answer by questionId for easy lookup
        const answerMap = new Map();
        answers.forEach((a: any) => answerMap.set(a.questionId, a.userAnswerIndex));

        for (const result of test.results) {
            const q = result.question;
            const userAnsIndex = answerMap.get(q.id);

            // Default to -1 if no answer
            const finalAns = userAnsIndex !== undefined ? userAnsIndex : -1;
            const isCorrect = finalAns === q.correctOptionIndex;

            if (isCorrect) score++;

            updatePromises.push(
                prisma.testResult.update({
                    where: { id: result.id },
                    data: {
                        userAnswerIndex: finalAns,
                        isCorrect
                    }
                })
            );
        }

        // 3. Execute updates
        await prisma.$transaction(updatePromises);

        // 4. Update Test status
        const updatedTest = await prisma.test.update({
            where: { id: testId },
            data: {
                status: 'COMPLETED',
                score,
                // total is already set
            }
        });

        return NextResponse.json({
            score: updatedTest.score,
            total: updatedTest.total
        });

    } catch (error) {
        console.error('Submit test error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
