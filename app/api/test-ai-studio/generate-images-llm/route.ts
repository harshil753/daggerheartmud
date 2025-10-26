import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    const response = await fetch('http://localhost:3001/api/test-ai-studio/generate-images-llm', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    
    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error('Error proxying image generation to backend:', error);
    return NextResponse.json({ 
      success: false, 
      message: 'Error connecting to backend for image generation',
      images: []
    }, { status: 500 });
  }
}
