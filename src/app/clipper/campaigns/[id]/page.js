'use client';

import { useState, useEffect, use } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, DollarSign, Eye, ExternalLink, Send, Film, Check } from 'lucide-react';

export default function CampaignClipperView({ params }) {
    const resolvedParams = use(params);
    const { user, loading: authLoading } = useAuth();
    const router = useRouter();

    const [campaign, setCampaign] = useState(null);
    const [stats, setStats] = useState(null);
    const [clips, setClips] = useState([]);
    const [loading, setLoading] = useState(true);
    const [youtubeUrl, setYoutubeUrl] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [submitMsg, setSubmitMsg] = useState({ type: '', text: '' });
    const [preview, setPreview] = useState(null);

    useEffect(() => {
        if (!authLoading && user) fetchData();
    }, [user, authLoading]);

    async function fetchData() {
        try {
            const res = await fetch(`/api/campaigns/${resolvedParams.id}`);
            const data = await res.json();
            if (!res.ok) throw new Error(data.error);
            setCampaign(data.campaign);
            setStats(data.stats);
            // Filter to only show this clipper's clips
            setClips((data.clips || []).filter(c => c.clipper_id === user.id));
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    }

    const handleUrlChange = (e) => {
        const val = e.target.value;
        setYoutubeUrl(val);
        const match = val.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/);
        if (match) {
            setPreview(`https://img.youtube.com/vi/${match[1]}/hqdefault.jpg`);
        } else {
            setPreview(null);
        }
    };

    async function handleSubmit(e) {
        e.preventDefault();
        setSubmitMsg({ type: '', text: '' });
        setSubmitting(true);
        try {
            const res = await fetch('/api/clips', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ campaign_id: parseInt(resolvedParams.id), youtube_url: youtubeUrl }),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error);
            setSubmitMsg({ type: 'success', text: 'Clip submitted successfully! Waiting for creator approval.' });
            setYoutubeUrl('');
            setPreview(null);
            fetchData();
        } catch (err) {
            setSubmitMsg({ type: 'error', text: err.message });
        } finally {
            setSubmitting(false);
        }
    }

    if (authLoading || loading) {
        return <div className="page-wrapper"><div className="loading"><div className="spinner" /></div></div>;
    }

    if (!campaign) {
        return <div className="page-wrapper"><div className="container" style={{ padding: '60px 24px', textAlign: 'center' }}>Campaign not found</div></div>;
    }

    return (
        <div className="page-wrapper">
            <div className="container" style={{ padding: '32px 24px' }}>
                <Link href="/clipper/campaigns" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, color: 'var(--text-secondary)', fontSize: 14, marginBottom: 24 }}>
                    <ArrowLeft size={16} /> Back to Campaigns
                </Link>

                {/* Campaign Info */}
                <div className="card" style={{ marginBottom: 24, padding: 0, overflow: 'hidden' }}>
                    <div style={{ display: 'flex', gap: 0, flexWrap: 'wrap' }}>
                        {campaign.thumbnail_url && (
                            <div style={{ flex: '0 0 400px', maxWidth: '100%' }}>
                                <img
                                    src={campaign.thumbnail_url}
                                    alt={campaign.title}
                                    style={{ width: '100%', height: '100%', objectFit: 'cover', minHeight: 200 }}
                                />
                            </div>
                        )}
                        <div style={{ flex: 1, padding: 24, minWidth: 280 }}>
                            <div style={{ display: 'flex', gap: 8, marginBottom: 8, flexWrap: 'wrap' }}>
                                <span className="badge badge-active">Active</span>
                                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, background: 'rgba(0,214,143,0.15)', padding: '4px 12px', borderRadius: 20, fontSize: 13, fontWeight: 700, color: 'var(--green)' }}>
                                    <DollarSign size={14} />${campaign.payout_rate} per 1K views
                                </span>
                            </div>
                            <h1 style={{ fontSize: 22, fontWeight: 800, marginBottom: 8 }}>{campaign.title}</h1>
                            <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 4 }}>by {campaign.creator_name}</p>
                            {campaign.description && (
                                <p style={{ fontSize: 14, color: 'var(--text-secondary)', marginBottom: 16, lineHeight: 1.6 }}>{campaign.description}</p>
                            )}
                            <div style={{ display: 'flex', gap: 16, fontSize: 13, color: 'var(--text-secondary)', marginBottom: 16 }}>
                                <span>📎 {stats?.totalClips || 0} submissions</span>
                                <span>👁 {(stats?.totalViews || 0).toLocaleString()} total views</span>
                                <span>💰 ${campaign.budget_remaining.toFixed(0)} budget left</span>
                            </div>
                            <a href={campaign.video_url} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-sm">
                                <ExternalLink size={14} /> Watch Source Video
                            </a>
                        </div>
                    </div>
                </div>

                {/* Submit Clip */}
                <div className="card" style={{ marginBottom: 24, background: 'var(--gradient-card)' }}>
                    <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 4 }}>
                        <Send size={18} style={{ display: 'inline', marginRight: 8, verticalAlign: 'text-bottom' }} />
                        Submit Your Clip
                    </h2>
                    <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 16 }}>
                        Post your clip on YouTube, then paste the URL below
                    </p>

                    {submitMsg.text && (
                        <div style={{
                            padding: '10px 16px',
                            borderRadius: 'var(--radius-sm)',
                            marginBottom: 16,
                            fontSize: 13,
                            background: submitMsg.type === 'success' ? 'var(--green-bg)' : 'var(--red-bg)',
                            color: submitMsg.type === 'success' ? 'var(--green)' : 'var(--red)',
                            display: 'flex', alignItems: 'center', gap: 8,
                        }}>
                            {submitMsg.type === 'success' && <Check size={16} />}
                            {submitMsg.text}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                        <div style={{ flex: 1, minWidth: 250 }}>
                            <input
                                type="url"
                                className="form-input"
                                placeholder="https://youtube.com/watch?v=... or youtube.com/shorts/..."
                                value={youtubeUrl}
                                onChange={handleUrlChange}
                                required
                                style={{ width: '100%' }}
                            />
                        </div>
                        <button type="submit" className="btn btn-primary" disabled={submitting}>
                            <Send size={16} /> {submitting ? 'Submitting...' : 'Submit Clip'}
                        </button>
                    </form>

                    {preview && (
                        <div style={{ marginTop: 12, borderRadius: 'var(--radius-md)', overflow: 'hidden', border: '1px solid var(--border)', maxWidth: 320 }}>
                            <img src={preview} alt="Preview" style={{ width: '100%', display: 'block' }} />
                            <div style={{ padding: '8px 12px', fontSize: 12, color: 'var(--text-secondary)', background: 'var(--bg-secondary)' }}>
                                Preview of your clip
                            </div>
                        </div>
                    )}
                </div>

                {/* Your Clips for this campaign */}
                <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 16 }}>Your Submissions ({clips.length})</h2>

                {clips.length === 0 ? (
                    <div className="empty-state card" style={{ padding: 40 }}>
                        <div className="empty-state-icon">📎</div>
                        <h3 className="empty-state-title">No submissions yet</h3>
                        <p className="empty-state-text">Submit your first clip above!</p>
                    </div>
                ) : (
                    clips.map((clip) => (
                        <div key={clip.id} className="clip-item fade-in">
                            <a href={clip.youtube_url} target="_blank" rel="noopener noreferrer">
                                <img
                                    src={clip.thumbnail_url || `https://img.youtube.com/vi/${clip.youtube_video_id}/mqdefault.jpg`}
                                    alt="Clip"
                                    className="clip-thumb"
                                />
                            </a>
                            <div className="clip-info">
                                <div className="clip-meta" style={{ fontSize: 13 }}>
                                    <span>👁 {clip.view_count.toLocaleString()} views</span>
                                    <span>💰 ${(clip.earnings || 0).toFixed(2)} earned</span>
                                    <span className={`badge badge-${clip.status}`}>{clip.status}</span>
                                </div>
                            </div>
                            <a href={clip.youtube_url} target="_blank" rel="noopener noreferrer" className="btn-icon">
                                <ExternalLink size={14} />
                            </a>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
