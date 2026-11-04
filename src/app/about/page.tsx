"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import SiteLayout from "@/components/SiteLayout";
import {
  Globe2,
  Users,
  ShieldCheck,
  CheckCircle2,
  Building2,
  ShoppingCart,
  TrendingUp,
  CreditCard,
  ArrowUpRight,
  MessageCircle,
  MapPin,
  Clock,
} from "lucide-react";

const team = [
  {
    name: "Corporate & Tax Specialist",
    role: "US LLC & IRS EIN Setup",
    bio: "Registers official state LLCs (Wyoming, Florida, Texas), arranges registered agent services, and secures direct IRS EIN tax numbers for non-US founders.",
    initials: "CS",
    color: "purple",
  },
  {
    name: "Amazon Compliance Lead",
    role: "Seller Central & Approvals",
    bio: "Guides international sellers through Amazon video verification, utility bill reviews, Brand Registry, and category ungating approvals.",
    initials: "AC",
    color: "indigo",
  },
  {
    name: "Amazon PPC & Growth Manager",
    role: "Advertising & Listing Optimization",
    bio: "Creates and manages Sponsored Products & Brands campaigns, lowers ACoS, and improves daily sales for FBA and Wholesale stores.",
    initials: "AM",
    color: "violet",
  },
  {
    name: "Banking & Payments Specialist",
    role: "Stripe & US Bank Verification",
    bio: "Assists non-resident sellers with verified Stripe accounts, Wise Business, and US merchant bank accounts for smooth global payouts.",
    initials: "BP",
    color: "purple",
  },
];

const values = [
  {
    icon: ShieldCheck,
    title: "100% Legal & Compliant",
    desc: "We file genuine state documents for US LLCs, direct IRS EINs, and verified bank accounts that never get flagged or suspended.",
  },
  {
    icon: CheckCircle2,
    title: "Transparent & Honest Costs",
    desc: "No hidden charges or surprise renewal fees. We explain every state fee, filing requirement, and delivery timeline clearly from day one.",
  },
  {
    icon: ShoppingCart,
    title: "Real E-Commerce Experience",
    desc: "We don't just register accounts — we know how Amazon FBA, wholesale suppliers, product hunting, and ad campaigns work in the real market.",
  },
  {
    icon: Users,
    title: "Direct Support & Fast Updates",
    desc: "You talk directly with the specialists working on your documents and store. Fast updates on WhatsApp and regular milestone check-ins.",
  },
];

const milestones = [
  {
    year: "2020",
    event: "Started in Karachi, Pakistan — helping local entrepreneurs launch their first Amazon wholesale and FBA stores.",
  },
  {
    year: "2021",
    event: "Introduced official US LLC registration (Wyoming & Florida) and IRS EIN processing for non-resident sellers.",
  },
  {
    year: "2022",
    event: "Launched Stripe & US business bank account setup support so Pakistani and global founders can receive payments worldwide.",
  },
  {
    year: "2023",
    event: "Expanded Amazon PPC management and A+ Content visual design to help brand owners win the Buy Box and scale profitably.",
  },
  {
    year: "2024",
    event: "Helped 150+ sellers and founders successfully open verified US companies, Amazon stores, and international bank accounts.",
  },
  {
    year: "2025",
    event: "Operating as a trusted full-service partner for Amazon growth, US corporate setup, and global payments.",
  },
];

