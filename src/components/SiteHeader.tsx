import { NavLink, useNavigate } from 'react-router';
import { useQueryClient } from '@tanstack/react-query';
import { Plane, ArrowUpRight, LogOut } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { useSession } from './SessionContext';
export function SiteHeader({ dashboard = false }: { dashboard?: boolean }) {
  const { user } = useSession();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function signOut() {
    setBusy(true); setError('');
    await queryClient.cancelQueries(); queryClient.clear();
    const result = await supabase.auth.signOut();
    if (result.error) { setError('Sign out failed. Please try again.'); setBusy(false); return; }
    await navigate('/auth', { replace: true });
  }
  return <header className="site-header"><div className="header-inner">
    <NavLink end to="/" className="brand"><span className="brand-mark"><Plane size={21} /></span><span>Flight Price Notifier<span className="brand-sub">機票降價通知</span></span></NavLink>
    <div className="header-actions">{error && <span role="alert" className="text-destructive text-xs">{error}</span>}
    {dashboard ? <Button variant="outline" onClick={signOut} disabled={busy}><LogOut />{busy ? 'Signing out…' : 'Sign Out / 登出'}</Button> : <Button asChild><NavLink end to={user ? '/app' : '/auth'}>{user ? 'Dashboard / 儀表板' : 'Sign in / 登入'}<ArrowUpRight /></NavLink></Button>}
    </div></div></header>;
}
export function SiteFooter() { return <footer className="site-footer"><span>© 2026 Flight Price Notifier</span><span className="footer-note">Less searching. More going.</span></footer>; }
