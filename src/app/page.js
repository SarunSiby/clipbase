'use client';

import Link from 'next/link';
import { Scissors, DollarSign, BarChart3, Upload, Eye, Zap, TrendingUp, Users } from 'lucide-react';

export default function HomePage() {
  return (
    <div className="page-wrapper" style={{ paddingTop: 0 }}>
      {/* Hero */}
      <section className="hero">
        <div className="container">
          <h1 className="hero-title slide-up">
            Clip. Post. <span>Earn.</span>
          </h1>
          <p className="hero-subtitle slide-up" style={{ animationDelay: '0.1s' }}>
            The marketplace where content creators launch campaigns and clippers earn money
            by creating viral clips. Powered by YouTube view tracking.
          </p>
          <div className="hero-cta slide-up" style={{ animationDelay: '0.2s' }}>
            <Link href="/register?role=clipper" className="btn btn-primary btn-lg">
              <Scissors size={18} /> Start Clipping
            </Link>
            <Link href="/register?role=creator" className="btn btn-secondary btn-lg">
              <Upload size={18} /> Launch Campaign
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="features">
        <div className="container">
          <h2 className="section-title">
            Why <span style={{ background: 'var(--gradient-hero)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>ClipBase</span>?
          </h2>
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon"><DollarSign size={24} /></div>
              <h3 className="feature-title">Pay Per View</h3>
              <p className="feature-text">
                Earn $0.50 – $6.00 per 1K views. Set your own rates and budget per campaign.
              </p>
            </div>
            <div className="feature-card">
              <div className="feature-icon"><Eye size={24} /></div>
              <h3 className="feature-title">YouTube Tracking</h3>
              <p className="feature-text">
                View counts sync directly from YouTube Data API. Real numbers, real earnings.
              </p>
            </div>
            <div className="feature-card">
              <div className="feature-icon"><BarChart3 size={24} /></div>
              <h3 className="feature-title">Live Dashboard</h3>
              <p className="feature-text">
                Track submissions, views, and earnings in real-time from your personalized dashboard.
              </p>
            </div>
            <div className="feature-card">
              <div className="feature-icon"><Zap size={24} /></div>
              <h3 className="feature-title">Instant Submit</h3>
              <p className="feature-text">
                Just paste your YouTube URL. We auto-detect thumbnails and track views for you.
              </p>
            </div>
            <div className="feature-card">
              <div className="feature-icon"><TrendingUp size={24} /></div>
              <h3 className="feature-title">Scale Your Reach</h3>
              <p className="feature-text">
                Creators get hundreds of clips across social media. Organic reach, no ad spend.
              </p>
            </div>
            <div className="feature-card">
              <div className="feature-icon"><Users size={24} /></div>
              <h3 className="feature-title">Two Sided Market</h3>
              <p className="feature-text">
                Creators set budgets, clippers earn payouts. A fair, transparent marketplace.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="how-it-works">
        <div className="container">
          <h2 className="section-title">How It Works</h2>
          <div style={{ marginBottom: 40 }}>
            <h3 style={{ textAlign: 'center', color: 'var(--accent-light)', fontSize: 14, textTransform: 'uppercase', letterSpacing: 2, marginBottom: 24 }}>
              For Creators
            </h3>
            <div className="steps">
              <div className="step">
                <div className="step-number">1</div>
                <h4 className="step-title">Create Campaign</h4>
                <p className="step-text">Post your video URL, set a payout rate per 1K views, and define your budget.</p>
              </div>
              <div className="step">
                <div className="step-number">2</div>
                <h4 className="step-title">Review Clips</h4>
                <p className="step-text">Clippers submit their clip URLs. Approve or reject submissions.</p>
              </div>
              <div className="step">
                <div className="step-number">3</div>
                <h4 className="step-title">Track Results</h4>
                <p className="step-text">See total views, clip count, and budget usage from your dashboard.</p>
              </div>
            </div>
          </div>
          <div>
            <h3 style={{ textAlign: 'center', color: 'var(--green)', fontSize: 14, textTransform: 'uppercase', letterSpacing: 2, marginBottom: 24 }}>
              For Clippers
            </h3>
            <div className="steps">
              <div className="step">
                <div className="step-number">1</div>
                <h4 className="step-title">Browse Campaigns</h4>
                <p className="step-text">Find campaigns with the best payout rates and remaining budgets.</p>
              </div>
              <div className="step">
                <div className="step-number">2</div>
                <h4 className="step-title">Create & Post Clip</h4>
                <p className="step-text">Make a clip from the source video, post it on YouTube, then submit the URL.</p>
              </div>
              <div className="step">
                <div className="step-number">3</div>
                <h4 className="step-title">Earn Per View</h4>
                <p className="step-text">Views are synced from YouTube. Earnings accumulate based on the payout rate.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section style={{ padding: '80px 0', textAlign: 'center' }}>
        <div className="container">
          <h2 style={{ fontSize: 32, fontWeight: 800, marginBottom: 16 }}>
            Ready to start earning?
          </h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: 32 }}>
            Join ClipBase today — it&apos;s free.
          </p>
          <Link href="/register" className="btn btn-primary btn-lg">
            Get Started Free
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer style={{ borderTop: '1px solid var(--border)', padding: '24px 0', textAlign: 'center' }}>
        <div className="container">
          <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
            © 2026 ClipBase. Built for creators and clippers.
          </p>
        </div>
      </footer>
    </div>
  );
}