export default function AboutPage() {
  return (
    <SiteLayout>
      {/* Hero */}
      <section className="relative pt-36 pb-24 bg-white overflow-hidden border-b border-purple-100">
        <div className="ambient-glow w-[600px] h-[600px] -top-20 -left-32 bg-purple-200/50" />
        <div className="ambient-glow w-[500px] h-[500px] top-1/2 -right-20 bg-violet-200/40" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 md:px-10 z-10">
          {/* Breadcrumb */}
          <div className="flex items-center gap-2 text-xs font-mono text-slate-500 mb-6">
            <Link href="/" className="hover:text-purple-700 transition-colors">
              Home
            </Link>
            <span>/</span>
            <span className="text-purple-700 font-semibold">About Us</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-purple-50 border border-purple-200 text-purple-700 font-mono text-xs font-bold uppercase tracking-widest mb-5 shadow-sm">
                <MapPin className="w-3.5 h-3.5 text-purple-600" />
                Operating From Pakistan · Serving Clients Worldwide
              </div>
              <h1 className="font-display font-black text-3xl xs:text-4xl sm:text-6xl text-[#0f0f17] tracking-tight leading-tight">
                Helping You Launch &amp; Scale <br />
                <span className="gradient-text-purple">Your Global Business.</span>
              </h1>
              <p className="mt-6 text-slate-600 text-base sm:text-lg font-light leading-relaxed max-w-xl">
                Based in Pakistan, X-One Hub helps entrepreneurs, online sellers, and founders take their business international. We handle your official US LLC formation, verified US bank and Stripe accounts, and full Amazon store management — without confusion or wasted time.
              </p>

              <div className="mt-10 grid grid-cols-3 gap-6 max-w-sm">
                <div>
                  <div className="font-display font-black text-3xl text-purple-700">
                    150<span className="text-purple-400">+</span>
                  </div>
                  <div className="text-xs text-slate-500 font-mono uppercase tracking-wider mt-1">
                    US LLCs &amp; Banks
                  </div>
                </div>
                <div>
                  <div className="font-display font-black text-3xl text-purple-700">
                    80<span className="text-purple-400">+</span>
                  </div>
                  <div className="text-xs text-slate-500 font-mono uppercase tracking-wider mt-1">
                    Amazon Stores
                  </div>
                </div>
                <div>
                  <div className="font-display font-black text-3xl text-purple-700">
                    100<span className="text-purple-400">%</span>
                  </div>
                  <div className="text-xs text-slate-500 font-mono uppercase tracking-wider mt-1">
                    Direct Support
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 relative aspect-[4/3] rounded-3xl overflow-hidden border border-purple-200 shadow-[0_20px_50px_rgba(124,58,237,0.12)] bg-purple-50">
              <Image
                src="/images/agency-studio.jpg"
                alt="X ONE HUB Workspace"
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 45vw"
                priority
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0f0f17]/60 via-transparent to-transparent" />
              <div className="absolute bottom-5 left-5 text-white">
                <div className="text-xs font-mono text-purple-200 font-bold uppercase tracking-wider">
                  Operating Hub
                </div>
                <div className="font-display font-bold text-lg">X ONE HUB · Pakistan</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Purpose / Simple Mission */}
      <section className="py-20 bg-[#faf8ff] border-b border-purple-100">
        <div className="max-w-7xl mx-auto px-6 md:px-10">
          <div className="max-w-4xl mx-auto text-center">
            <span className="font-mono text-xs uppercase tracking-widest text-purple-700 font-bold bg-purple-100 px-3.5 py-1.5 rounded-full">
              WHY WE STARTED
            </span>
            <blockquote className="mt-8 font-display font-black text-2xl sm:text-4xl text-[#0f0f17] leading-tight tracking-tight">
              &ldquo;Starting a global business from Pakistan or abroad shouldn&apos;t feel impossible.&rdquo;
            </blockquote>
            <p className="mt-6 text-slate-600 text-base font-light max-w-2xl mx-auto leading-relaxed">
              For founders outside the US, dealing with US state filings, IRS tax documents, international bank verifications, and strict Amazon Seller Central policies can be overwhelming. We started X-One Hub to provide honest guidance, proper legal filings, and step-by-step assistance so you never have to worry about rejected documents or account suspensions.
            </p>
          </div>
        </div>
      </section>

      {/* Core Values */}
      <section className="py-24 bg-white border-b border-purple-100">
        <div className="max-w-7xl mx-auto px-6 md:px-10">
          <div className="text-center mb-14">
            <span className="font-mono text-xs uppercase tracking-widest text-purple-700 font-bold bg-purple-100 px-3.5 py-1.5 rounded-full">
              HOW WE WORK
            </span>
            <h2 className="mt-4 font-display font-black text-3xl sm:text-4xl text-[#0f0f17]">
              Our Guiding Principles
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {values.map((val, idx) => {
              const Icon = val.icon;
              return (
                <div
                  key={idx}
                  className="p-8 rounded-3xl border border-purple-100 bg-[#faf8ff] hover:bg-white hover:border-purple-300 hover:shadow-[0_15px_40px_rgba(124,58,237,0.08)] transition-all group"
                >
                  <div className="w-12 h-12 rounded-2xl bg-white border border-purple-200 flex items-center justify-center text-purple-700 group-hover:bg-purple-600 group-hover:text-white transition-all mb-5 shadow-sm">
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="font-display font-bold text-lg text-[#0f0f17] group-hover:text-purple-700 transition-colors">
                    {val.title}
                  </h3>
                  <p className="mt-3 text-sm text-slate-600 leading-relaxed font-light">
                    {val.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Studio Timeline */}
      <section className="py-24 bg-[#faf8ff] border-b border-purple-100">
        <div className="max-w-4xl mx-auto px-6 md:px-10">
          <div className="text-center mb-14">
            <span className="font-mono text-xs uppercase tracking-widest text-purple-700 font-bold bg-purple-100 px-3.5 py-1.5 rounded-full">
              OUR BACKGROUND
            </span>
            <h2 className="mt-4 font-display font-black text-3xl sm:text-4xl text-[#0f0f17]">
              Our Journey
            </h2>
          </div>

          <div className="relative space-y-0">
            {/* Vertical line */}
            <div className="absolute left-[22px] top-2 bottom-2 w-0.5 bg-purple-200 hidden sm:block" />

            {milestones.map((m, idx) => (
              <div key={idx} className="relative flex items-start gap-6 pb-8">
                <div className="shrink-0 w-11 h-11 rounded-full bg-purple-600 text-white font-mono text-[11px] font-bold flex items-center justify-center shadow-[0_0_15px_rgba(124,58,237,0.3)] z-10">
                  {m.year.slice(2)}
                </div>
                <div className="flex-1 p-5 rounded-2xl bg-white border border-purple-100 shadow-sm hover:border-purple-300 transition-all mt-0.5">
                  <div className="font-mono text-xs font-bold text-purple-700 mb-1">
                    {m.year}
                  </div>
                  <p className="text-sm text-slate-700 leading-relaxed">{m.event}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Team Section */}
      <section className="py-24 bg-white border-b border-purple-100">
        <div className="max-w-7xl mx-auto px-6 md:px-10">
          <div className="text-center mb-14">
            <span className="font-mono text-xs uppercase tracking-widest text-purple-700 font-bold bg-purple-100 px-3.5 py-1.5 rounded-full">
              DEDICATED SPECIALISTS
            </span>
            <h2 className="mt-4 font-display font-black text-3xl sm:text-4xl text-[#0f0f17]">
              Meet Our Team
            </h2>
            <p className="mt-3 text-slate-600 text-sm font-light max-w-md mx-auto">
              Real people with hands-on experience in US corporate filings, Amazon scaling, and payment setups.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {team.map((member, idx) => (
              <div
                key={idx}
                className="p-8 rounded-3xl border border-purple-100 bg-[#faf8ff] hover:bg-white hover:border-purple-300 hover:shadow-[0_15px_35px_rgba(124,58,237,0.08)] transition-all text-center group"
              >
                <div className="w-16 h-16 rounded-2xl bg-purple-600 text-white font-display font-black text-xl flex items-center justify-center mx-auto mb-4 shadow-[0_5px_20px_rgba(124,58,237,0.35)] group-hover:scale-110 transition-transform">
                  {member.initials}
                </div>
                <h3 className="font-display font-bold text-base text-[#0f0f17] group-hover:text-purple-700 transition-colors">
                  {member.name}
                </h3>
                <p className="mt-1 text-xs font-mono text-purple-700 font-semibold">
                  {member.role}
                </p>
                <p className="mt-3 text-xs text-slate-600 font-light leading-relaxed">
                  {member.bio}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-gradient-to-br from-purple-800 to-indigo-900 text-white text-center relative overflow-hidden">
        <div className="ambient-glow w-[600px] h-[600px] top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white/10" />
        <div className="relative max-w-2xl mx-auto px-6 z-10">
          <h2 className="font-display font-black text-3xl sm:text-4xl">
            Ready to Launch Your Business?
          </h2>
          <p className="mt-3 text-purple-200 text-sm font-light">
            Contact us today on WhatsApp or email for honest advice and clear pricing.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <a
              href="https://wa.me/923322568950"
              target="_blank"
              rel="noopener noreferrer"
              className="px-7 py-3.5 rounded-full bg-emerald-500 hover:bg-emerald-600 text-white font-display font-bold text-sm tracking-wide shadow-lg transition-all flex items-center gap-2"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Chat on WhatsApp</span>
            </a>
            <Link
              href="/services"
              className="px-7 py-3.5 rounded-full bg-white text-purple-800 font-display font-bold text-sm tracking-wide shadow-lg hover:bg-purple-50 transition-all flex items-center gap-2"
            >
              <span>Explore All Services</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}
