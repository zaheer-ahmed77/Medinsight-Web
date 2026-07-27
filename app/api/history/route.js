import { db } from '../../../lib/db';
import { searchHistory } from '../../../lib/schema';
import { eq, desc } from 'drizzle-orm';
import { getAuth } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';

export async function GET(req) {
  try {
    const { userId } = getAuth(req);
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const history = await db
      .select()
      .from(searchHistory)
      .where(eq(searchHistory.userId, userId))
      .orderBy(desc(searchHistory.createdAt))
      .limit(5);

    return NextResponse.json({ success: true, data: history });
  } catch (error) {
    console.error('History fetch error:', error);
    return NextResponse.json({ error: 'Failed to fetch history' }, { status: 500 });
  }
}

export async function DELETE(req) {
  try {
    const { userId } = await getAuth(req);
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json();
    const { id, deleteAll } = body;

    if (deleteAll) {
      await db.delete(searchHistory).where(eq(searchHistory.userId, userId));
    } else if (id) {
      await db.delete(searchHistory).where(
        eq(searchHistory.id, id)
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('History delete error:', error);
    return NextResponse.json({ error: 'Failed to delete history' }, { status: 500 });
  }
}
