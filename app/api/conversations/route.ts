import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
    const cookieHeader = request.headers.get('cookie');

    if (!cookieHeader) {
        return new NextResponse(JSON.stringify({ error: 'Unauthenticated' }), { status: 401 });
    }

    try {
        const backendResponse = await fetch('http://localhost:8000/conversations', {
            headers: {
                Cookie: cookieHeader,
            },
        });

        if (!backendResponse.ok) {
            return new NextResponse(await backendResponse.text(), { status: backendResponse.status });
        }

        const data = await backendResponse.json();
        return NextResponse.json(data);

    } catch (error) {
        console.error("Error in /api/conversations proxy:", error)
        return new NextResponse(JSON.stringify({ error: 'Internal Server Error' }), { status: 500 });
    }
}


export async function POST(request: NextRequest) {
    const cookieHeader = request.headers.get('cookie');

    if (!cookieHeader) {
        return new NextResponse(JSON.stringify({ error: 'Unauthenticated' }), { status: 401 });
    }

    try {
        const backendResponse = await fetch('http://localhost:8000/conversations', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Cookie: cookieHeader,
            },
        });

        if (!backendResponse.ok) {
            return new NextResponse(await backendResponse.text(), { status: backendResponse.status });
        }

        const data = await backendResponse.json();
        return NextResponse.json(data);

    } catch (error) {
        console.error("Error in POST /api/conversations proxy:", error)
        return new NextResponse(JSON.stringify({ error: 'Internal Server Error' }), { status: 500 });
    }
}