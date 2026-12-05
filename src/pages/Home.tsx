import { NavLink } from 'react-router';
import { ArrowRight, Plane, Radar, Mail, CircleCheck, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SiteHeader, SiteFooter } from '@/components/SiteHeader';
import { useSession } from '@/components/SessionContext';
const features = [
 { icon: Radar, title: '盯緊熱門航線', english: 'Always-on route watching', description: '持續監控台北出發的熱門航線（東京、首爾、倫敦），自動抓最低票價。' },
 { icon: Mail, title: '達標自動通知', english: 'Target-price email alerts', description: '低於你設定的目標價，就寄 email 提醒你，附上立即訂購連結。' },
 { icon: CircleCheck, title: '隨時取消', english: 'Cancel anytime', description: '月訂閱制，不想用隨時停，沒有綁約。' },
];
export function Home() {
 const { user } = useSession();
 return <div className="page-shell"><SiteHeader /><main>
 <section className="hero"><img className="hero-image" src="/meadow-cottage.webp" width={394} height={699} alt="A winding dirt path through fields of blue flowers leading to a stone cottage" fetchPriority="high" /><div className="hero-content">
 <div className="hero-eyebrow"><Sparkles size={14} />YOUR BUDGET. YOUR NEXT ADVENTURE.</div>
 <h1><span>Flight Price</span><span>Notifier</span></h1>
 <p className="hero-value">設定航線與目標價，<br className="sm:hidden" />機票降價就通知你</p>
 <p className="hero-subtitle">Set a route and a target price — we email you when the fare drops.</p>
 <Button size="lg" asChild className="hero-cta"><NavLink end to={user ? '/app' : '/signup'}>{user ? 'Your dashboard / 儀表板' : 'Start your journey / 免費註冊'}<ArrowRight /></NavLink></Button>
 <p className="hero-note">不用每天查票價，把時間留給期待。</p>
 <div className="route-row"><span className="route-label">DEPARTING FROM TAIPEI</span><span className="route-chip">TPE<Plane />TYO <span>東京</span></span><span className="route-chip">TPE<Plane />SEL <span>首爾</span></span><span className="route-chip">TPE<Plane />LON <span>倫敦</span></span></div>
 </div></section>
 <section className="features"><span className="section-kicker">GOOD FARES. ZERO GUESSWORK.</span><div className="features-heading"><h2>好價格，不必苦等。</h2><p>A little less searching. A lot more possibility.</p></div><div className="feature-grid">{features.map((feature, i) => <article className="feature-card" key={feature.title}><span className="feature-number">0{i + 1}</span><div className="feature-icon"><feature.icon size={21} /></div><h3>{feature.title}</h3><p className="feature-english">{feature.english}</p><p className="feature-description">{feature.description}</p></article>)}</div></section>
 </main><SiteFooter /></div>;
}
