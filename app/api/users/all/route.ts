import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
    // Extract the 'cookie' header from the original request from the browser
    const cookieHeader = request.headers.get('cookie');

    if (!cookieHeader) {
        return new NextResponse(JSON.stringify({ error: 'Unauthenticated' }), { status: 401 });
    }

    try {
        // Make the server-to-server request to the FastAPI backend
        const backendResponse = await fetch('http://localhost:8000/users/all', {
            headers: {
                // Pass the cookie along to the backend
                Cookie: cookieHeader,
            },
        });

        if (!backendResponse.ok) {
            // If the backend returned an error, forward that error
            return new NextResponse(await backendResponse.text(), { status: backendResponse.status });
        }

        // If the backend call was successful, return its response to the frontend
        const data = await backendResponse.json();
        return NextResponse.json(data);

    } catch (error) {
        console.error("Error in /api/users/all proxy:", error)
        return new NextResponse(JSON.stringify({ error: 'Internal Server Error' }), { status: 500 });
    }
}