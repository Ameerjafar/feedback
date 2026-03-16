"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  MessageSquare,
  MousePointerClick,
  Link2,
  Zap,
  CheckCircle,
  ArrowRight,
  Star,
  ChevronDown,
  Shield,
  Layers,
  Bell,
  Play,
  Eye,
  FileDown,
} from "lucide-react";

/* ── Scroll-reveal hook ───────────────────── */
function useInView<T extends HTMLElement = HTMLDivElement>(threshold = 0.12) {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) setInView(true); },
      { threshold }
    );
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, [threshold]);
  return { ref, inView };
}

/* ── Animated counter ─────────────────────── */
function AnimatedCounter({ target, suffix = "" }: { target: number; suffix?: string }) {
  const [count, setCount] = useState(0);
  const { ref, inView } = useInView<HTMLSpanElement>();
  useEffect(() => {
    if (!inView) return;
    let cur = 0;
    const step = target / 55;
    const t = setInterval(() => {
      cur += step;
      if (cur >= target) { setCount(target); clearInterval(t); }
      else setCount(Math.floor(cur));
    }, 22);
    return () => clearInterval(t);
  }, [inView, target]);
  return <span ref={ref}>{count.toLocaleString()}{suffix}</span>;
}

/* ── FAQ item ─────────────────────────────── */
function FAQItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b border-slate-100 last:border-0">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between py-5 text-left gap-4 group"
      >
        <span className="font-medium text-slate-900 group-hover:text-indigo-600 transition-colors">{q}</span>
        <ChevronDown className={`w-5 h-5 text-slate-400 flex-shrink-0 transition-transform duration-300 ${open ? "rotate-180 text-indigo-500" : ""}`} />
      </button>
      <div className={`overflow-hidden transition-all duration-300 ease-in-out ${open ? "max-h-56 pb-5" : "max-h-0"}`}>
        <p className="text-slate-500 text-sm leading-relaxed">{a}</p>
      </div>
    </div>
  );
}

