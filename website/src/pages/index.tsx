import React, { Suspense, lazy, useState, useEffect } from 'react';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  Blocks,
  Building2,
  Users,
  Globe,
  Layers,
  Shield,
  Code2,
  Server,
  FileText,
  GitBranch,
  Network,
  Lock,
  ChevronDown,
  Activity,
  TrendingUp,
  Clock,
  Zap,
} from 'lucide-react';
import { AnimatedSection, StaggerContainer, FadeIn } from '@site/src/components/AnimatedSection';
import { SpotlightCard } from '@site/src/components/SpotlightCard';
import { useCountUp, useTypingEffect } from '@site/src/hooks/useCountUp';

const NetworkGlobeHero = lazy(() => import('@site/src/components/NetworkGlobe').then(m => ({ default: m.NetworkGlobeHero })));
const AntiGravityField = lazy(() => import('@site/src/components/AntiGravityField').then(m => ({ default: m.AntiGravityField })));

// ─── Data ────────────────────────────────────────────────────────────────────

const stats = [
  { value: '2,000+', label: 'Transactions per second', icon: TrendingUp, color: '#34d399' },
  { value: '< $0.001', label: 'Average fee', icon: Activity, color: '#60a5fa' },
  { value: '99.99%', label: 'Network uptime', icon: Clock, color: '#a78bfa' },
  { value: '2s', label: 'Finality', icon: Globe, color: '#fb923c' },
];

const typingWords = ['global finance.', 'trade networks.', 'real-world assets.', 'decentralized infrastructure.'];

const liveStats = [
  { label: 'Active Masternodes', value: '108', color: '#34d399' },
  { label: 'Standby Nodes', value: '~1,200', color: '#60a5fa' },
  { label: 'Block Time', value: '2.0s', color: '#a78bfa' },
  { label: 'Network', value: 'Mainnet', color: '#fb923c' },
];

const regionLegend = [
  { label: 'Asia-Pacific', color: '#38bdf8' },
  { label: 'Europe', color: '#818cf8' },
  { label: 'Americas', color: '#34d399' },
  { label: 'Middle East & Africa', color: '#f472b6' },
];

const features = [
  {
    icon: Globe,
    title: 'Ethereum Compatible',
    description: 'Migrate Ethereum projects to XDC with zero code changes. Full EVM, same tools, 10× cheaper.',
  },
  {
    icon: Building2,
    title: 'Trade Finance Focus',
    description: 'Purpose-built for decentralized finance and global trade with ISO 20022 compliance.',
  },
  {
    icon: Layers,
    title: 'Strong Ecosystem',
    description: 'Leading RPC providers, wallets, explorers, data indices, and developer grants.',
  },
  {
    icon: Zap,
    title: 'High Performance',
    description: 'Enterprise-grade hybrid blockchain: 2,000+ TPS, near-instant finality, minimal fees.',
  },
  {
    icon: Shield,
    title: 'Secure Consensus',
    description: 'XDPoS delegated proof of stake with double validation — decentralized and enterprise-safe.',
  },
  {
    icon: Blocks,
    title: 'Asset Tokenization',
    description: 'XRC-20/721/1155 standards with native support for real-world asset tokenization.',
  },
];

const paths = [
  { icon: Code2, title: 'Developers', description: 'Build smart contracts, deploy dApps, and integrate with XDC.', href: '/smartcontract' },
  { icon: Server, title: 'Validators', description: 'Run a masternode, stake XDC, and secure the network.', href: '/xdcchain/developers/node_operators/masternode' },
  { icon: Building2, title: 'Enterprise', description: 'Trade finance, RWA tokenization, ISO 20022, and private subnets.', href: '/enterprise' },
  { icon: Users, title: 'Users', description: 'Learn the basics, set up a wallet, and start using XDC.', href: '/learn' },
];

const popularLinks = [
  { icon: Globe, title: 'XDC Chain', description: 'Get started with XDC Network.', href: '/xdcchain' },
  { icon: FileText, title: 'Whitepaper', description: 'Technical and business whitepaper.', href: '/whitepaper/technical' },
  { icon: Network, title: 'RPC Endpoints', description: 'Mainnet and testnet RPC reference.', href: '/xdcchain/developers/rpc' },
  { icon: Server, title: 'Run a Node', description: 'XDC masternode setup and guides.', href: '/xdcchain/developers/node_operators/masternode' },
  { icon: Code2, title: 'Smart Contracts', description: 'Deploy and interact with contracts.', href: '/smartcontract' },
  { icon: Lock, title: 'XDC Subnet', description: 'Private chain within XDC ecosystem.', href: '/subnet/overview' },
];

