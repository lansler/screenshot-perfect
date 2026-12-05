import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useEffect, useState, type FormEvent } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { SiteHeader, SiteFooter } from '@/components/SiteHeader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
export const Route = createFileRoute('/reset-password')({ ssr: false, head: () => ({ meta: [{ title: 'Reset password | Flight Price Notifier' }, { name: 'description', content: 'Securely reset your Flight Price Notifier password.' }, { property: 'og:title', content: 'Reset password | Flight Price Notifier' }, { property: 'og:description', content: 'Choose a new password for your account.' }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary' }] }), component: ResetPassword });
function ResetPassword() {
 const [valid, setValid] = useState(false); const [password, setPassword] = useState(''); const [error, setError] = useState(''); const [busy, setBusy] = useState(false); const navigate = useNavigate();
 useEffect(() => { const recovery = window.location.hash.includes('type=recovery'); setValid(recovery); if (!recovery) setError('Open the password reset link from your email to continue.'); }, []);
 async function submit(e: FormEvent) { e.preventDefault(); setBusy(true); const { error: failure } = await supabase.auth.updateUser({ password }); if (failure) { setError(failure.message); setBusy(false); return; } await navigate({ to: '/app' }); }
 return <div className="page-shell"><SiteHeader /><main className="auth-main"><div className="auth-panel"><h1>Choose a new password</h1><form className="auth-form" onSubmit={submit}><label>New password<Input type="password" autoComplete="new-password" minLength={6} required value={password} onChange={e => setPassword(e.target.value)} /></label>{error && <p role="alert" className="form-error">{error}</p>}<Button disabled={!valid || busy}>Update password</Button></form></div></main><SiteFooter /></div>;
}
