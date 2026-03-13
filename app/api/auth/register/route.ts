import { NextResponse } from 'next/server';
import { hash } from 'bcryptjs';
import { prisma } from '../../../lib/prisma'; // Relative path to app/lib/prisma

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { email, password } = body;

        if (!email || !password) {
            return NextResponse.json({ error: 'Email and password are required' }, { status: 400 });
        }

        const existingUser = await prisma.user.findUnique({
            where: { email },
        });

        if (existingUser) {
            return NextResponse.json({ error: 'User already exists' }, { status: 409 });
        }

        const passwordHash = await hash(password, 10);

        const user = await prisma.user.create({
            data: {
                email,
                passwordHash,
            },
        });

        return NextResponse.json({
            user: {
                id: user.id,
                email: user.email,
                createdAt: user.createdAt,
            },
        }, { status: 201 });
    } catch (error) {
        console.error('Registration error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