const interactiveFeatures = [
  {
    icon: Activity,
    title: 'Gas Fee Calculator',
    description: 'Compute real-time XDC transaction costs vs. Ethereum and BNB.',
    href: '/learn/gas-fees',
    badge: 'Interactive',
  },
  {
    icon: GitBranch,
    title: 'Consensus Visualizer',
    description: 'Watch the XDPoS 108-node voting flow in action.',
    href: '/learn/xdpos-explained',
    badge: '3D',
  },
  {
    icon: Network,
    title: 'Bridge Visualizer',
    description: 'Step through the cross-chain asset transfer process.',
    href: '/interoperability',
    badge: 'Interactive',
  },
  {
    icon: Blocks,
    title: 'Staking Calculator',
    description: 'Estimate APY rewards for masternodes and delegators.',
    href: '/learn/rewards',
    badge: 'Calculator',
  },
];

// ─── Components ───────────────────────────────────────────────────────────────

function AnimatedCounter({ value, className }: { value: string; className?: string }) {
  const { ref, displayValue } = useCountUp(value, 1600);
  return (
    <div ref={ref} className={className}>
      {displayValue}
    </div>
  );
}

function ScrollIndicator() {
  return (
    <motion.div
      className="absolute bottom-6 left-1/2 z-10 -translate-x-1/2 flex flex-col items-center gap-1 text-muted-foreground"
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 1, duration: 0.6 }}
    >
      <span className="text-[10px] uppercase tracking-widest">Scroll</span>
      <motion.div
        animate={{ y: [0, 6, 0] }}
        transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
      >
        <ChevronDown className="h-4 w-4" />
      </motion.div>
    </motion.div>
  );
}

function FeatureCard({ icon: Icon, title, description }: { icon: React.ElementType; title: string; description: string }) {
  return (
    <SpotlightCard className="rounded-xl">
      <div className="group relative rounded-xl bg-background p-6 shadow-border transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_0_0_1px_var(--ifm-color-primary-light),0_12px_24px_-8px_rgba(0,0,0,0.10)] dark:hover:shadow-[0_0_0_1px_var(--ifm-color-primary-light),0_12px_24px_-8px_rgba(0,0,0,0.4)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50">
        <div className="absolute inset-x-0 top-0 h-px rounded-t-xl bg-gradient-to-r from-transparent via-primary/30 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" aria-hidden="true" />
        <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary transition-colors duration-200 group-hover:bg-primary/15">
          <Icon className="h-5 w-5" />
        </div>
        <h3 className="text-base font-semibold text-foreground">{title}</h3>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{description}</p>
      </div>
    </SpotlightCard>
  );
}

function PathCard({ icon: Icon, title, description, href }: { icon: React.ElementType; title: string; description: string; href: string }) {
  return (
    <Link to={href} className="group relative block rounded-xl no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50">
        <SpotlightCard className="rounded-xl">
          <div className="relative h-full rounded-xl bg-background p-6 shadow-border transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_0_0_1px_var(--ifm-color-primary-light),0_12px_24px_-8px_rgba(0,0,0,0.10)] dark:hover:shadow-[0_0_0_1px_var(--ifm-color-primary-light),0_12px_24px_-8px_rgba(0,0,0,0.4)]">
          <div className="absolute inset-x-0 top-0 h-px rounded-t-xl bg-gradient-to-r from-transparent via-primary/30 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" aria-hidden="true" />
          <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-muted text-foreground transition-all duration-200 group-hover:bg-primary/10 group-hover:text-primary">
            <Icon className="h-5 w-5" />
          </div>
          <h3 className="text-base font-semibold text-foreground transition-colors duration-200 group-hover:text-primary">{title}</h3>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{description}</p>
        </div>
      </SpotlightCard>
    </Link>
  );
}

