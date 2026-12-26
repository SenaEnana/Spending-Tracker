import { useState } from 'react';
import { KeyRound, Wallet } from 'lucide-react';
import { requestPasswordReset, saveNewPassword } from '../services/spendingApi';

export function SignIn({ onSignIn }) {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [createAccount, setCreateAccount] = useState(false);
    const [mode, setMode] = useState(window.location.pathname === '/reset-password' ? 'reset' : 'account');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);
    const [busy, setBusy] = useState(false);

    async function submit(event) {
        event.preventDefault();
        setBusy(true);
        setError('');
        setSuccess(false);
        try {
            if (mode === 'forgot') {
                await requestPasswordReset(email);
                setError('If an account exists for that email, a reset link will be sent.');
                setSuccess(true);
            } else if (mode === 'reset') {
                const params = new URLSearchParams(window.location.search);
                const resetEmail = params.get('email') || email;
                const token = params.get('token');
                if (!token || !resetEmail) throw new Error('This reset link is incomplete. Request a new one.');
                await saveNewPassword(resetEmail, token, password);
                window.history.replaceState({}, '', '/');
                setMode('account');
                setCreateAccount(false);
                setEmail(resetEmail);
                setPassword('');
                setError('Password updated. Sign in with your new password.');
                setSuccess(true);
            } else {
                await onSignIn(email, password, createAccount);
            }
        } catch (failure) {
            setError(failure.message || 'Sign-in failed. Please try again.');
        } finally {
            setBusy(false);
        }
    }

    return <main className="signin-shell">
        <form className="signin-card" onSubmit={submit}>
            <span className="signin-brand"><span className="brand-icon"><Wallet size={21} /></span> pocket<span className="brand-accent">wise</span></span>
            <p className="eyebrow">YOUR PERSONAL FINANCE DASHBOARD</p>
            <h1>{mode === 'forgot' ? 'Reset your password' : mode === 'reset' ? 'Choose a new password' : createAccount ? 'Create your account' : 'Welcome back'}</h1>
            <p className="signin-copy">{mode === 'forgot' ? 'Enter your account email and we’ll send a reset link if an account exists.' : mode === 'reset' ? 'Choose a new password for your account.' : createAccount ? 'Create an account to keep your spending data private to you.' : 'Sign in to open your spending dashboard.'}</p>
            {mode !== 'reset' && <div className="signin-field">
                <label htmlFor="signin-email">Email address</label>
                <input id="signin-email" autoFocus type="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={event => setEmail(event.target.value)} required />
            </div>}
            {mode !== 'forgot' && <div className="signin-field">
                <label htmlFor="signin-password">{mode === 'reset' ? 'New password' : 'Password'}</label>
                <input id="signin-password" type="password" autoComplete={createAccount || mode === 'reset' ? 'new-password' : 'current-password'} minLength="10" placeholder={createAccount || mode === 'reset' ? 'At least 10 characters' : 'Enter your password'} value={password} onChange={event => setPassword(event.target.value)} required />
            </div>}
            {error && <p className={success ? 'signin-success' : 'signin-error'} role="status">{error}</p>}
            <button className="primary-button" disabled={busy}><KeyRound size={16} /> {busy ? 'Please wait…' : mode === 'forgot' ? 'Send reset link' : mode === 'reset' ? 'Update password' : createAccount ? 'Create account' : 'Sign in'}</button>
            {mode === 'account' && !createAccount && <button type="button" className="auth-switch" onClick={() => { setMode('forgot'); setError(''); }}>Forgot password?</button>}
            {mode === 'account' && <button type="button" className="auth-switch" onClick={() => { setCreateAccount(!createAccount); setError(''); }}>
                {createAccount ? 'Already have an account? Sign in' : 'New here? Create an account'}
            </button>}
            {mode !== 'account' && <button type="button" className="auth-switch" onClick={() => { window.history.replaceState({}, '', '/'); setMode('account'); setError(''); }}>Back to sign in</button>}
        </form>
    </main>;
}
