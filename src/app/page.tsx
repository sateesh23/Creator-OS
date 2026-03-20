import Link from 'next/link';
import { Zap, BarChart3, Lightbulb, Sparkles, PenTool, ArrowRight, CheckCircle, MessageSquare, Calendar, Users, Search, Layers, Settings, TrendingUp } from 'lucide-react';

const modules = [
  { icon: BarChart3, title: 'Multi-Platform Analytics', description: 'Track Instagram, YouTube, LinkedIn & Twitter from one unified dashboard.' },
  { icon: Search, title: 'Competitor Research', description: 'Spy on competitors, detect outlier content, and reverse-engineer winning hooks.' },
  { icon: Lightbulb, title: 'AI Idea Engine', description: 'Turn competitor insights into original content ideas scored by virality potential.' },
  { icon: PenTool, title: 'Script Studio', description: 'Write scripts with AI assistance, plan B-roll, and manage version history.' },
  { icon: Calendar, title: 'Content Calendar', description: 'Schedule and visualize your posting cadence across all platforms.' },
  { icon: MessageSquare, title: 'AI Assistant', description: 'Get personalized strategy, hooks, and scripts based on your niche and audience.' },
  { icon: Layers, title: 'Kanban Pipeline', description: 'Move ideas from concept to published with a visual drag-and-drop board.' },
  { icon: TrendingUp, title: 'Outlier Detection', description: 'Automatically flag competitor posts performing 3x above their average.' },
];

