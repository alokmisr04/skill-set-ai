import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Award,
  BrainCircuit,
  Car,
  CheckCircle2,
  ClipboardCheck,
  Droplets,
  Flame,
  Globe,
  Hammer,
  HardHat,
  Menu,
  Scale,
  Scissors,
  ShieldCheck,
  Sparkles,
  UserCheck,
  UserPlus,
  WifiOff,
  X,
  Zap,
  Mail,
  Phone,
  MapPin,
} from 'lucide-react';
import { BrandLogo } from '@/components/common/BrandLogo';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input, Textarea } from '@/components/ui/input';
import { Modal } from '@/components/ui/progress-modal';
import { useApp } from '@/context/AppContext';
import { SUPPORTED_TRADES } from '@/data/mockQualifications';
import { TradeInfo, TradeName } from '@/types';

const TRADE_ICONS: Record<TradeName, React.ReactNode> = {
  Electrician: <Zap className="h-6 w-6 text-[#2563EB]" />,
  Plumber: <Droplets className="h-6 w-6 text-[#0D9488]" />,
  Carpenter: <Hammer className="h-6 w-6 text-[#142B4A]" />,
  Welder: <Flame className="h-6 w-6 text-amber-600" />,
  Tailor: <Scissors className="h-6 w-6 text-[#2563EB]" />,
  Mason: <HardHat className="h-6 w-6 text-[#0D9488]" />,
  'Automotive Technician': <Car className="h-6 w-6 text-[#142B4A]" />,
};

const HOW_IT_WORKS_STEPS = [
  {
    step: '01',
    title: 'Register',
    desc: 'Create an account as a Worker or Assessor in your preferred Indian language and district.',
    icon: <UserPlus className="h-5 w-5 text-[#2563EB]" />,
  },
  {
    step: '02',
    title: 'Declare Experience',
    desc: 'Record informal work history, years of practice, tools used, and practical tasks performed.',
    icon: <ClipboardCheck className="h-5 w-5 text-[#0D9488]" />,
  },
  {
    step: '03',
    title: 'AI Skill Mapping',
    desc: 'AI extracts competencies from your narrative and maps them to demonstration qualification standards.',
    icon: <BrainCircuit className="h-5 w-5 text-[#2563EB]" />,
  },
  {
    step: '04',
    title: 'Practical Assessment',
    desc: 'Upload work evidence and complete standardised hands-on tasks evaluated on a 0–4 rubric.',
    icon: <Sparkles className="h-5 w-5 text-[#0D9488]" />,
  },
  {
    step: '05',
    title: 'Assessor Verification',
    desc: 'An accredited human assessor verifies evidence, scores tasks, and reviews AI suggestions.',
    icon: <UserCheck className="h-5 w-5 text-[#2563EB]" />,
  },
  {
    step: '06',
    title: 'Certification Recommendation',
    desc: 'Receive a transparent Competency Report and formal RPL certification recommendation.',
    icon: <Award className="h-5 w-5 text-[#0D9488]" />,
  },
];

const WHY_ITEMS = [
  {
    title: 'AI-Based Skill Recognition',
    desc: 'Converts plain-language work experience into structured competency matches and identifies skill gaps accurately.',
    icon: <BrainCircuit className="h-6 w-6 text-[#2563EB]" />,
  },
  {
    title: 'Standardised Competency Assessment',
    desc: 'Every candidate is evaluated against transparent 0–4 rubric criteria aligned with trade qualification packs.',
    icon: <Scale className="h-6 w-6 text-[#0D9488]" />,
  },
  {
    title: 'Multilingual Accessibility',
    desc: 'Built for India’s diverse workforce with regional language preferences across states and districts.',
    icon: <Globe className="h-6 w-6 text-[#2563EB]" />,
  },
  {
    title: 'Offline-Ready Workflows',
    desc: 'Save experience drafts, evidence metadata, and assessor evaluations locally in low-connectivity field areas.',
    icon: <WifiOff className="h-6 w-6 text-[#0D9488]" />,
  },
  {
    title: 'Transparent Evaluation',
    desc: 'AI acts solely as decision support; human assessors retain final authority with auditable override justifications.',
    icon: <ShieldCheck className="h-6 w-6 text-[#142B4A]" />,
  },
];

