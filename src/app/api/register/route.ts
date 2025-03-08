import { NextRequest, NextResponse } from 'next/server';
import axios from 'axios';
import { BACKEND_URL } from '../config';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const response = await axios.post(`${BACKEND_URL}/register`, body);
    
    return NextResponse.json(response.data, { status: response.status });
  } catch (error: unknown) {
    const errorMessage = error.response?.data?.error || error.message;
    return NextResponse.json({ error: errorMessage }, { status: error.response?.status || 500 });
  }
}