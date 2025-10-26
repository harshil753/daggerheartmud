import { NextRequest, NextResponse } from 'next/server';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ domainName: string }> }
) {
  try {
    const { domainName } = await params; // Await params for Next.js 15 compatibility

    const backendResponse = await fetch(`http://localhost:3001/api/test-ai-studio/domain/${domainName}`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' }
    });

    const data = await backendResponse.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error('Error proxying domain details to backend:', error);
    return NextResponse.json({ success: false, message: 'Error connecting to domain details backend' }, { status: 500 });
  }
}
