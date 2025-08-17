// app/api/chat/stream/route.ts
import { NextRequest } from 'next/server';

// This tells Next.js to use the Edge Runtime, which is optimized for streaming.
export const runtime = 'edge';

export async function POST(request: NextRequest) {
    const cookieHeader = request.headers.get('cookie');
    const body = await request.json();

    if (!cookieHeader) {
        return new Response(JSON.stringify({ error: 'Unauthenticated' }), { status: 401 });
    }

    try {
        // Make the server-to-server request to the FastAPI backend
        const backendResponse = await fetch('http://localhost:8000/chat/stream', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Cookie: cookieHeader,
            },
            body: JSON.stringify(body),
        });

        if (!backendResponse.ok || !backendResponse.body) {
            const errorText = await backendResponse.text();
            return new Response(errorText, { status: backendResponse.status });
        }

        // Return a new StreamingResponse that pipes the stream from the backend
        return new Response(backendResponse.body, {
            status: 200,
            headers: {
                'Content-Type': 'text/event-stream',
            },
        });

    } catch (error) {
        console.error("Error in /api/chat/stream proxy:", error);
        return new Response(JSON.stringify({ error: 'Internal Server Error' }), { status: 500 });
    }
}