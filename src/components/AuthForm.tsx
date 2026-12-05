import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from '@tanstack/react-router';
import { ArrowRight, Eye, EyeOff, LoaderCircle, LockKeyhole } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { supabase } from '@/integrations/supabase/client';
import { SiteHeader, SiteFooter } from './SiteHeader';
export function AuthForm({ signup = false }: { signup?: boolean }) {
  const navigate = useNavigate();
  const [email, setEmail] = useState(''); const [password, setPassword] = useState('');
  const [name, setName] = useState(''); const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false); const [error, setError] = useState('');
  const [message, setMessage] = useState(''); const [forgot, setForgot] = useState(false);
  async function submit(event: FormEvent) {
    event.preventDefault(); setBusy(true); setError(''); setMessage('');
    try {
      if (forgot) {
        const result = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/reset-password` });
        if (result.error) throw result.error;
        setMessage('If an account exists, a password reset link has been sent.'); return;
      }
      const result = signup
        ? await supabase.auth.signUp({ email, password, options: { emailRedirectTo: window.location.origin, data: { display_name: name.trim() } } })
        : await supabase.auth.signInWithPassword({ email, password });
      if (result.error) throw result.error;
      if (!result.data.session) { setMessage('Check your email to confirm your account before signing in.'); return; }
      await navigate({ to: '/app' });
    } catch (err) { setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.'); }
    finally { setBusy(false); }
  }
  return <div className="page-shell"><SiteHeader /><main className="auth-main"><div className="auth-panel">
    <span className="section-kicker">YOUR NEXT TRIP STARTS HERE</span>
    <h1>{forgot ? 'Reset your password' : signup ? 'Create your account' : 'Welcome back'}</h1>
    <p className="auth-subtitle">{forgot ? '輸入 email，取得密碼重設連結。' : signup ? '準備好下一趟說走就走的旅行。' : '登入，讓好價格來找你。'}</p>
    <form onSubmit={submit} className="auth-form">
      {signup && !forgot && <label>Display name / 顯示名稱 <span className="optional">(optional)</span><Input autoComplete="nickname" value={name} onChange={e => setName(e.target.value)} maxLength={80} placeholder="Your name" /></label>}
      <label>Email / 電子郵件<Input type="email" autoComplete="email" placeholder="you@example.com" required value={email} onChange={e => setEmail(e.target.value)} /></label>
      {!forgot && <label>Password / 密碼<div className="password-field"><Input type={show ? 'text' : 'password'} autoComplete={signup ? 'new-password' : 'current-password'} minLength={6} required value={password} onChange={e => setPassword(e.target.value)} placeholder={signup ? 'At least 6 characters' : 'Enter your password'} /><Button type="button" variant="ghost" size="icon" aria-label={show ? 'Hide password' : 'Show password'} title={show ? 'Hide password' : 'Show password'} onClick={() => setShow(!show)}>{show ? <EyeOff /> : <Eye />}</Button></div></label>}
      {!signup && !forgot && <Button type="button" variant="link" className="forgot-link" onClick={() => { setForgot(true); setError(''); }}>Forgot password?</Button>}
      {error && <p className="form-error" role="alert">{error}</p>}{message && <p className="form-message" role="status">{message}</p>}
      <Button size="lg" className="submit-button" disabled={busy}>{busy ? <LoaderCircle className="animate-spin" /> : <>{forgot ? 'Send reset link' : signup ? 'Sign up / 註冊' : 'Sign in / 登入'}<ArrowRight /></>}</Button>
    </form>
    <p className="auth-switch">{forgot ? <Button variant="link" onClick={() => { setForgot(false); setMessage(''); }}>Back to sign in</Button> : signup ? <>Already have an account? <Link to="/auth">Sign in</Link></> : <>New here? <Link to="/signup">Create an account</Link></>}</p>
    <div className="auth-security"><LockKeyhole size={13} />Your account. Your next adventure.</div>
  </div></main><SiteFooter /></div>;
}
