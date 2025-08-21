// app/api/documents/[id]/route.ts
import { NextRequest, NextResponse } from 'next/server';

export async function DELETE(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    const docId = params.id;
    const cookieHeader = request.headers.get('cookie');

    if (!cookieHeader) {
        return new NextResponse(JSON.stringify({ error: 'Unauthenticated' }), { status: 401 });
    }

    try {
        const backendResponse = await fetch(`http://localhost:8000/documents/${docId}`, {
            method: 'DELETE',
            headers: { Cookie: cookieHeader },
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