import { NextRequest, NextResponse } from 'next/server';
import axios from 'axios';
import { BACKEND_URL } from '../config';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const token = req.headers.get('Authorization')?.split(' ')[1];

    const response = await axios.post(`${BACKEND_URL}/change-password`, body, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    return NextResponse.json(response.data, { status: response.status });
  } catch (error: unknown) {
    const errorMessage = axios.isAxiosError(error) && error.response?.data?.error 
      ? error.response.data.error 
      : 'An unexpected error occurred';
    const status = axios.isAxiosError(error) && error.response?.status ? error.response.status : 500;
    return NextResponse.json({ error: errorMessage }, { status });
  }
}