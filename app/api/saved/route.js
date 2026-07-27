import { db } from '../../../lib/db';
import { savedMedicines } from '../../../lib/schema';
import { eq, desc } from 'drizzle-orm';
import { getAuth } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';

export async function GET(req) {
  try {
    const { userId } = await getAuth(req);
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const saved = await db
      .select()
      .from(savedMedicines)
      .where(eq(savedMedicines.userId, userId))
      .orderBy(desc(savedMedicines.createdAt));

    return NextResponse.json({ success: true, data: saved });
  } catch (error) {
    console.error('Saved fetch error:', error);
    return NextResponse.json({ error: 'Failed to fetch saved medicines' }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const { userId } = await getAuth(req);
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json();
    const { medicineName, details } = body;

    if (!medicineName) {
        return NextResponse.json({ error: 'Medicine name is required' }, { status: 400 });
    }

    await db.insert(savedMedicines).values({
      userId,
      medicineName,
      details,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Save medicine error:', error);
    return NextResponse.json({ error: 'Failed to save medicine' }, { status: 500 });
  }
}

export async function DELETE(req) {
  try {
    const { userId } = await getAuth(req);
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json();
    const { id } = body;

    if (!id) {
        return NextResponse.json({ error: 'ID is required' }, { status: 400 });
    }

    await db.delete(savedMedicines).where(eq(savedMedicines.id, id));

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Delete saved medicine error:', error);
    return NextResponse.json({ error: 'Failed to delete saved medicine' }, { status: 500 });
  }
}
