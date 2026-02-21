import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { extractVideoId, getThumbnailUrl } from '@/lib/youtube';

// GET - List clips (filtered by clipper_id or campaign_id)
export async function GET(request) {
    try {
        const { searchParams } = new URL(request.url);
        const clipperId = searchParams.get('clipper_id');
        const campaignId = searchParams.get('campaign_id');

        const db = getDb();
        let clips;

        if (clipperId) {
            clips = db.prepare(`
        SELECT cl.*, camp.title as campaign_title, camp.payout_rate
        FROM clips cl
        JOIN campaigns camp ON cl.campaign_id = camp.id
        WHERE cl.clipper_id = ?
        ORDER BY cl.submitted_at DESC
      `).all(clipperId);
        } else if (campaignId) {
            clips = db.prepare(`
        SELECT cl.*, u.name as clipper_name
        FROM clips cl
        JOIN users u ON cl.clipper_id = u.id
        WHERE cl.campaign_id = ?
        ORDER BY cl.submitted_at DESC
      `).all(campaignId);
        } else {
            clips = db.prepare(`
        SELECT cl.*, camp.title as campaign_title, u.name as clipper_name
        FROM clips cl
        JOIN campaigns camp ON cl.campaign_id = camp.id
        JOIN users u ON cl.clipper_id = u.id
        ORDER BY cl.submitted_at DESC
        LIMIT 50
      `).all();
        }

        return NextResponse.json({ clips });
    } catch (error) {
        console.error('Clips GET error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

// POST - Submit a clip (clipper only)
export async function POST(request) {
    try {
        const user = await getCurrentUser();
        if (!user || user.role !== 'clipper') {
            return NextResponse.json({ error: 'Unauthorized - clippers only' }, { status: 401 });
        }

        const { campaign_id, youtube_url } = await request.json();

        if (!campaign_id || !youtube_url) {
            return NextResponse.json({ error: 'Campaign ID and YouTube URL are required' }, { status: 400 });
        }

        const videoId = extractVideoId(youtube_url);
        if (!videoId) {
            return NextResponse.json({ error: 'Invalid YouTube URL' }, { status: 400 });
        }

        const db = getDb();

        const campaign = db.prepare('SELECT * FROM campaigns WHERE id = ? AND status = ?').get(campaign_id, 'active');
        if (!campaign) {
            return NextResponse.json({ error: 'Campaign not found or not active' }, { status: 404 });
        }

        // Check if this clip was already submitted
        const existing = db.prepare(
            'SELECT id FROM clips WHERE campaign_id = ? AND youtube_video_id = ?'
        ).get(campaign_id, videoId);
        if (existing) {
            return NextResponse.json({ error: 'This video has already been submitted to this campaign' }, { status: 409 });
        }

        const thumbnail = getThumbnailUrl(videoId);

        const result = db.prepare(`
      INSERT INTO clips (campaign_id, clipper_id, youtube_url, youtube_video_id, thumbnail_url)
      VALUES (?, ?, ?, ?, ?)
    `).run(campaign_id, user.id, youtube_url, videoId, thumbnail);

        const clip = db.prepare('SELECT * FROM clips WHERE id = ?').get(result.lastInsertRowid);

        return NextResponse.json({ clip }, { status: 201 });
    } catch (error) {
        console.error('Clip POST error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
