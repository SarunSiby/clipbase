import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { getClipperEarnings, getEarningsBreakdown } from '@/lib/payouts';

// GET - Get clipper's earnings
export async function GET() {
    try {
        const user = await getCurrentUser();
        if (!user || user.role !== 'clipper') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const db = getDb();
        const summary = getClipperEarnings(db, user.id);
        const breakdown = getEarningsBreakdown(db, user.id);

        return NextResponse.json({ summary, breakdown });
    } catch (error) {
        console.error('Payouts GET error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
