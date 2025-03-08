import { NextRequest, NextResponse } from 'next/server';
import axios from 'axios';
import { BACKEND_URL } from '../../config';

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const token = req.headers.get('Authorization')?.split(' ')[1];

    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const videoId = await params.id;

    const response = await axios.delete(`${BACKEND_URL}/videos/${videoId}`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });

    if (response.status !== 200) {
      return NextResponse.json({ error: 'Failed to delete video' }, { status: response.status });
    }

    return NextResponse.json(response.data, { status: response.status });
  } catch (error: unknown) {
    const errorMessage = error.response?.data?.error || error.message;
    return NextResponse.json({ error: errorMessage }, { status: error.response?.status || 500 });
  }
}