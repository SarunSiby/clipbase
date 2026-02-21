'use client';

import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Upload } from 'lucide-react';
import Link from 'next/link';

export default function NewCampaignPage() {
    const { user } = useAuth();
    const router = useRouter();
    const [form, setForm] = useState({
        title: '',
        description: '',
        video_url: '',
        payout_rate: 2.0,
        budget: 100,
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [preview, setPreview] = useState(null);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm((prev) => ({ ...prev, [name]: value }));

        // Auto-preview YouTube thumbnail
        if (name === 'video_url') {
            const match = value.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/);
            if (match) {
                setPreview(`https://img.youtube.com/vi/${match[1]}/hqdefault.jpg`);
            } else {
                setPreview(null);
            }
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            const res = await fetch('/api/campaigns', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...form,
                    payout_rate: parseFloat(form.payout_rate),
                    budget: parseFloat(form.budget),
                }),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error);
            router.push('/creator/dashboard');
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="page-wrapper">
            <div className="container" style={{ padding: '32px 24px', maxWidth: 640 }}>
                <Link href="/creator/dashboard" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, color: 'var(--text-secondary)', fontSize: 14, marginBottom: 24 }}>
                    <ArrowLeft size={16} /> Back to Dashboard
                </Link>

                <h1 className="page-title" style={{ marginBottom: 8 }}>Create Campaign</h1>
                <p className="page-subtitle" style={{ marginBottom: 32 }}>
                    Set up a new clipping campaign for your content
                </p>

                {error && <div className="auth-error">{error}</div>}

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label className="form-label">Campaign Title</label>
                        <input
                            type="text"
                            name="title"
                            className="form-input"
                            placeholder="e.g., Best Moments from My Latest Podcast"
                            value={form.title}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label">Description</label>
                        <textarea
                            name="description"
                            className="form-input"
                            placeholder="Tell clippers what kind of clips you're looking for..."
                            value={form.description}
                            onChange={handleChange}
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label">YouTube Video URL</label>
                        <input
                            type="url"
                            name="video_url"
                            className="form-input"
                            placeholder="https://youtube.com/watch?v=..."
                            value={form.video_url}
                            onChange={handleChange}
                            required
                        />
                        {preview && (
                            <div style={{ marginTop: 12, borderRadius: 'var(--radius-md)', overflow: 'hidden', border: '1px solid var(--border)' }}>
                                <img src={preview} alt="Video preview" style={{ width: '100%', display: 'block' }} />
                            </div>
                        )}
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                        <div className="form-group">
                            <label className="form-label">Payout Rate ($ per 1K views)</label>
                            <input
                                type="number"
                                name="payout_rate"
                                className="form-input"
                                step="0.5"
                                min="0.5"
                                max="50"
                                value={form.payout_rate}
                                onChange={handleChange}
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Total Budget ($)</label>
                            <input
                                type="number"
                                name="budget"
                                className="form-input"
                                min="10"
                                step="10"
                                value={form.budget}
                                onChange={handleChange}
                                required
                            />
                        </div>
                    </div>

                    <div className="card" style={{ marginBottom: 24, background: 'var(--gradient-card)' }}>
                        <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                            💡 At <strong style={{ color: 'var(--green)' }}>${form.payout_rate}/1K views</strong>,
                            your budget of <strong>${form.budget}</strong> will cover approximately{' '}
                            <strong>{Math.round((form.budget / form.payout_rate) * 1000).toLocaleString()} views</strong> worth of payouts.
                        </p>
                    </div>

                    <button
                        type="submit"
                        className="btn btn-primary btn-lg"
                        style={{ width: '100%', justifyContent: 'center' }}
                        disabled={loading}
                    >
                        <Upload size={18} />
                        {loading ? 'Creating...' : 'Create Campaign'}
                    </button>
                </form>
            </div>
        </div>
    );
}
