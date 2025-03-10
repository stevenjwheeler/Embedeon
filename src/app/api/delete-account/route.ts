import { NextRequest, NextResponse } from 'next/server';
import axios from 'axios';
import { BACKEND_URL } from '../config';

export async function DELETE(req: NextRequest) {
  try {
    const token = req.headers.get('Authorization')?.split(' ')[1];

    const response = await axios.delete(`${BACKEND_URL}/delete-account`, {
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