export const LandingPage: React.FC = () => {
  const { addToast, state } = useApp();
  const navigate = useNavigate();
  const [mobileMenu, setMobileMenu] = useState(false);
  const [selectedTrade, setSelectedTrade] = useState<TradeInfo | null>(null);
  const [contactForm, setContactForm] = useState({ name: '', email: '', message: '' });

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactForm.name.trim() || !contactForm.email.trim()) {
      addToast({ title: 'Please fill in your name and email.', variant: 'warning' });
      return;
    }
    addToast({
      title: 'Inquiry Recorded (Prototype)',
      description: 'Thank you for reaching out regarding SkillSet AI (SIH26242).',
      variant: 'success',
    });
    setContactForm({ name: '', email: '', message: '' });
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#1E293B]">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <Link to="/">
            <BrandLogo />
          </Link>

          <nav className="hidden items-center gap-6 text-sm font-semibold text-slate-600 lg:flex">
            <a href="#home" className="hover:text-[#142B4A]">Home</a>
            <a href="#about-rpl" className="hover:text-[#142B4A]">About RPL</a>
            <a href="#how-it-works" className="hover:text-[#142B4A]">How It Works</a>
            <a href="#trades" className="hover:text-[#142B4A]">Trades</a>
            <a href="#contact" className="hover:text-[#142B4A]">Contact</a>
          </nav>

          <div className="hidden items-center gap-2.5 lg:flex">
            {state.currentUser ? (
              <Button
                variant="secondary"
                onClick={() => navigate(`/${state.currentUser?.role}/dashboard`)}
              >
                Go to Dashboard
                <ArrowRight className="h-4 w-4" />
              </Button>
            ) : (
              <>
                <Button variant="outline" onClick={() => navigate('/login')}>
                  Login
                </Button>
                <Button variant="default" onClick={() => navigate('/register')}>
                  Register
                </Button>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileMenu((v) => !v)}
            className="rounded-lg border border-slate-200 p-2 text-slate-600 lg:hidden"
            aria-label="Toggle navigation"
          >
            {mobileMenu ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {mobileMenu && (
          <div className="border-t border-slate-200 bg-white px-4 py-4 space-y-3 lg:hidden">
            <div className="flex flex-col gap-2 text-sm font-semibold text-slate-700">
              <a href="#home" onClick={() => setMobileMenu(false)} className="py-1">Home</a>
              <a href="#about-rpl" onClick={() => setMobileMenu(false)} className="py-1">About RPL</a>
              <a href="#how-it-works" onClick={() => setMobileMenu(false)} className="py-1">How It Works</a>
              <a href="#trades" onClick={() => setMobileMenu(false)} className="py-1">Trades</a>
              <a href="#contact" onClick={() => setMobileMenu(false)} className="py-1">Contact</a>
            </div>
            <div className="flex gap-2 pt-2 border-t border-slate-100">
              <Button variant="outline" className="flex-1" onClick={() => navigate('/login')}>
                Login
              </Button>
              <Button variant="default" className="flex-1" onClick={() => navigate('/register')}>
                Register
              </Button>
            </div>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section id="home" className="border-b border-slate-200 bg-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:items-center lg:py-20">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="lg:col-span-7"
          >
            <Badge variant="teal" className="mb-4 px-3 py-1 text-xs">
              Smart India Hackathon • Problem Statement SIH26242
            </Badge>
            <h1 className="text-3xl font-extrabold tracking-tight text-[#142B4A] sm:text-5xl">
              Your Skills Deserve Recognition.
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
              An AI-powered Recognition of Prior Learning platform that helps India&apos;s skilled workforce demonstrate their competencies and receive formal recognition.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Button size="lg" variant="secondary" onClick={() => navigate('/login')}>
                Get Skill Assessment
                <ArrowRight className="h-4 w-4" />
              </Button>
              <a href="#how-it-works">
                <Button size="lg" variant="outline">
                  Explore How It Works
                </Button>
              </a>
            </div>
            <p className="mt-4 text-xs font-medium text-slate-500">
              Recognising India&apos;s Existing Skills Through AI-Assisted, Evidence-Based and Standardised Assessment.
            </p>
          </motion.div>

          {/* Hero Preview Card */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.1 }}
            className="lg:col-span-5"
          >
            <Card className="border-slate-200 bg-[#F8FAFC] shadow-elevated">
              <CardContent className="p-6 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-[#0D9488]">
                      Sample Candidate Journey
                    </p>
                    <p className="text-sm font-bold text-[#142B4A]">Ramesh Kumar • Electrician (10 Yrs)</p>
                  </div>
                  <Badge variant="royal">Demo Preview</Badge>
                </div>

                <div className="space-y-2.5 text-xs">
                  <div className="flex items-center justify-between rounded-lg bg-white p-3 border border-slate-200">
                    <span className="font-semibold text-slate-700">1. Experience Declared</span>
                    <Badge variant="success">Submitted</Badge>
                  </div>
                  <div className="flex items-center justify-between rounded-lg bg-white p-3 border border-slate-200">
                    <span className="font-semibold text-slate-700">2. AI Competency Match (DEMO-QP-ELE-01)</span>
                    <Badge variant="teal">91% Match</Badge>
                  </div>
                  <div className="flex items-center justify-between rounded-lg bg-white p-3 border border-slate-200">
                    <span className="font-semibold text-slate-700">3. Practical Evidence &amp; 0–4 Rubric</span>
                    <Badge variant="warning">Under Evaluation</Badge>
                  </div>
                </div>

                <div className="rounded-lg bg-[#142B4A] p-3.5 text-xs text-slate-200">
                  AI assists skill mapping &amp; preliminary checks. Final evaluation and certification recommendations are always verified by accredited human assessors.
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </section>

      {/* Demo Statistics Section */}
      <section className="border-b border-slate-200 bg-[#142B4A] text-white">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-bold uppercase tracking-wider text-teal-300">
              Platform Impact Overview (Demo Statistics)
            </h2>
            <span className="rounded-full bg-white/10 px-3 py-1 text-[11px] text-slate-200">
              Illustrative Demonstration Figures — SIH26242 Prototype
            </span>
          </div>
          <div className="grid grid-cols-2 gap-6 lg:grid-cols-4">
            {[
              { label: 'Workers Assessed', value: '12,480+', sub: 'Demo metric across 14 states' },
              { label: 'Trades Supported', value: '7', sub: 'Core vocational sectors active' },
              { label: 'Assessors Registered', value: '340+', sub: 'Accredited trade evaluators (demo)' },
              { label: 'Certifications Recommended', value: '9,820+', sub: 'Evidence-verified recommendations' },
            ].map((stat) => (
              <div key={stat.label} className="rounded-xl border border-white/10 bg-white/5 p-4">
                <p className="text-2xl font-extrabold text-white sm:text-3xl">{stat.value}</p>
                <p className="mt-1 text-sm font-semibold text-teal-300">{stat.label}</p>
                <p className="mt-0.5 text-xs text-slate-300">{stat.sub}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About RPL Section */}
      <section id="about-rpl" className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6">
            <Badge variant="navy" className="mb-3">About Recognition of Prior Learning</Badge>
            <h2 className="text-2xl font-extrabold text-[#142B4A] sm:text-3xl">
              Bridging Informal Mastery and Formal Workforce Recognition
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
              Millions of electricians, plumbers, welders, carpenters, masons, tailors, and mechanics in India learn their trade on the job without formal diplomas. Recognition of Prior Learning (RPL) evaluates what a worker can actually do — mapping practical field experience to structured qualification standards.
            </p>
            <div className="mt-5 space-y-2.5">
              {[
                'Accepts real-world work narratives, photos, videos, and employer references',
                'Maps informal skills to structured demonstration Qualification Packs',
                'Supports human-in-the-loop practical scoring with standardised 0–4 rubrics',
              ].map((pt) => (
                <div key={pt} className="flex items-start gap-2.5 text-sm text-slate-700">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0D9488]" />
                  <span>{pt}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6 grid gap-4 sm:grid-cols-2">
            {WHY_ITEMS.slice(0, 4).map((item) => (
              <Card key={item.title} className="border-slate-200">
                <CardContent className="p-5">
                  <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100">
                    {item.icon}
                  </div>
                  <h3 className="text-sm font-bold text-[#142B4A]">{item.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{item.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="border-y border-slate-200 bg-white py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="max-w-2xl">
            <Badge variant="royal" className="mb-2">End-to-End RPL Workflow</Badge>
            <h2 className="text-2xl font-extrabold text-[#142B4A] sm:text-3xl">How SkillSet AI Works</h2>
            <p className="mt-2 text-sm text-slate-600">
              A structured six-stage workflow designed for clarity, accessibility, and assessment integrity.
            </p>
          </div>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {HOW_IT_WORKS_STEPS.map((s) => (
              <Card key={s.step} className="border-slate-200 bg-[#F8FAFC]">
                <CardContent className="p-5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold tracking-wider text-slate-400">STEP {s.step}</span>
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white shadow-sm">
                      {s.icon}
                    </div>
                  </div>
                  <h3 className="mt-3 text-base font-bold text-[#142B4A]">{s.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{s.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Supported Trades */}
      <section id="trades" className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <Badge variant="teal" className="mb-2">Supported Vocational Trades</Badge>
            <h2 className="text-2xl font-extrabold text-[#142B4A] sm:text-3xl">
              Explore Recognised Skill Trades
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Click any trade card to inspect core competencies and demonstration qualification details.
            </p>
          </div>
          <Button variant="outline" onClick={() => navigate('/register')}>
            Register Under a Trade
          </Button>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {SUPPORTED_TRADES.map((trade) => (
            <Card
              key={trade.id}
              onClick={() => setSelectedTrade(trade)}
              className="cursor-pointer border-slate-200 transition-all hover:border-[#2563EB]/50 hover:shadow-elevated"
            >
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100">
                    {TRADE_ICONS[trade.name]}
                  </div>
                  <Badge variant="default">{trade.demoQpCode}</Badge>
                </div>
                <h3 className="mt-4 text-base font-bold text-[#142B4A]">{trade.name}</h3>
                <p className="text-[11px] font-semibold text-[#0D9488]">{trade.sector}</p>
                <p className="mt-2 text-xs text-slate-600 line-clamp-2">{trade.description}</p>
                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
                  <span className="font-medium text-slate-500">{trade.nsqfRange}</span>
                  <span className="font-semibold text-[#2563EB]">View Details →</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Why SkillSet AI */}
      <section className="border-t border-slate-200 bg-white py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto">
            <h2 className="text-2xl font-extrabold text-[#142B4A] sm:text-3xl">Why SkillSet AI?</h2>
            <p className="mt-2 text-sm text-slate-600">
              Engineered as reliable digital public infrastructure for skill recognition across urban and rural India.
            </p>
          </div>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
            {WHY_ITEMS.map((item) => (
              <Card key={item.title} className="border-slate-200 bg-[#F8FAFC]">
                <CardContent className="p-5">
                  <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-white shadow-sm">
                    {item.icon}
                  </div>
                  <h3 className="text-sm font-bold text-[#142B4A]">{item.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{item.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-5 space-y-4">
            <Badge variant="navy">Contact &amp; Project Info</Badge>
            <h2 className="text-2xl font-extrabold text-[#142B4A]">Connect With the SkillSet AI Team</h2>
            <p className="text-sm text-slate-600">
              Smart India Hackathon prototype (SIH26242) built for scalable FastAPI, PostgreSQL, NLP, and computer vision integration.
            </p>
            <div className="space-y-3 text-sm text-slate-700 pt-2">
              <div className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 text-[#2563EB]" />
                <span>support@skillset-rpl.demo</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 text-[#0D9488]" />
                <span>+91 1800-000-26242 (Demo Helpline)</span>
              </div>
              <div className="flex items-center gap-2.5">
                <MapPin className="h-4 w-4 text-[#142B4A]" />
                <span>National RPL Innovation Prototype, India</span>
              </div>
            </div>
          </div>

          <Card className="lg:col-span-7 border-slate-200">
            <CardContent className="p-6">
              <form onSubmit={handleContactSubmit} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">Your Name</label>
                    <Input
                      value={contactForm.name}
                      onChange={(e) => setContactForm((p) => ({ ...p, name: e.target.value }))}
                      placeholder="Enter full name"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">Email Address</label>
                    <Input
                      type="email"
                      value={contactForm.email}
                      onChange={(e) => setContactForm((p) => ({ ...p, email: e.target.value }))}
                      placeholder="name@example.com"
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Message / Query</label>
                  <Textarea
                    value={contactForm.message}
                    onChange={(e) => setContactForm((p) => ({ ...p, message: e.target.value }))}
                    placeholder="Ask about RPL trades, assessor onboarding, or technical architecture..."
                    rows={3}
                  />
                </div>
                <Button type="submit" variant="default">Send Inquiry</Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-[#142B4A] text-slate-300">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-4">
          <div className="md:col-span-2">
            <BrandLogo light />
            <p className="mt-3 max-w-md text-xs leading-relaxed text-slate-300">
              SKILLSET AI — Intelligent Recognition of Prior Learning Platform (SIH26242). Recognising India&apos;s Existing Skills Through AI-Assisted, Evidence-Based and Standardised Assessment.
            </p>
          </div>
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">Platform</h4>
            <ul className="mt-3 space-y-2 text-xs">
              <li><a href="#about-rpl" className="hover:text-white">About RPL</a></li>
              <li><a href="#how-it-works" className="hover:text-white">How It Works</a></li>
              <li><a href="#trades" className="hover:text-white">Supported Trades</a></li>
              <li><Link to="/login" className="hover:text-white">Demo Login</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">Portals</h4>
            <ul className="mt-3 space-y-2 text-xs">
              <li><Link to="/login" className="hover:text-white">Worker Portal</Link></li>
              <li><Link to="/login" className="hover:text-white">Assessor Portal</Link></li>
              <li><Link to="/login" className="hover:text-white">Admin Portal</Link></li>
              <li><Link to="/register" className="hover:text-white">New Registration</Link></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-white/10 px-4 py-4 text-center text-[11px] text-slate-400">
          Prototype Demonstration for Smart India Hackathon (SIH26242) • Qualification references and statistics shown are illustrative demo data.
        </div>
      </footer>

      {/* Trade Details Modal */}
      <Modal
        open={!!selectedTrade}
        onClose={() => setSelectedTrade(null)}
        title={selectedTrade ? `${selectedTrade.name} — Trade Overview` : ''}
        description={selectedTrade ? `${selectedTrade.sector} • ${selectedTrade.demoQpCode}` : ''}
      >
        {selectedTrade && (
          <div className="space-y-4 text-sm">
            <p className="text-slate-600">{selectedTrade.description}</p>
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
                Core Practical Competencies
              </p>
              <ul className="mt-2 space-y-1.5">
                {selectedTrade.coreCompetencies.map((c) => (
                  <li key={c} className="flex items-center gap-2 text-xs text-slate-700">
                    <CheckCircle2 className="h-4 w-4 text-[#0D9488]" />
                    <span>{c}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-lg border border-blue-200 bg-blue-50 p-3 text-xs text-blue-900">
              Qualification Reference: <strong>{selectedTrade.demoQpCode}</strong> ({selectedTrade.nsqfRange}). Demonstration data only.
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setSelectedTrade(null)}>Close</Button>
              <Button variant="secondary" onClick={() => navigate('/register')}>
                Apply Under {selectedTrade.name}
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