function PopularCard({ icon: Icon, title, description, href, external }: { icon: React.ElementType; title: string; description: string; href: string; external?: boolean }) {
  const Wrapper = external ? 'a' : Link;
  return (
    <Wrapper
      href={href}
      to={external ? undefined : href}
      target={external ? '_blank' : undefined}
      rel={external ? 'noopener noreferrer' : undefined}
      className="group relative block rounded-xl no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
    >
      <SpotlightCard className="rounded-xl">
        <div className="relative flex items-start gap-4 rounded-xl bg-background p-5 shadow-border transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_0_0_1px_var(--ifm-color-primary-light),0_12px_24px_-8px_rgba(0,0,0,0.10)] dark:hover:shadow-[0_0_0_1px_var(--ifm-color-primary-light),0_12px_24px_-8px_rgba(0,0,0,0.4)]">
          <div className="absolute inset-x-0 top-0 h-px rounded-t-xl bg-gradient-to-r from-transparent via-primary/30 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" aria-hidden="true" />
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-muted text-foreground transition-all duration-200 group-hover:bg-primary/10 group-hover:text-primary">
            <Icon className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1">
              <h4 className="text-sm font-semibold text-foreground transition-colors duration-200 group-hover:text-primary">{title}</h4>
              {external && <ArrowUpRight className="h-3 w-3 text-muted-foreground opacity-0 transition-opacity duration-200 group-hover:opacity-100" />}
            </div>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{description}</p>
          </div>
        </div>
      </SpotlightCard>
    </Wrapper>
  );
}

function InteractiveCard({ icon: Icon, title, description, href, badge }: { icon: React.ElementType; title: string; description: string; href: string; badge: string }) {
  return (
    <Link to={href} className="group relative block rounded-xl no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50">
      <SpotlightCard className="rounded-xl">
        <div className="relative h-full rounded-xl border border-border/70 bg-background/60 p-5 backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:bg-background hover:shadow-[0_12px_32px_-8px_rgba(30,144,255,0.15)] dark:border-border/30 dark:hover:border-primary/30">
          <div className="absolute inset-x-0 top-0 h-px rounded-t-xl bg-gradient-to-r from-transparent via-primary/40 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" aria-hidden="true" />
          <div className="mb-3 flex items-center justify-between">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Icon className="h-4 w-4" />
            </div>
            <span className="rounded-full border border-primary/25 bg-primary/8 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-primary">
              {badge}
            </span>
          </div>
          <h3 className="text-sm font-semibold text-foreground transition-colors duration-200 group-hover:text-primary">{title}</h3>
          <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">{description}</p>
          <div className="mt-3 flex items-center gap-1 text-xs font-medium text-primary opacity-0 transition-opacity duration-200 group-hover:opacity-100">
            Try it <ArrowRight className="h-3 w-3" />
          </div>
        </div>
      </SpotlightCard>
    </Link>
  );
}

