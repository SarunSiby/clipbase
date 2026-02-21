import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { getCampaignStats } from '@/lib/payouts';

// GET - Campaign detail
export async function GET(request, { params }) {
    try {
        const { id } = await params;
        const db = getDb();

        const campaign = db.prepare(`
      SELECT c.*, u.name as creator_name
      FROM campaigns c
      JOIN users u ON c.creator_id = u.id
      WHERE c.id = ?
    `).get(id);

        if (!campaign) {
            return NextResponse.json({ error: 'Campaign not found' }, { status: 404 });
        }

        const stats = getCampaignStats(db, id);
        const clips = db.prepare(`
      SELECT cl.*, u.name as clipper_name
      FROM clips cl
      JOIN users u ON cl.clipper_id = u.id
      WHERE cl.campaign_id = ?
      ORDER BY cl.submitted_at DESC
    `).all(id);

        return NextResponse.json({ campaign, stats, clips });
    } catch (error) {
        console.error('Campaign GET error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

// PUT - Update campaign (creator only)
export async function PUT(request, { params }) {
    try {
        const user = await getCurrentUser();
        if (!user || user.role !== 'creator') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id } = await params;
        const db = getDb();

        const campaign = db.prepare('SELECT * FROM campaigns WHERE id = ?').get(id);
        if (!campaign || campaign.creator_id !== user.id) {
            return NextResponse.json({ error: 'Not found or unauthorized' }, { status: 404 });
        }

        const body = await request.json();
        const { title, description, payout_rate, budget, status } = body;

        db.prepare(`
      UPDATE campaigns SET 
        title = COALESCE(?, title),
        description = COALESCE(?, description),
        payout_rate = COALESCE(?, payout_rate),
        budget = COALESCE(?, budget),
        status = COALESCE(?, status)
      WHERE id = ?
    `).run(title, description, payout_rate, budget, status, id);

        const updated = db.prepare('SELECT * FROM campaigns WHERE id = ?').get(id);
        return NextResponse.json({ campaign: updated });
    } catch (error) {
        console.error('Campaign PUT error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

// DELETE - Delete campaign (creator only)
export async function DELETE(request, { params }) {
    try {
        const user = await getCurrentUser();
        if (!user || user.role !== 'creator') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id } = await params;
        const db = getDb();

        const campaign = db.prepare('SELECT * FROM campaigns WHERE id = ?').get(id);
        if (!campaign || campaign.creator_id !== user.id) {
            return NextResponse.json({ error: 'Not found or unauthorized' }, { status: 404 });
        }

        db.prepare('DELETE FROM campaigns WHERE id = ?').run(id);
        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Campaign DELETE error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
