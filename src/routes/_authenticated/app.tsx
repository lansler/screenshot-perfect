import { createFileRoute } from '@tanstack/react-router';
import { useSuspenseQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { useState, type FormEvent } from 'react';
import { Bell, ArrowRight, Save, Check, Globe, UserRound } from 'lucide-react';
import { SiteHeader, SiteFooter } from '@/components/SiteHeader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { profileQuery } from '@/lib/profile-query';
import { updateProfile } from '@/lib/profile.functions';
export const Route = createFileRoute('/_authenticated/app')({ loader: async ({ context }) => { await context.queryClient.ensureQueryData(profileQuery(context.user.id)); }, head: () => ({ meta: [{ title: 'Your dashboard | Flight Price Notifier' }, { name: 'description', content: 'Your flight route dashboard and account preferences.' }, { property: 'og:title', content: 'Your dashboard | Flight Price Notifier' }, { property: 'og:description', content: 'Manage your Flight Price Notifier account.' }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary' }, { name: 'robots', content: 'noindex' }] }), component: Dashboard });
function Dashboard() {
  const { user } = Route.useRouteContext();
  const { data: profile } = useSuspenseQuery(profileQuery(user.id));
  const [name, setName] = useState(profile.display_name); const [language, setLanguage] = useState<'zh-TW' | 'en'>(profile.preferences.language);
  const queryClient = useQueryClient(); const save = useServerFn(updateProfile);
  const mutation = useMutation({ mutationFn: save, onSuccess: async () => { await queryClient.invalidateQueries({ queryKey: ['profile', user.id] }); } });
  function submit(event: FormEvent) { event.preventDefault(); mutation.mutate({ data: { display_name: name, preferences: { language } } }); }
  return <div className="page-shell"><SiteHeader dashboard /><main className="dashboard-main">
    <span className="section-kicker">YOUR NEXT ADVENTURE</span><h1>Hi {user.email}</h1>
    <div className="dashboard-placeholder"><span className="large-icon"><Bell size={30} /></span><span className="coming-badge">COMING SOON <ArrowRight size={12} /></span>
    <h2>{profile.preferences.language === 'en' ? 'Your next trip is on the horizon.' : '下一趟旅行，值得期待。'}</h2>
    <p>你的航線追蹤儀表板即將上線 — 下一個里程碑會加上訂閱航線的功能。</p><p className="english-copy">Your dashboard is coming soon. Route-subscription will be added in the next milestone.</p></div>
    <section className="profile-section"><div className="profile-heading"><UserRound size={20} /><h2>Account preferences / 帳戶偏好</h2></div>
    <form className="profile-form" onSubmit={submit}><label>Display name / 顯示名稱<Input value={name} maxLength={80} onChange={e => { setName(e.target.value); mutation.reset(); }} placeholder="Your name" /></label>
    <fieldset><legend><Globe size={15} /> Preferred language / 偏好語言</legend><div className="language-options"><Button type="button" variant={language === 'zh-TW' ? 'secondary' : 'outline'} aria-pressed={language === 'zh-TW'} onClick={() => { setLanguage('zh-TW'); mutation.reset(); }}>繁體中文</Button><Button type="button" variant={language === 'en' ? 'secondary' : 'outline'} aria-pressed={language === 'en'} onClick={() => { setLanguage('en'); mutation.reset(); }}>English</Button></div></fieldset>
    <Button type="submit" disabled={mutation.isPending}>{mutation.isSuccess ? <Check /> : <Save />}{mutation.isPending ? 'Saving…' : mutation.isSuccess ? 'Saved / 已儲存' : 'Save preferences / 儲存偏好'}</Button>
    {mutation.error && <p role="alert" className="form-error">{mutation.error.message}</p>}
    </form></section>
  </main><SiteFooter /></div>;
}
