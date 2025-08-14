// app/api/documents/upload/route.ts
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
    // Extract the session cookie from the incoming request
    const cookieHeader = request.headers.get('cookie');

    if (!cookieHeader) {
        return new NextResponse(JSON.stringify({ error: 'Unauthenticated' }), { status: 401 });
    }

    try {
        // Get the FormData from the frontend request
        const formData = await request.formData();

        // Forward the entire FormData object to the FastAPI backend
        const backendResponse = await fetch('http://localhost:8000/documents/upload', {
            method: 'POST',
            headers: {
                // Pass the cookie along for authentication
                Cookie: cookieHeader,
                // Note: 'Content-Type' is set automatically by fetch for FormData
            },
            body: formData,
        });

        if (!backendResponse.ok) {
            // If the backend returned an error, forward it
            const errorText = await backendResponse.text();
            return new NextResponse(errorText, { status: backendResponse.status });
        }

        // If the backend call was successful, return its response
        const data = await backendResponse.json();
        return NextResponse.json(data);

    } catch (error) {
        console.error("Error in /documents/upload proxy:", error);
        return new NextResponse(JSON.stringify({ error: 'Internal Server Error' }), { status: 500 });
    }
}