// Animated live counter
function LiveStat({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div className="flex flex-shrink-0 items-center gap-2 rounded-lg border border-border/50 bg-background/70 px-3 py-2 backdrop-blur-sm dark:border-border/30">
      <span className="relative flex h-2 w-2">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full opacity-60" style={{ backgroundColor: color }} />
        <span className="relative inline-flex h-2 w-2 rounded-full" style={{ backgroundColor: color }} />
      </span>
      <span className="text-xs font-semibold" style={{ color }}>{value}</span>
      <span className="text-xs text-muted-foreground">{label}</span>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function Home(): JSX.Element {
  const { siteConfig } = useDocusaurusContext();
  const [globeLoaded, setGlobeLoaded] = useState(false);
  const { text: typedText, showCursor } = useTypingEffect(typingWords, 120, 60, 2200);

  useEffect(() => {
    const t = setTimeout(() => setGlobeLoaded(true), 200);
    return () => clearTimeout(t);
  }, []);

  return (
    <Layout title={siteConfig.title} description="Build the future of decentralized finance on XDC Chain">
      <main className="relative w-full overflow-hidden">

        {/* ═══════════════════════════════════════════════════════════
            HERO: Globe behind centered text
        ════════════════════════════════════════════════════════════ */}
        <section className="relative flex min-h-screen w-full flex-col items-center justify-start overflow-hidden px-4 pb-24 pt-28 sm:px-6 lg:px-8 lg:pt-32">
          {/* Globe background — full screen directly on landing page */}
          <div className="pointer-events-none absolute inset-0 z-0 opacity-95 dark:opacity-90">
            {globeLoaded && (
              <Suspense fallback={null}>
                <NetworkGlobeHero className="h-full w-full" />
              </Suspense>
            )}
          </div>

          {/* Vignette so text stays readable */}
          <div className="pointer-events-none absolute inset-0 z-0 bg-[radial-gradient(ellipse_75%_65%_at_50%_45%,transparent_25%,var(--ifm-background-color)_85%)]" />
          <div className="pointer-events-none absolute inset-0 z-0 bg-gradient-to-b from-background via-transparent to-background" />

          <div className="relative z-10 mx-auto w-full max-w-7xl px-4 text-center sm:px-6 lg:px-8">
            {/* Badge */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            >
              <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-background/80 px-4 py-1.5 text-xs font-medium text-primary backdrop-blur-sm">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-60" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
                </span>
                108 Active Masternodes · XDC Network Live
              </span>
            </motion.div>

            {/* Headline */}
            <motion.h1
              className="mx-auto mt-7 max-w-4xl text-[clamp(2.5rem,6vw,5rem)] font-semibold leading-[1.08] tracking-[-0.03em] text-foreground"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            >
              The blockchain for{' '}
              <span className="text-gradient-shimmer whitespace-normal">
                {typedText}
                <span
                  className="inline-block w-[3px] align-middle"
                  style={{
                    height: '0.85em',
                    background: 'var(--ifm-color-primary)',
                    marginLeft: '2px',
                    opacity: showCursor ? 1 : 0,
                    transition: 'opacity 0.1s ease',
                    borderRadius: '1px',
                  }}
                  aria-hidden="true"
                />
              </span>
            </motion.h1>

            {/* Subtext */}
            <motion.p
              className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-muted-foreground sm:text-xl"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
            >
              Build dApps, tokenize real-world assets, and move money globally on the XDC Network — 
              fast, scalable, and sub-cent transaction fees.
            </motion.p>

            {/* CTAs */}
            <motion.div
              className="mt-8 flex flex-wrap justify-center gap-3"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
            >
              <Link
                to="/learn"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-primary px-8 text-sm font-semibold text-white no-underline shadow-lg shadow-primary/25 transition-all duration-200 hover:-translate-y-0.5 hover:bg-primary/90 hover:shadow-xl hover:shadow-primary/30"
              >
                Start Learning <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/smartcontract"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-border bg-background/80 px-8 text-sm font-medium text-foreground no-underline backdrop-blur-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-muted hover:border-primary/30"
              >
                Build on XDC
              </Link>
            </motion.div>
          </div>
        </section>

        {/* Stats bar */}
        <section className="border-y bg-muted/30">
          <div className="mx-auto grid max-w-7xl grid-cols-2 divide-x divide-border md:grid-cols-4">
            {stats.map((stat) => {
              const Icon = stat.icon;
              return (
                <div key={stat.label} className="flex flex-col items-center gap-2 px-4 py-8 text-center">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full" style={{ backgroundColor: `${stat.color}15`, color: stat.color }}>
                    <Icon className="h-4 w-4" />
                  </div>
                  <AnimatedCounter value={stat.value} className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl" />
                  <div className="text-xs font-medium text-muted-foreground">{stat.label}</div>
                </div>
              );
            })}
          </div>
        </section>

        {/* ═══════════════════════════════════════════════════════════
            INTERACTIVE FEATURES — preview of doc widgets
        ════════════════════════════════════════════════════════════ */}
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <AnimatedSection className="flex flex-col items-start gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-primary">Interactive Docs</p>
              <h2 className="mt-1 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                Learn by doing, not <span className="text-gradient-shimmer">reading</span>
              </h2>
            </div>
            <p className="max-w-md text-sm text-muted-foreground">
              Every major concept in the docs has an interactive widget — calculators, visualizers, 3D simulations.
            </p>
          </AnimatedSection>

          <StaggerContainer className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4" staggerDelay={0.07}>
            {interactiveFeatures.map(f => (
              <InteractiveCard key={f.title} {...f} />
            ))}
          </StaggerContainer>
        </section>

        <div className="pointer-events-none h-px bg-gradient-to-r from-transparent via-border to-transparent" aria-hidden="true" />

        {/* ═══════════════════════════════════════════════════════════
            FEATURES
        ════════════════════════════════════════════════════════════ */}
        <section className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
          <AnimatedSection className="text-center">
            <h2 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
              Built for enterprise, <span className="text-gradient-shimmer">open to everyone</span>
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-muted-foreground">
              Everything you need to build, deploy, and scale on the XDC Network.
            </p>
          </AnimatedSection>

          <StaggerContainer className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3" staggerDelay={0.06}>
            {features.map((feature) => (
              <FeatureCard key={feature.title} {...feature} />
            ))}
          </StaggerContainer>
        </section>

        {/* ═══════════════════════════════════════════════════════════
            ARCHITECTURE — split with globe teaser
        ════════════════════════════════════════════════════════════ */}
        <section className="border-y bg-muted/30">
          <div className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
            <div className="grid gap-16 lg:grid-cols-2 lg:items-center">
              {/* Left: visual */}
              <FadeIn direction="left">
                <div className="relative h-[340px] overflow-hidden rounded-2xl border border-border/60 bg-background shadow-border">
                  {/* Network topology visual instead of repeating the globe */}
                  <div className="flex h-full flex-col items-center justify-center p-8 text-center">
                    <div className="relative flex h-48 w-48 items-center justify-center">
                      <div className="absolute inset-0 rounded-full border border-primary/20" />
                      <div className="absolute inset-4 rounded-full border border-primary/30" />
                      <div className="absolute inset-8 rounded-full border border-primary/40" />
                      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary">
                        <Network className="h-8 w-8" />
                      </div>
                      <div className="absolute left-0 top-1/4 flex h-8 w-8 -translate-x-1/2 items-center justify-center rounded-full bg-background shadow-border">
                        <Server className="h-4 w-4 text-primary" />
                      </div>
                      <div className="absolute right-0 top-1/3 flex h-8 w-8 translate-x-1/2 items-center justify-center rounded-full bg-background shadow-border">
                        <Shield className="h-4 w-4 text-primary" />
                      </div>
                      <div className="absolute bottom-6 left-1/4 flex h-8 w-8 -translate-x-1/2 items-center justify-center rounded-full bg-background shadow-border">
                        <Layers className="h-4 w-4 text-primary" />
                      </div>
                    </div>
                    <p className="mt-4 text-xs font-medium text-muted-foreground">Hybrid consensus · 108 Masternodes · Subnets</p>
                  </div>
                </div>
              </FadeIn>
              {/* Right: text */}
              <FadeIn direction="right" delay={0.15}>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-primary">Architecture</p>
                  <h2 className="mt-2 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
                    Enterprise-grade <span className="text-gradient-shimmer">hybrid blockchain</span>
                  </h2>
                  <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
                    The XDC protocol serves as a messaging and confirmation layer for global payments, smart
                    contracts, and IoT integrations. Built for real-world enterprise workloads.
                  </p>
                  <ul className="mt-8 space-y-4">
                    {[
                      '2,000+ transactions per second',
                      'Near-instant transaction finality',
                      'ISO 20022 compatible messaging',
                      'Public and private subnet support',
                    ].map((item) => (
                      <li key={item} className="flex items-center gap-3 text-foreground">
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                          <Zap className="h-3 w-3" />
                        </span>
                        {item}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-8">
                    <Link
                      to="/xdcchain"
                      className="inline-flex h-10 items-center justify-center gap-2 rounded-full border border-border/80 bg-background px-5 text-sm font-medium text-foreground no-underline shadow-border transition-all hover:-translate-y-px hover:bg-muted dark:border-border/30"
                    >
                      Explore XDC Chain <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              </FadeIn>
            </div>
          </div>
        </section>

        {/* ═══════════════════════════════════════════════════════════
            PATHS
        ════════════════════════════════════════════════════════════ */}
        <section className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
          <AnimatedSection className="text-center">
            <h2 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
              Choose your <span className="text-gradient-shimmer">path</span>
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-muted-foreground">
              Select the path that fits your role and start building on XDC.
            </p>
          </AnimatedSection>
          <StaggerContainer className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4" staggerDelay={0.06}>
            {paths.map((path) => (
              <PathCard key={path.title} {...path} />
            ))}
          </StaggerContainer>
        </section>

        {/* ═══════════════════════════════════════════════════════════
            POPULAR LINKS
        ════════════════════════════════════════════════════════════ */}
        <section className="border-t bg-muted/30">
          <div className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
            <AnimatedSection className="text-center">
              <h2 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
                Popular <span className="text-gradient-shimmer">Links</span>
              </h2>
              <p className="mx-auto mt-4 max-w-2xl text-muted-foreground">
                Essential resources to dive deeper into the XDC ecosystem.
              </p>
            </AnimatedSection>
            <StaggerContainer className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3" staggerDelay={0.05}>
              {popularLinks.map((link) => (
                <PopularCard key={link.title} {...link} />
              ))}
            </StaggerContainer>
          </div>
        </section>

      </main>
    </Layout>
  );
}
