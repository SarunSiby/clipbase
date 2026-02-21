import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { calculateEarnings } from '@/lib/payouts';

// GET - Clip detail
export async function GET(request, { params }) {
    try {
        const { id } = await params;
        const db = getDb();

        const clip = db.prepare(`
      SELECT cl.*, camp.title as campaign_title, camp.payout_rate, u.name as clipper_name
      FROM clips cl
      JOIN campaigns camp ON cl.campaign_id = camp.id
      JOIN users u ON cl.clipper_id = u.id
      WHERE cl.id = ?
    `).get(id);

        if (!clip) {
            return NextResponse.json({ error: 'Clip not found' }, { status: 404 });
        }

        return NextResponse.json({ clip });
    } catch (error) {
        console.error('Clip GET error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

// PUT - Approve/reject clip (creator who owns the campaign)
export async function PUT(request, { params }) {
    try {
        const user = await getCurrentUser();
        if (!user || user.role !== 'creator') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id } = await params;
        const { status } = await request.json();

        if (!['approved', 'rejected'].includes(status)) {
            return NextResponse.json({ error: 'Status must be approved or rejected' }, { status: 400 });
        }

        const db = getDb();

        const clip = db.prepare(`
      SELECT cl.*, camp.creator_id, camp.payout_rate
      FROM clips cl
      JOIN campaigns camp ON cl.campaign_id = camp.id
      WHERE cl.id = ?
    `).get(id);

        if (!clip) {
            return NextResponse.json({ error: 'Clip not found' }, { status: 404 });
        }

        if (clip.creator_id !== user.id) {
            return NextResponse.json({ error: 'You can only manage clips for your campaigns' }, { status: 403 });
        }

        // Calculate earnings if approving
        let earnings = 0;
        if (status === 'approved') {
            earnings = calculateEarnings(clip.view_count, clip.payout_rate);
        }

        db.prepare('UPDATE clips SET status = ?, earnings = ? WHERE id = ?').run(status, earnings, id);

        const updated = db.prepare('SELECT * FROM clips WHERE id = ?').get(id);
        return NextResponse.json({ clip: updated });
    } catch (error) {
        console.error('Clip PUT error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
