'use client';

import { useState, useEffect, use } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Eye, DollarSign, Film, Check, X, ExternalLink, RefreshCw, Users } from 'lucide-react';

export default function CampaignDetailPage({ params }) {
    const resolvedParams = use(params);
    const { user, loading: authLoading } = useAuth();
    const router = useRouter();

    const [campaign, setCampaign] = useState(null);
    const [clips, setClips] = useState([]);
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [syncing, setSyncing] = useState(false);
    const [activeTab, setActiveTab] = useState('all');

    useEffect(() => {
        if (!authLoading && user) fetchData();
    }, [user, authLoading]);

    async function fetchData() {
        try {
            const res = await fetch(`/api/campaigns/${resolvedParams.id}`);
            const data = await res.json();
            if (!res.ok) throw new Error(data.error);
            setCampaign(data.campaign);
            setClips(data.clips || []);
            setStats(data.stats);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    }

    async function handleApprove(clipId) {
        try {
            await fetch(`/api/clips/${clipId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status: 'approved' }),
            });
            fetchData();
        } catch (err) {
            console.error(err);
        }
    }

    async function handleReject(clipId) {
        try {
            await fetch(`/api/clips/${clipId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status: 'rejected' }),
            });
            fetchData();
        } catch (err) {
            console.error(err);
        }
    }

    async function handleSync() {
        setSyncing(true);
        try {
            await fetch('/api/youtube/sync', { method: 'POST' });
            await fetchData();
        } catch (err) {
            console.error(err);
        } finally {
            setSyncing(false);
        }
    }

    const filteredClips = activeTab === 'all' ? clips : clips.filter(c => c.status === activeTab);

    if (authLoading || loading) {
        return <div className="page-wrapper"><div className="loading"><div className="spinner" /></div></div>;
    }

    if (!campaign) {
        return <div className="page-wrapper"><div className="container" style={{ padding: '60px 24px', textAlign: 'center' }}>Campaign not found</div></div>;
    }

    return (
        <div className="page-wrapper">
            <div className="container" style={{ padding: '32px 24px' }}>
                <Link href="/creator/dashboard" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, color: 'var(--text-secondary)', fontSize: 14, marginBottom: 24 }}>
                    <ArrowLeft size={16} /> Back to Dashboard
                </Link>

                {/* Campaign Header */}
                <div style={{ display: 'flex', gap: 24, marginBottom: 32, flexWrap: 'wrap' }}>
                    {campaign.thumbnail_url && (
                        <img
                            src={campaign.thumbnail_url}
                            alt={campaign.title}
                            style={{ width: 280, borderRadius: 'var(--radius-lg)', objectFit: 'cover', aspectRatio: '16/9' }}
                        />
                    )}
                    <div style={{ flex: 1, minWidth: 250 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                            <span className={`badge badge-${campaign.status}`}>{campaign.status}</span>
                            <span className="campaign-card-rate">
                                <DollarSign size={14} />${campaign.payout_rate}/1K views
                            </span>
                        </div>
                        <h1 style={{ fontSize: 24, fontWeight: 800, marginBottom: 8 }}>{campaign.title}</h1>
                        {campaign.description && (
                            <p style={{ fontSize: 14, color: 'var(--text-secondary)', marginBottom: 12 }}>{campaign.description}</p>
                        )}
                        <a href={campaign.video_url} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-sm">
                            <ExternalLink size={14} /> View Source Video
                        </a>
                    </div>
                </div>

                {/* Stats */}
                <div className="stats-grid">
                    <div className="stat-card">
                        <div className="stat-icon"><Users size={20} /></div>
                        <div className="stat-value">{stats?.totalClips || 0}</div>
                        <div className="stat-label">Total Submissions</div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-icon"><Check size={20} /></div>
                        <div className="stat-value">{stats?.approvedClips || 0}</div>
                        <div className="stat-label">Approved</div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-icon"><Eye size={20} /></div>
                        <div className="stat-value">{(stats?.totalViews || 0).toLocaleString()}</div>
                        <div className="stat-label">Total Views</div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-icon"><DollarSign size={20} /></div>
                        <div className="stat-value">${(stats?.totalSpent || 0).toFixed(2)}</div>
                        <div className="stat-label">Total Paid Out</div>
                    </div>
                </div>

                {/* Budget Bar */}
                <div className="card" style={{ marginBottom: 24 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14, marginBottom: 8 }}>
                        <span>Budget Remaining</span>
                        <span style={{ fontWeight: 700 }}>${campaign.budget_remaining.toFixed(2)} / ${campaign.budget.toFixed(2)}</span>
                    </div>
                    <div className="progress-bar" style={{ height: 10 }}>
                        <div className="progress-bar-fill" style={{ width: `${(campaign.budget_remaining / campaign.budget) * 100}%` }} />
                    </div>
                </div>

                {/* Clips */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, flexWrap: 'wrap', gap: 12 }}>
                    <div className="tabs">
                        <button className={`tab ${activeTab === 'all' ? 'active' : ''}`} onClick={() => setActiveTab('all')}>All ({clips.length})</button>
                        <button className={`tab ${activeTab === 'pending' ? 'active' : ''}`} onClick={() => setActiveTab('pending')}>Pending ({clips.filter(c => c.status === 'pending').length})</button>
                        <button className={`tab ${activeTab === 'approved' ? 'active' : ''}`} onClick={() => setActiveTab('approved')}>Approved ({clips.filter(c => c.status === 'approved').length})</button>
                        <button className={`tab ${activeTab === 'rejected' ? 'active' : ''}`} onClick={() => setActiveTab('rejected')}>Rejected ({clips.filter(c => c.status === 'rejected').length})</button>
                    </div>
                    <button className="btn btn-secondary btn-sm" onClick={handleSync} disabled={syncing}>
                        <RefreshCw size={14} className={syncing ? 'spinning' : ''} />
                        {syncing ? 'Syncing...' : 'Sync Views'}
                    </button>
                </div>

                {filteredClips.length === 0 ? (
                    <div className="empty-state card">
                        <div className="empty-state-icon">📎</div>
                        <h3 className="empty-state-title">No submissions yet</h3>
                        <p className="empty-state-text">Clips submitted by clippers will appear here.</p>
                    </div>
                ) : (
                    filteredClips.map((clip) => (
                        <div key={clip.id} className="clip-item fade-in">
                            <a href={clip.youtube_url} target="_blank" rel="noopener noreferrer">
                                <img
                                    src={clip.thumbnail_url || `https://img.youtube.com/vi/${clip.youtube_video_id}/mqdefault.jpg`}
                                    alt="Clip thumbnail"
                                    className="clip-thumb"
                                />
                            </a>
                            <div className="clip-info">
                                <div className="clip-title">
                                    {clip.clipper_name && <span style={{ color: 'var(--accent-light)' }}>{clip.clipper_name}</span>}
                                </div>
                                <div className="clip-meta">
                                    <span>👁 {clip.view_count.toLocaleString()} views</span>
                                    <span>💰 ${clip.earnings.toFixed(2)}</span>
                                    <span className={`badge badge-${clip.status}`}>{clip.status}</span>
                                </div>
                            </div>
                            <div className="clip-actions">
                                {clip.status === 'pending' && (
                                    <>
                                        <button className="btn btn-success btn-sm" onClick={() => handleApprove(clip.id)}>
                                            <Check size={14} /> Approve
                                        </button>
                                        <button className="btn btn-danger btn-sm" onClick={() => handleReject(clip.id)}>
                                            <X size={14} /> Reject
                                        </button>
                                    </>
                                )}
                                <a href={clip.youtube_url} target="_blank" rel="noopener noreferrer" className="btn-icon">
                                    <ExternalLink size={14} />
                                </a>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
