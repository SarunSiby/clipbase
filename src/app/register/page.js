'use client';

import { useState, Suspense } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';

function RegisterForm() {
    const { register } = useAuth();
    const router = useRouter();
    const searchParams = useSearchParams();
    const defaultRole = searchParams.get('role') || 'clipper';

    const [role, setRole] = useState(defaultRole);
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            const user = await register(name, email, password, role);
            if (user.role === 'creator') {
                router.push('/creator/dashboard');
            } else {
                router.push('/clipper/dashboard');
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-card slide-up">
                <h1 className="auth-title">Join ClipBase</h1>
                <p className="auth-subtitle">Start earning or growing your content today</p>

                <div className="auth-tabs">
                    <button
                        className={`auth-tab ${role === 'clipper' ? 'active' : ''}`}
                        onClick={() => setRole('clipper')}
                    >
                        🎬 Clipper
                    </button>
                    <button
                        className={`auth-tab ${role === 'creator' ? 'active' : ''}`}
                        onClick={() => setRole('creator')}
                    >
                        🎥 Creator
                    </button>
                </div>

                {error && <div className="auth-error">{error}</div>}

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label className="form-label">Full Name</label>
                        <input
                            type="text"
                            className="form-input"
                            placeholder={role === 'clipper' ? 'Your clipper name' : 'Your channel name'}
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            required
                        />
                    </div>
                    <div className="form-group">
                        <label className="form-label">Email</label>
                        <input
                            type="email"
                            className="form-input"
                            placeholder="you@example.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>
                    <div className="form-group">
                        <label className="form-label">Password</label>
                        <input
                            type="password"
                            className="form-input"
                            placeholder="Min 6 characters"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            minLength={6}
                        />
                    </div>
                    <button
                        type="submit"
                        className="btn btn-primary btn-lg"
                        style={{ width: '100%', justifyContent: 'center' }}
                        disabled={loading}
                    >
                        {loading ? 'Creating account...' : `Sign up as ${role === 'clipper' ? 'Clipper' : 'Creator'}`}
                    </button>
                </form>

                <p className="auth-footer">
                    Already have an account?{' '}
                    <Link href={`/login?role=${role}`}>Sign in</Link>
                </p>
            </div>
        </div>
    );
}

export default function RegisterPage() {
    return (
        <Suspense fallback={<div className="loading"><div className="spinner" /></div>}>
            <RegisterForm />
        </Suspense>
    );
}
