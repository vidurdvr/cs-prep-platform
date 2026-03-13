import { NextResponse } from 'next/server';
import { prisma } from '../../lib/prisma'; // relative path

export async function GET(req: Request) {
    const { searchParams } = new URL(req.url);
    const subject = searchParams.get('subject');
    const difficulty = searchParams.get('difficulty');
    const language = searchParams.get('language');
    // const topic = searchParams.get('topic'); // Optional
    const count = parseInt(searchParams.get('count') || '10');

    if (!subject) {
        return NextResponse.json({ error: 'Subject is required' }, { status: 400 });
    }

    try {
        // Prisma doesn't have native "ORDER BY RANDOM()" easily for all DBs, 
        // but for SQLite `prisma.$queryRaw` or fetching all IDs then sampling is possible.
        // For MVP/Small scale: Fetch IDs matching criteria, sample in JS, then fetch details.

        // Step 1: Count matching questions or fetch IDs
        const where = {
            subject,
            ...(difficulty && difficulty !== 'All' ? { difficulty } : {}),
            ...(language && language !== 'All' ? { language } : {}),
            // ...(topic && topic !== 'All' ? { topic } : {}),
        };

        const totalQuestions = await prisma.question.count({ where });

        // Decide sample size
        const take = Math.min(count, totalQuestions);

        if (totalQuestions === 0) {
            return NextResponse.json({ questions: [] });
        }

        // Optimization: If total is small, fetch all and shuffle. 
        // If large, use $queryRaw for random or skip/take logic (random skip).
        // For this MVP, we fetch all matching and sample JS side (assuming < 1000 questions).

        const allQuestions = await prisma.question.findMany({
            where,
            select: {
                id: true,
                text: true,
                options: true,
                subject: true,
                language: true,
                topic: true,
                difficulty: true,
                // DON'T select correctOptionIndex or explanation here if we want to secure it.
                // But frontend needs to know it eventually?
                // Usually, for a secure test, we DO NOT send correct answer to client until submission.
                // So we strip it.
            }
        });

        // Shuffle and slice
        const shuffled = allQuestions.sort(() => 0.5 - Math.random());
        const selected = shuffled.slice(0, take);

        // Parse options JSON strings back to arrays
        const formatted = selected.map(q => ({
            ...q,
            options: JSON.parse(q.options)
        }));

        return NextResponse.json({ questions: formatted });

    } catch (error) {
        console.error('Error fetching questions:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
