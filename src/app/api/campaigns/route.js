import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { extractVideoId, getThumbnailUrl } from '@/lib/youtube';

// GET - List all campaigns (public) or creator's campaigns
export async function GET(request) {
    try {
        const db = getDb();
        const { searchParams } = new URL(request.url);
        const creatorId = searchParams.get('creator_id');
        const status = searchParams.get('status') || 'active';

        let campaigns;
        if (creatorId) {
            campaigns = db.prepare(`
        SELECT c.*, u.name as creator_name,
          (SELECT COUNT(*) FROM clips WHERE campaign_id = c.id) as clip_count,
          (SELECT COALESCE(SUM(view_count), 0) FROM clips WHERE campaign_id = c.id) as total_views
        FROM campaigns c
        JOIN users u ON c.creator_id = u.id
        WHERE c.creator_id = ? AND c.status = ?
        ORDER BY c.created_at DESC
      `).all(creatorId, status);
        } else {
            campaigns = db.prepare(`
        SELECT c.*, u.name as creator_name,
          (SELECT COUNT(*) FROM clips WHERE campaign_id = c.id) as clip_count,
          (SELECT COALESCE(SUM(view_count), 0) FROM clips WHERE campaign_id = c.id) as total_views
        FROM campaigns c
        JOIN users u ON c.creator_id = u.id
        WHERE c.status = ?
        ORDER BY c.created_at DESC
      `).all(status);
        }

        return NextResponse.json({ campaigns });
    } catch (error) {
        console.error('Campaigns GET error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

// POST - Create a new campaign (creator only)
export async function POST(request) {
    try {
        const user = await getCurrentUser();
        if (!user || user.role !== 'creator') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { title, description, video_url, payout_rate, budget } = await request.json();

        if (!title || !video_url || !payout_rate || !budget) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
        }

        const videoId = extractVideoId(video_url);
        const thumbnail = videoId ? getThumbnailUrl(videoId) : '';

        const db = getDb();
        const result = db.prepare(`
      INSERT INTO campaigns (creator_id, title, description, video_url, youtube_video_id, thumbnail_url, payout_rate, budget, budget_remaining)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(user.id, title, description || '', video_url, videoId || '', thumbnail, payout_rate, budget, budget);

        const campaign = db.prepare('SELECT * FROM campaigns WHERE id = ?').get(result.lastInsertRowid);

        return NextResponse.json({ campaign }, { status: 201 });
    } catch (error) {
        console.error('Campaign POST error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
