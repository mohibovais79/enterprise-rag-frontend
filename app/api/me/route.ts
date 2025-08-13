// app/api/me/route.ts
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  // Extract the 'cookie' header from the original request coming from the browser
  const cookieHeader = request.headers.get('cookie');

  if (!cookieHeader) {
    return new NextResponse(JSON.stringify({ error: 'Unauthenticated' }), { status: 401 });
  }

  try {
    // Make the server-to-server request to the FastAPI backend
    const backendResponse = await fetch('http://localhost:8000/users/me', {
      headers: {
        // CRITICAL CHANGE: Add the original 'cookie' header to the new request
        Cookie: cookieHeader,
      },
    });

    if (!backendResponse.ok) {
      return new NextResponse(await backendResponse.text(), { status: backendResponse.status });
    }

    const data = await backendResponse.json();
    return NextResponse.json(data);

  } catch (error) {
    console.error("Error in BFF proxy:", error)
    return new NextResponse(JSON.stringify({ error: 'Internal Server Error' }), { status: 500 });
  }
}