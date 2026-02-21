const YOUTUBE_API_KEY = process.env.YOUTUBE_API_KEY || '';

/**
 * Extract YouTube video ID from various URL formats
 */
export function extractVideoId(url) {
    if (!url) return null;

    const patterns = [
        /(?:youtube\.com\/watch\?v=)([a-zA-Z0-9_-]{11})/,
        /(?:youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/,
        /(?:youtu\.be\/)([a-zA-Z0-9_-]{11})/,
        /(?:youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/,
        /(?:youtube\.com\/v\/)([a-zA-Z0-9_-]{11})/,
    ];

    for (const pattern of patterns) {
        const match = url.match(pattern);
        if (match) return match[1];
    }
    return null;
}

/**
 * Get thumbnail URL for a YouTube video
 */
export function getThumbnailUrl(videoId) {
    if (!videoId) return '';
    return `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
}

/**
 * Fetch video statistics from YouTube Data API v3
 * Batches up to 50 video IDs per request
 */
export async function getVideoStats(videoIds) {
    if (!YOUTUBE_API_KEY) {
        console.warn('YouTube API key not configured. Returning mock data.');
        return videoIds.map(id => ({
            id,
            viewCount: Math.floor(Math.random() * 50000) + 100,
            title: `Video ${id}`,
        }));
    }

    const results = [];
    const batches = [];

    for (let i = 0; i < videoIds.length; i += 50) {
        batches.push(videoIds.slice(i, i + 50));
    }

    for (const batch of batches) {
        try {
            const ids = batch.join(',');
            const url = `https://www.googleapis.com/youtube/v3/videos?part=statistics,snippet&id=${ids}&key=${YOUTUBE_API_KEY}`;
            const response = await fetch(url);
            const data = await response.json();

            if (data.items) {
                for (const item of data.items) {
                    results.push({
                        id: item.id,
                        viewCount: parseInt(item.statistics.viewCount || '0', 10),
                        title: item.snippet?.title || '',
                    });
                }
            }
        } catch (error) {
            console.error('YouTube API error:', error);
        }
    }

    return results;
}

/**
 * Fetch video info (title + thumbnail) for a single video
 */
export async function getVideoInfo(videoId) {
    if (!YOUTUBE_API_KEY) {
        return {
            title: `YouTube Video`,
            thumbnail: getThumbnailUrl(videoId),
            viewCount: 0,
        };
    }

    try {
        const url = `https://www.googleapis.com/youtube/v3/videos?part=snippet,statistics&id=${videoId}&key=${YOUTUBE_API_KEY}`;
        const response = await fetch(url);
        const data = await response.json();

        if (data.items && data.items.length > 0) {
            const item = data.items[0];
            return {
                title: item.snippet.title,
                thumbnail: item.snippet.thumbnails?.high?.url || getThumbnailUrl(videoId),
                viewCount: parseInt(item.statistics.viewCount || '0', 10),
            };
        }
    } catch (error) {
        console.error('YouTube API error:', error);
    }

    return {
        title: 'YouTube Video',
        thumbnail: getThumbnailUrl(videoId),
        viewCount: 0,
    };
}
