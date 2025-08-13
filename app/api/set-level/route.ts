import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
    const cookieHeader = request.headers.get('cookie');
    const body = await request.json();
    const { level } = body;

    if (!cookieHeader) {
        return new NextResponse(JSON.stringify({ error: 'Unauthenticated' }), { status: 401 });
    }

    try {
        const backendResponse = await fetch('http://localhost:8000/users/me/level', {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
                Cookie: cookieHeader,
            },
            body: JSON.stringify({ level }),
        });

        if (!backendResponse.ok) {
            return new NextResponse(await backendResponse.text(), { status: backendResponse.status });
        }

        const data = await backendResponse.json();
        return NextResponse.json(data);

    } catch (error) {
        return new NextResponse(JSON.stringify({ error: 'Internal Server Error' }), { status: 500 });
    }
}