/* ── Section wrapper with scroll reveal ──── */
function RevealSection({ children, className = "", delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  const { ref, inView } = useInView();
  return (
    <div
      ref={ref}
      className={`transition-all duration-700 ease-out ${inView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"} ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

/* ── Data ─────────────────────────────────── */
const TESTIMONIALS = [
  {
    quote: "My revision cycles dropped from 5 rounds to 2. Clients actually explain what they mean now instead of sending vague emails.",
    author: "Sarah Chen",
    role: "Brand Designer, Freelance",
    avatar: "SC",
    color: "from-pink-500 to-rose-500",
  },
  {
    quote: "I sent a link to a non-technical CEO and she was pinning feedback within 60 seconds. No training needed. Absolute magic.",
    author: "Marcus Rivera",
    role: "UI/UX Lead, TechFlow",
    avatar: "MR",
    color: "from-indigo-500 to-indigo-500",
  },
  {
    quote: "FeedbackFlow pays for itself on the first project. The approval button alone saves me hours of follow-up emails.",
    author: "Priya Kapoor",
    role: "Product Designer, Freelance",
    avatar: "PK",
    color: "from-emerald-500 to-indigo-500",
  },
];

const FEATURES = [
  {
    icon: <MousePointerClick className="w-5 h-5" />,
    title: "Pin-point feedback",
    desc: "Clients click exactly where they mean. No more 'the thing on the right, you know the one'.",
    color: "bg-indigo-50 text-indigo-600",
    border: "hover:border-indigo-200",
  },
  {
    icon: <Link2 className="w-5 h-5" />,
    title: "Magic share links",
    desc: "One URL gives clients instant access. Works on any device, any browser, no login ever.",
    color: "bg-indigo-50 text-indigo-600",
    border: "hover:border-indigo-200",
  },
  {
    icon: <CheckCircle className="w-5 h-5" />,
    title: "One-click approval",
    desc: "Clients approve the final design with a single click. You get clear sign-off in writing.",
    color: "bg-emerald-50 text-emerald-600",
    border: "hover:border-emerald-200",
  },
  {
    icon: <Layers className="w-5 h-5" />,
    title: "Priority labels",
    desc: "Tag feedback as Critical, Major, or Minor so you tackle the right things first.",
    color: "bg-amber-50 text-amber-600",
    border: "hover:border-amber-200",
  },
  {
    icon: <Eye className="w-5 h-5" />,
    title: "View tracking",
    desc: "See exactly when and how many times your client opened the review link.",
    color: "bg-sky-50 text-sky-600",
    border: "hover:border-sky-200",
  },
  {
    icon: <FileDown className="w-5 h-5" />,
    title: "PDF export",
    desc: "Export a full feedback report with all pins, comments, and resolutions for your records.",
    color: "bg-rose-50 text-rose-600",
    border: "hover:border-rose-200",
  },
  {
    icon: <Bell className="w-5 h-5" />,
    title: "Instant notifications",
    desc: "Get notified the moment a client leaves feedback — no more checking in manually.",
    color: "bg-indigo-50 text-indigo-600",
    border: "hover:border-indigo-200",
  },
  {
    icon: <Shield className="w-5 h-5" />,
    title: "Secure & private",
    desc: "Encrypted storage, unique tokens per project. Revoke client access any time.",
    color: "bg-slate-50 text-slate-600",
    border: "hover:border-slate-300",
  },
];

const PRICING = [
  {
    name: "Free",
    price: 0,
    period: "",
    desc: "Perfect to try it out.",
    features: ["3 active projects", "Unlimited client feedback", "Magic share links", "Pin & comment threads"],
    cta: "Start Free",
    highlight: false,
  },
  {
    name: "Pro",
    price: 12,
    period: "/mo",
    desc: "For freelancers & solo designers.",
    features: [
      "Unlimited projects",
      "One-click client approvals",
      "Priority labels (Critical / Major / Minor)",
      "PDF feedback export",
      "View tracking",
      "Email notifications",
      "Version history",
    ],
    cta: "Start 14-day Trial",
    highlight: true,
    badge: "Most Popular",
  },
  {
    name: "Team",
    price: 29,
    period: "/mo",
    desc: "For agencies & design teams.",
    features: [
      "Everything in Pro",
      "5 team seats",
      "Team dashboard",
      "Client portal branding",
      "Slack integration",
      "Priority support",
    ],
    cta: "Try Team Plan",
    highlight: false,
  },
];

const FAQS = [
  {
    q: "Do my clients need to create an account?",
    a: "Never. Clients open the magic link and start pinning feedback instantly. No sign-up, no password, no friction — which means you actually get feedback instead of excuses.",
  },
  {
    q: "What file types can I upload?",
    a: "Any image format: PNG, JPG, WebP, GIF. Upload website screenshots, app mockups, brand assets, illustrations — anything you need reviewed.",
  },
  {
    q: "How does the free plan work?",
    a: "The free plan includes 3 active projects and unlimited feedback per project. No credit card needed to start. Upgrade anytime to unlock unlimited projects and team features.",
  },
  {
    q: "Can multiple team members manage projects?",
    a: "Yes — on the Team plan, you can invite designers, project managers, and clients to collaborate. Everyone sees the same feedback in real time.",
  },
  {
    q: "Is my design data secure?",
    a: "All images are stored encrypted at rest and served over HTTPS. Share links are unique, unguessable tokens. You can revoke access at any time from your dashboard.",
  },
  {
    q: "Can I export feedback as a report?",
    a: "Yes, on Pro and Team plans you can export a full PDF report with all pins, comments, and resolution status — perfect for handing off to developers.",
  },
];

const TRUST_NAMES = [
  "Acme Corp", "TechFlow", "FitTrack", "Luminary Studio", "Pixel & Co",
  "Nova Creative", "Bright Labs", "Crafter HQ", "Forma Design", "Waveline",
  "Acme Corp", "TechFlow", "FitTrack", "Luminary Studio", "Pixel & Co",
  "Nova Creative", "Bright Labs", "Crafter HQ", "Forma Design", "Waveline",
];

/* ── Page ─────────────────────────────────── */
export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white overflow-x-hidden">

      {/* ── Nav ─────────────────────────────── */}
      <nav className="sticky top-0 z-50 border-b border-white/10 bg-slate-900/95 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold text-white">
            <div className="w-7 h-7 bg-indigo-500 rounded-lg flex items-center justify-center shadow-lg shadow-indigo-500/40">
              <MessageSquare className="w-4 h-4 text-white" />
            </div>
            FeedbackFlow
          </div>
          <div className="hidden md:flex items-center gap-7 text-sm text-slate-400">
            <a href="#features" className="hover:text-white transition-colors">Features</a>
            <a href="#pricing" className="hover:text-white transition-colors">Pricing</a>
            <a href="#faq" className="hover:text-white transition-colors">FAQ</a>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/dashboard" className="text-sm text-slate-400 hover:text-white transition-colors">
              Sign In
            </Link>
            <Link
              href="/dashboard"
              className="text-sm font-semibold bg-indigo-500 text-white px-4 py-1.5 rounded-lg hover:bg-indigo-400 transition-all shadow-lg shadow-indigo-500/30"
            >
              Start Free
            </Link>
          </div>
        </div>
      </nav>

      {/* ── Hero ────────────────────────────── */}
      <section className="relative bg-slate-900 overflow-hidden">
        {/* Animated background blobs */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute -top-40 -left-40 w-[500px] h-[500px] bg-indigo-600/15 rounded-full blur-3xl animate-blob" />
          <div className="absolute top-10 right-[-100px] w-[400px] h-[400px] bg-indigo-600/15 rounded-full blur-3xl animate-blob delay-300" />
          <div className="absolute bottom-[-50px] left-1/2 w-[350px] h-[350px] bg-indigo-500/10 rounded-full blur-3xl animate-blob delay-600" />
        </div>

        <div className="relative max-w-6xl mx-auto px-4 pt-24 pb-16 text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-1.5 bg-indigo-500/15 border border-indigo-500/25 text-indigo-200 text-xs font-medium px-3.5 py-1.5 rounded-full mb-8 animate-fade-down">
            <Zap className="w-3.5 h-3.5" />
            No client login · No friction · 2-minute setup
          </div>

          {/* Headline */}
          <h1 className="text-5xl md:text-7xl font-black text-white leading-[1.08] max-w-3xl mx-auto animate-fade-up delay-75">
            Client feedback,{" "}
            <span className="bg-gradient-to-r from-indigo-400 via-violet-400 to-pink-400 bg-clip-text text-transparent animate-gradient-x inline-block">
              finally painless.
            </span>
          </h1>

          <p className="mt-6 text-xl text-slate-400 max-w-lg mx-auto leading-relaxed animate-fade-up delay-150">
            Share a magic link. Clients click to pin feedback directly on your design.
            Resolve, approve, and ship — without a single confusing email.
          </p>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mt-10 animate-fade-up delay-225">
            <Link
              href="/dashboard"
              className="group flex items-center gap-2 bg-indigo-500 text-white px-8 py-3.5 rounded-xl font-semibold hover:bg-indigo-400 transition-all shadow-xl shadow-indigo-500/30 hover:shadow-indigo-500/50 hover:-translate-y-0.5 w-full sm:w-auto justify-center"
            >
              Start Free — No Card Needed
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link
              href="/review/demo-token-acme"
              className="flex items-center gap-2.5 border border-white/15 text-slate-300 px-6 py-3.5 rounded-xl font-medium hover:bg-white/8 hover:text-white transition-all w-full sm:w-auto justify-center"
            >
              <div className="w-6 h-6 rounded-full bg-indigo-500/20 flex items-center justify-center">
                <Play className="w-3 h-3 text-indigo-400 fill-indigo-400" />
              </div>
              See Live Demo
            </Link>
          </div>

          {/* Social proof */}
          <div className="flex items-center justify-center gap-1.5 mt-7 text-sm text-slate-500 animate-fade-up delay-300">
            {[...Array(5)].map((_, i) => (
              <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
            ))}
            <span className="ml-2">
              Loved by <strong className="text-slate-300">500+</strong> freelancers & agencies
            </span>
          </div>

          {/* Product screenshot */}
          <div className="mt-16 relative animate-fade-up delay-375 max-w-4xl mx-auto">
            <div className="absolute -inset-4 bg-indigo-500/15 blur-3xl rounded-3xl pointer-events-none" />
            <div className="relative rounded-2xl border border-white/10 overflow-hidden shadow-2xl shadow-black/50">
              {/* Browser chrome */}
              <div className="bg-slate-800/90 h-9 flex items-center gap-2 px-4 border-b border-white/8">
                <div className="flex gap-1.5">
                  {["bg-red-400/80", "bg-amber-400/80", "bg-emerald-400/80"].map((c, i) => (
                    <div key={i} className={`w-3 h-3 rounded-full ${c}`} />
                  ))}
                </div>
                <div className="flex-1 mx-4 h-5 bg-slate-700/50 rounded-full flex items-center px-3">
                  <span className="text-xs text-slate-500">feedbackflow.io/review/acme-brand</span>
                </div>
              </div>
              {/* Design image with pins */}
              <div className="relative bg-slate-100">
                <img
                  src="https://images.unsplash.com/photo-1561070791-2526d30994b5?w=1200&q=80"
                  alt="Design with feedback pins"
                  className="w-full object-cover max-h-[400px]"
                />
                {/* Animated pins */}
                {[
                  { top: "26%", left: "22%", num: 1, color: "bg-indigo-500", delay: "0.7s" },
                  { top: "54%", left: "62%", num: 2, color: "bg-indigo-500", delay: "1.0s" },
                  { top: "70%", left: "38%", num: 3, color: "bg-emerald-500", delay: "1.3s" },
                ].map((pin) => (
                  <div
                    key={pin.num}
                    className={`absolute w-8 h-8 ${pin.color} rounded-full border-2 border-white flex items-center justify-center text-white text-xs font-bold shadow-lg animate-bounce-in`}
                    style={{ top: pin.top, left: pin.left, animationDelay: pin.delay, animationFillMode: "both" }}
                  >
                    {pin.num}
                  </div>
                ))}
                {/* Floating tooltip */}
                <div
                  className="absolute bg-white rounded-xl shadow-2xl p-3 max-w-[175px] text-left animate-fade-up"
                  style={{ top: "18%", left: "28%", animationDelay: "1.6s", animationFillMode: "both" }}
                >
                  <div className="flex items-center gap-1.5 mb-1">
                    <div className="w-5 h-5 rounded-full bg-pink-500 text-white text-[9px] font-bold flex items-center justify-center">SC</div>
                    <span className="text-xs font-semibold text-slate-800">Sarah (Client)</span>
                  </div>
                  <p className="text-xs text-slate-500">Can we make this heading larger?</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Trust bar ───────────────────────── */}
      <section className="bg-slate-50 border-y border-slate-100 py-5 overflow-hidden">
        <p className="text-center text-xs font-semibold text-slate-400 uppercase tracking-widest mb-4">
          Trusted by designers at
        </p>
        <div className="relative flex overflow-hidden">
          <div className="flex gap-14 animate-marquee whitespace-nowrap">
            {TRUST_NAMES.map((name, i) => (
              <span key={i} className="text-sm font-semibold text-slate-400 hover:text-slate-600 transition-colors cursor-default">
                {name}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ── Stats ───────────────────────────── */}
      <section className="py-20 bg-white">
        <div className="max-w-4xl mx-auto px-4 grid grid-cols-1 sm:grid-cols-3 gap-10 text-center">
          {[
            { label: "Freelancers & agencies", target: 500, suffix: "+" },
            { label: "Feedback pins placed", target: 12400, suffix: "+" },
            { label: "Faster client approval", target: 3, suffix: "×" },
          ].map((s, i) => (
            <RevealSection key={s.label} delay={i * 100}>
              <div className="text-5xl font-black text-slate-900 mb-2">
                <AnimatedCounter target={s.target} suffix={s.suffix} />
              </div>
              <div className="text-sm text-slate-500 font-medium">{s.label}</div>
            </RevealSection>
          ))}
        </div>
      </section>

      {/* ── How it works ────────────────────── */}
      <section className="bg-slate-50 py-24" id="features">
        <div className="max-w-6xl mx-auto px-4">
          <RevealSection>
            <div className="text-center mb-14">
              <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-3">
                From upload to approval in minutes
              </h2>
              <p className="text-slate-500 max-w-md mx-auto">
                No complex onboarding. No client training. Just faster, clearer feedback.
              </p>
            </div>
          </RevealSection>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                icon: <Link2 className="w-6 h-6 text-indigo-600" />,
                step: "01",
                title: "Upload your design",
                desc: "Drop any image — mockup, screenshot, brand asset. We host it securely and generate a unique share link instantly.",
                bg: "bg-indigo-50",
                ring: "ring-indigo-100",
              },
              {
                icon: <MousePointerClick className="w-6 h-6 text-indigo-600" />,
                step: "02",
                title: "Client pins feedback",
                desc: "They open the link and click anywhere on the design to drop a numbered pin and type their comment. Zero friction.",
                bg: "bg-indigo-50",
                ring: "ring-indigo-100",
              },
              {
                icon: <CheckCircle className="w-6 h-6 text-emerald-600" />,
                step: "03",
                title: "Resolve & get approval",
                desc: "Work through the feedback, mark items resolved, then request approval. Client signs off with one click.",
                bg: "bg-emerald-50",
                ring: "ring-emerald-100",
              },
            ].map((item, i) => (
              <RevealSection key={item.step} delay={i * 120}>
                <div className="bg-white rounded-2xl p-7 border border-slate-200 hover:border-indigo-200 hover:shadow-xl hover:shadow-indigo-50 hover:-translate-y-1.5 transition-all duration-300 h-full">
                  <div className="flex items-start justify-between mb-5">
                    <div className={`w-13 h-13 ${item.bg} ring-4 ${item.ring} rounded-2xl flex items-center justify-center`}>
                      {item.icon}
                    </div>
                    <span className="text-5xl font-black text-slate-100 select-none">{item.step}</span>
                  </div>
                  <h3 className="font-bold text-slate-900 text-lg mb-2">{item.title}</h3>
                  <p className="text-sm text-slate-500 leading-relaxed">{item.desc}</p>
                </div>
              </RevealSection>
            ))}
          </div>
        </div>
      </section>

      {/* ── Features grid ───────────────────── */}
      <section className="py-24 bg-white">
        <div className="max-w-6xl mx-auto px-4">
          <RevealSection>
            <div className="text-center mb-14">
              <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-3">
                Everything you need. Nothing you don&apos;t.
              </h2>
              <p className="text-slate-500">Built for designers who value their time.</p>
            </div>
          </RevealSection>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {FEATURES.map((f, i) => (
              <RevealSection key={f.title} delay={(i % 4) * 80}>
                <div className={`group p-5 rounded-2xl border border-slate-200 ${f.border} hover:shadow-md transition-all duration-300 hover:-translate-y-0.5 h-full`}>
                  <div className={`w-10 h-10 ${f.color} rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300`}>
                    {f.icon}
                  </div>
                  <h3 className="font-semibold text-slate-900 mb-1.5 text-sm">{f.title}</h3>
                  <p className="text-xs text-slate-500 leading-relaxed">{f.desc}</p>
                </div>
              </RevealSection>
            ))}
          </div>
        </div>
      </section>

      {/* ── Testimonials ────────────────────── */}
      <section className="py-24 bg-slate-50">
        <div className="max-w-6xl mx-auto px-4">
          <RevealSection>
            <div className="text-center mb-14">
              <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-3">
                Designers love it. Clients actually use it.
              </h2>
              <p className="text-slate-500">Don&apos;t take our word for it.</p>
            </div>
          </RevealSection>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((t, i) => (
              <RevealSection key={t.author} delay={i * 130}>
                <div className="bg-white rounded-2xl p-7 border border-slate-200 hover:shadow-xl hover:shadow-slate-100 hover:-translate-y-1.5 transition-all duration-300 h-full flex flex-col">
                  <div className="flex gap-0.5 mb-5">
                    {[...Array(5)].map((_, j) => (
                      <Star key={j} className="w-4 h-4 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <p className="text-slate-600 text-sm leading-relaxed flex-1 mb-6">
                    &ldquo;{t.quote}&rdquo;
                  </p>
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${t.color} flex items-center justify-center text-white text-xs font-bold flex-shrink-0`}>
                      {t.avatar}
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-slate-900">{t.author}</div>
                      <div className="text-xs text-slate-400">{t.role}</div>
                    </div>
                  </div>
                </div>
              </RevealSection>
            ))}
          </div>
        </div>
      </section>

      {/* ── Pricing ─────────────────────────── */}
      <section className="py-24 bg-white" id="pricing">
        <div className="max-w-5xl mx-auto px-4">
          <RevealSection>
            <div className="text-center mb-14">
              <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-3">
                Simple, honest pricing
              </h2>
              <p className="text-slate-500">
                Pays for itself the first time you avoid a revision round.
              </p>
            </div>
          </RevealSection>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
            {PRICING.map((plan, i) => (
              <RevealSection key={plan.name} delay={i * 110}>
                <div
                  className={`rounded-2xl p-7 border-2 transition-all duration-300 h-full flex flex-col ${
                    plan.highlight
                      ? "border-indigo-500 shadow-2xl shadow-indigo-100 md:scale-[1.03]"
                      : "border-slate-200 hover:border-indigo-300 hover:shadow-lg"
                  }`}
                >
                  {plan.badge && (
                    <div className="text-xs font-bold text-indigo-600 bg-indigo-50 inline-block self-start px-2.5 py-1 rounded-full mb-3">
                      {plan.badge}
                    </div>
                  )}
                  <div className="font-bold text-slate-900 text-xl">{plan.name}</div>
                  <div className="flex items-end gap-1 mt-2 mb-1">
                    <span className="text-5xl font-black text-slate-900">${plan.price}</span>
                    {plan.period && <span className="text-slate-400 mb-1.5">{plan.period}</span>}
                  </div>
                  <p className="text-sm text-slate-400 mb-6 flex-shrink-0">{plan.desc}</p>
                  <ul className="space-y-2.5 mb-8 flex-1">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-start gap-2 text-sm text-slate-600">
                        <CheckCircle className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                        {f}
                      </li>
                    ))}
                  </ul>
                  <Link
                    href="/dashboard"
                    className={`block w-full text-center py-3 rounded-xl font-semibold text-sm transition-all ${
                      plan.highlight
                        ? "bg-indigo-600 text-white hover:bg-indigo-700 shadow-lg shadow-indigo-200"
                        : "border-2 border-slate-200 text-slate-700 hover:bg-slate-50 hover:border-slate-300"
                    }`}
                  >
                    {plan.cta}
                  </Link>
                </div>
              </RevealSection>
            ))}
          </div>
          <RevealSection>
            <p className="text-center text-sm text-slate-400 mt-8">
              All plans include a 14-day free trial. No credit card required to start.
            </p>
          </RevealSection>
        </div>
      </section>

      {/* ── FAQ ─────────────────────────────── */}
      <section className="py-24 bg-slate-50" id="faq">
        <div className="max-w-2xl mx-auto px-4">
          <RevealSection>
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-slate-900 mb-3">Frequently asked questions</h2>
              <p className="text-slate-500">
                Can&apos;t find the answer?{" "}
                <a href="mailto:hello@feedbackflow.io" className="text-indigo-600 hover:underline">
                  Email us
                </a>
                .
              </p>
            </div>
          </RevealSection>
          <RevealSection>
            <div className="bg-white rounded-2xl border border-slate-200 px-7">
              {FAQS.map((faq) => (
                <FAQItem key={faq.q} q={faq.q} a={faq.a} />
              ))}
            </div>
          </RevealSection>
        </div>
      </section>

      {/* ── CTA Banner ──────────────────────── */}
      <section className="py-24 bg-slate-900 relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute -top-20 right-[-80px] w-80 h-80 bg-teal-600/20 rounded-full blur-3xl animate-blob" />
          <div className="absolute bottom-[-40px] left-[-60px] w-64 h-64 bg-teal-600/15 rounded-full blur-3xl animate-blob delay-450" />
        </div>
        <div className="relative max-w-2xl mx-auto px-4 text-center">
          <RevealSection>
            <h2 className="text-3xl md:text-5xl font-black text-white mb-4 leading-tight">
              Ready to stop decoding<br />client emails?
            </h2>
            <p className="text-slate-400 mb-10 text-lg">
              Join 500+ designers who ship faster with FeedbackFlow.
            </p>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2.5 bg-teal-500 text-white px-9 py-4 rounded-xl font-bold hover:bg-teal-400 transition-all shadow-2xl shadow-teal-500/30 hover:shadow-teal-500/50 hover:-translate-y-0.5 text-lg"
            >
              Start Free Today
              <ArrowRight className="w-5 h-5" />
            </Link>
            <p className="text-xs text-slate-600 mt-4 tracking-wide">
              No credit card · 14-day trial · Cancel anytime
            </p>
          </RevealSection>
        </div>
      </section>

      {/* ── Footer ──────────────────────────── */}
      <footer className="bg-slate-900 border-t border-white/5 py-12">
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex flex-col md:flex-row items-start justify-between gap-10">
            <div className="max-w-xs">
              <div className="flex items-center gap-2 font-bold text-white mb-3">
                <div className="w-6 h-6 bg-teal-500 rounded-md flex items-center justify-center">
                  <MessageSquare className="w-3.5 h-3.5 text-white" />
                </div>
                FeedbackFlow
              </div>
              <p className="text-sm text-slate-500 leading-relaxed">
                Visual feedback tool for designers & agencies. Turn client confusion into clear, actionable feedback.
              </p>
            </div>
            <div className="flex gap-14 text-sm flex-wrap">
              <div>
                <div className="text-slate-400 font-semibold mb-4">Product</div>
                <div className="space-y-3">
                  <a href="#features" className="block text-slate-500 hover:text-white transition-colors">Features</a>
                  <a href="#pricing" className="block text-slate-500 hover:text-white transition-colors">Pricing</a>
                  <Link href="/review/demo-token-acme" className="block text-slate-500 hover:text-white transition-colors">Live Demo</Link>
                </div>
              </div>
              <div>
                <div className="text-slate-400 font-semibold mb-4">Company</div>
                <div className="space-y-3">
                  <a href="#" className="block text-slate-500 hover:text-white transition-colors">About</a>
                  <a href="#faq" className="block text-slate-500 hover:text-white transition-colors">FAQ</a>
                  <a href="mailto:hello@feedbackflow.io" className="block text-slate-500 hover:text-white transition-colors">Contact</a>
                </div>
              </div>
              <div>
                <div className="text-slate-400 font-semibold mb-4">Legal</div>
                <div className="space-y-3">
                  <a href="#" className="block text-slate-500 hover:text-white transition-colors">Privacy</a>
                  <a href="#" className="block text-slate-500 hover:text-white transition-colors">Terms</a>
                </div>
              </div>
            </div>
          </div>
          <div className="mt-12 pt-6 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-2 text-sm text-slate-600">
            <span>© 2026 FeedbackFlow. All rights reserved.</span>
            <span>Made with ❤️ for designers everywhere</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