const pricingTiers = [
  { name: 'Creator', price: '$29', period: '/mo', description: 'For individual creators getting started', features: ['1 Platform', '5 Competitors', '50 AI Generations/mo', 'Basic Analytics', 'Ideas Board', 'Script Editor'], accent: false },
  { name: 'Pro', price: '$79', period: '/mo', description: 'For serious creators scaling their content', features: ['4 Platforms', '25 Competitors', 'Unlimited AI Generations', 'Advanced Analytics', 'Content Calendar', 'Outlier Detection', 'Priority Support'], accent: true },
  { name: 'Agency', price: '$199', period: '/mo', description: 'For teams managing multiple creators', features: ['Unlimited Platforms', 'Unlimited Competitors', 'Unlimited AI Generations', 'Team Collaboration', 'White-label Reports', 'API Access', 'Dedicated Support', 'Custom Integrations'], accent: false },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen" style={{ background: 'var(--background)', color: 'var(--text-primary)' }}>
      {/* Nav */}
      <nav className="flex items-center justify-between px-6 lg:px-12 py-5 border-b sticky top-0 z-50 backdrop-blur-lg" style={{ borderColor: 'var(--border)', background: 'rgba(13,13,13,0.8)' }}>
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: 'var(--accent)' }}>
            <Zap className="w-4 h-4 text-white" />
          </div>
          <span className="text-lg font-bold tracking-tight"><span style={{ color: 'var(--accent)' }}>Creator</span> OS</span>
        </div>
        <div className="hidden md:flex items-center gap-8">
          <a href="#features" className="text-sm transition-colors hover:text-white" style={{ color: 'var(--text-secondary)' }}>Features</a>
          <a href="#pricing" className="text-sm transition-colors hover:text-white" style={{ color: 'var(--text-secondary)' }}>Pricing</a>
        </div>
        <div className="flex items-center gap-4">
          <Link href="/auth/login" className="text-sm font-medium transition-colors hover:text-white" style={{ color: 'var(--text-secondary)' }}>Sign In</Link>
          <Link href="/auth/signup" className="px-4 py-2 rounded-lg text-sm font-medium text-white transition-all hover:opacity-90" style={{ background: 'var(--accent)' }}>Get Started Free</Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="px-6 lg:px-12 py-24 lg:py-36 text-center max-w-5xl mx-auto">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-medium mb-8" style={{ background: 'rgba(232,32,58,0.1)', color: 'var(--accent)' }}>
          <Sparkles className="w-3.5 h-3.5" /> AI-Powered Content Intelligence
        </div>
        <h1 className="text-5xl lg:text-7xl font-bold leading-[1.1] mb-6 tracking-tight">
          The Operating System<br />
          <span className="text-gradient">for Creators</span>
        </h1>
        <p className="text-lg lg:text-xl max-w-2xl mx-auto mb-12 leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
          Reverse engineer winning content. Turn competitor insights into your own viral ideas, scripts, and scheduled posts — all powered by AI.
        </p>
        <div className="flex items-center justify-center gap-4 flex-wrap">
          <Link href="/auth/signup" className="inline-flex items-center gap-2 px-8 py-4 rounded-xl text-base font-semibold text-white transition-all hover:opacity-90" style={{ background: 'var(--accent)' }}>
            Start Free <ArrowRight className="w-4 h-4" />
          </Link>
          <a href="#features" className="px-8 py-4 rounded-xl text-base font-semibold border transition-all hover:bg-[var(--surface-2)]" style={{ color: 'var(--text-secondary)', borderColor: 'var(--border)' }}>
            See Features
          </a>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="px-6 lg:px-12 py-24 border-t" style={{ borderColor: 'var(--border)' }}>
        <div className="max-w-6xl mx-auto">
          <p className="text-sm font-semibold tracking-widest uppercase text-center mb-3" style={{ color: 'var(--accent)' }}>8 Powerful Modules</p>
          <h2 className="text-3xl lg:text-4xl font-bold text-center mb-4">Everything You Need to Dominate</h2>
          <p className="text-center mb-16 max-w-xl mx-auto" style={{ color: 'var(--text-secondary)' }}>From competitor research to AI script writing — all in one powerful workspace.</p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {modules.map((m) => {
              const Icon = m.icon;
              return (
                <div key={m.title} className="p-6 rounded-xl border transition-all hover:border-[var(--accent)]/30 hover:translate-y-[-2px]" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
                  <div className="w-11 h-11 rounded-lg flex items-center justify-center mb-4" style={{ background: 'rgba(232,32,58,0.1)' }}>
                    <Icon className="w-5 h-5" style={{ color: 'var(--accent)' }} />
                  </div>
                  <h3 className="font-bold text-white mb-2">{m.title}</h3>
                  <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{m.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="px-6 lg:px-12 py-24 border-t" style={{ borderColor: 'var(--border)' }}>
        <div className="max-w-5xl mx-auto">
          <p className="text-sm font-semibold tracking-widest uppercase text-center mb-3" style={{ color: 'var(--accent)' }}>Pricing</p>
          <h2 className="text-3xl lg:text-4xl font-bold text-center mb-4">Pick Your Plan</h2>
          <p className="text-center mb-16 max-w-xl mx-auto" style={{ color: 'var(--text-secondary)' }}>Start free, scale when you&apos;re ready.</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {pricingTiers.map((tier) => (
              <div key={tier.name} className="rounded-2xl p-8 border relative transition-all hover:translate-y-[-2px]" style={{ background: 'var(--surface)', borderColor: tier.accent ? 'var(--accent)' : 'var(--border)' }}>
                {tier.accent && <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full text-xs font-semibold text-white" style={{ background: 'var(--accent)' }}>Most Popular</div>}
                <h3 className="text-xl font-bold text-white mb-1">{tier.name}</h3>
                <p className="text-sm mb-6" style={{ color: 'var(--text-secondary)' }}>{tier.description}</p>
                <div className="mb-6"><span className="text-4xl font-bold text-white">{tier.price}</span><span className="text-sm" style={{ color: 'var(--text-muted)' }}>{tier.period}</span></div>
                <Link href="/auth/signup" className="block text-center w-full py-3 rounded-xl text-sm font-semibold text-white transition-all hover:opacity-90 mb-6" style={{ background: tier.accent ? 'var(--accent)' : 'var(--surface-2)' }}>
                  Get Started
                </Link>
                <ul className="space-y-3">
                  {tier.features.map((f) => (
                    <li key={f} className="flex items-center gap-2.5 text-sm"><CheckCircle className="w-4 h-4 shrink-0" style={{ color: 'var(--success)' }} /><span>{f}</span></li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-6 lg:px-12 py-24 border-t" style={{ borderColor: 'var(--border)' }}>
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-3xl lg:text-4xl font-bold mb-4">Ready to Create Smarter?</h2>
          <p className="mb-8" style={{ color: 'var(--text-secondary)' }}>Join thousands of creators using AI to grow faster.</p>
          <Link href="/auth/signup" className="inline-flex items-center gap-2 px-8 py-4 rounded-xl text-base font-semibold text-white transition-all hover:opacity-90" style={{ background: 'var(--accent)' }}>
            Get Started — It&apos;s Free <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      <footer className="px-6 lg:px-12 py-8 border-t text-center text-sm" style={{ borderColor: 'var(--border)', color: 'var(--text-muted)' }}>
        &copy; {new Date().getFullYear()} Creator OS. All rights reserved.
      </footer>
    </div>
  );
}
