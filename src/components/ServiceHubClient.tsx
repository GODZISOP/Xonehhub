"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ServiceHubDetail } from "@/data/serviceCatalog";
import { servicesData } from "@/data/servicesData";
import CustomCursor from "@/components/ui/CustomCursor";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import QuoteModal from "@/components/QuoteModal";
import PayNowButton from "@/components/PayNowButton";
import {
  ArrowUpRight,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  MessageCircle,
} from "lucide-react";

interface ServiceHubClientProps {
  hub: ServiceHubDetail;
}

const CATEGORY_COLOR: Record<string, string> = {
  "Amazon Growth": "bg-orange-50 text-orange-700 border-orange-200",
  "US Corporate": "bg-blue-50 text-blue-700 border-blue-200",
  "Bank Account Creation": "bg-emerald-50 text-emerald-700 border-emerald-200",
};

export default function ServiceHubClient({ hub }: ServiceHubClientProps) {
  const [quoteModalOpen, setQuoteModalOpen] = useState(false);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const catColor =
    CATEGORY_COLOR[hub.category] ||
    "bg-purple-50 text-purple-700 border-purple-200";

  return (
    <div className="relative min-h-screen bg-white text-[#0f0f17] selection:bg-purple-600 selection:text-white">
      <CustomCursor />
      <Navbar onOpenQuote={() => setQuoteModalOpen(true)} />

      {/* ── Hero Section ── */}
      <section className="relative pt-32 sm:pt-36 pb-16 bg-white border-b border-slate-200 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_60%_at_50%_-10%,rgba(124,58,237,0.08),transparent)]" />

        <div className="relative max-w-7xl mx-auto px-5 sm:px-6 md:px-10 z-10">
          {/* Breadcrumb */}
          <div className="flex items-center gap-2 text-xs font-mono text-slate-400 mb-6 flex-wrap">
            <Link href="/" className="hover:text-purple-700 transition-colors">
              Home
            </Link>
            <ChevronRight className="w-3 h-3" />
            <Link
              href="/services"
              className="hover:text-purple-700 transition-colors"
            >
              Services
            </Link>
            <ChevronRight className="w-3 h-3" />
            <span className="text-purple-700 font-semibold">{hub.title}</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-7">
              <div className="flex items-center gap-2 flex-wrap mb-4">
                <span
                  className={`inline-flex items-center text-xs font-mono font-bold uppercase tracking-widest px-3 py-1.5 rounded-full border ${catColor}`}
                >
                  {hub.category}
                </span>
                <span className="text-xs font-mono text-white bg-purple-600 px-3 py-1.5 rounded-full font-bold">
                  {hub.badge}
                </span>
              </div>

              <h1 className="font-display font-black text-3xl sm:text-5xl md:text-6xl text-[#0f0f17] tracking-tight leading-tight">
                {hub.title}
              </h1>

              <p className="mt-4 text-slate-600 text-base sm:text-lg font-light leading-relaxed max-w-xl">
                {hub.tagline}
              </p>

              <p className="mt-3 text-slate-500 text-sm sm:text-base font-light leading-relaxed max-w-xl">
                {hub.summary}
              </p>

              <div className="mt-8 flex flex-wrap gap-3.5">
                <PayNowButton
                  serviceSlug={hub.slug}
                  serviceTitle={hub.title}
                  label="Proceed to Checkout"
                  iconSize="w-4 h-4"
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-purple-600 hover:bg-purple-700 text-white font-display font-bold text-sm shadow-[0_8px_25px_rgba(124,58,237,0.35)] transition-all"
                />
                <a
                  href={`https://wa.me/923322568950?text=${encodeURIComponent(
                    `Hi Xonehub, I would like to discuss ${hub.title}.`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full border border-slate-300 hover:border-emerald-600 text-slate-700 hover:text-emerald-600 font-semibold text-sm transition-all bg-white"
                >
                  <MessageCircle className="w-4 h-4 text-emerald-600" />
                  <span>Chat on WhatsApp</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="relative rounded-3xl overflow-hidden border border-purple-200 bg-gradient-to-br from-purple-50 via-white to-purple-50/30 p-2 shadow-xl">
                <div className="relative aspect-[4/3] rounded-2xl overflow-hidden border border-purple-100">
                  <Image
                    src={hub.heroImage}
                    alt={hub.title}
                    fill
                    className="object-cover"
                    priority
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                  <div className="absolute bottom-4 left-4 right-4 text-white">
                    <span className="text-xs font-mono bg-purple-600 px-3 py-1 rounded-full font-bold">
                      {hub.number} / 06 Core Pillars
                    </span>
                    <p className="mt-2 text-sm font-semibold">{hub.title}</p>
                  </div>
                </div>
                <div className="p-4 space-y-2">
                  <p className="text-xs font-mono uppercase text-slate-400 font-semibold">
                    Key Highlights
                  </p>
                  {hub.highlights.map((h, i) => (
                    <div
                      key={i}
                      className="flex items-center gap-2 text-xs text-slate-700"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-purple-600 shrink-0" />
                      <span>{h}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Metrics Strip ── */}
      <section className="py-10 bg-[#faf8ff] border-b border-purple-100">
        <div className="max-w-7xl mx-auto px-5 sm:px-6 md:px-10">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
            {hub.metrics.map((m, i) => (
              <div
                key={i}
                className="p-5 sm:p-6 rounded-2xl bg-white border border-purple-100 text-center shadow-sm"
              >
                <div className="font-display font-black text-2xl sm:text-4xl text-purple-700">
                  {m.value}
                </div>
                <div className="mt-1 text-xs text-slate-500 font-mono">
                  {m.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Sub-Services Groups ── */}
      <section className="py-16 sm:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-5 sm:px-6 md:px-10 space-y-16">
          {hub.groups.map((group) => {
            const subServices = group.slugs
              .map((slug) => servicesData.find((s) => s.slug === slug))
              .filter((s): s is NonNullable<typeof s> => Boolean(s));

            return (
              <div key={group.title}>
                <div className="mb-8 max-w-2xl">
                  <span className="text-xs font-mono font-bold uppercase tracking-widest text-purple-600">
                    Included Options
                  </span>
                  <h2 className="mt-2 font-display font-black text-2xl sm:text-4xl text-[#0f0f17]">
                    {group.title}
                  </h2>
                  <p className="mt-2 text-sm sm:text-base text-slate-600 font-light">
                    {group.description}
                  </p>
                </div>

                <div
                  className={`grid grid-cols-1 md:grid-cols-2 ${
                    subServices.length === 3 ? "lg:grid-cols-3" : "lg:grid-cols-2"
                  } gap-6`}
                >
                  {subServices.map((sub) => {
                    const isFeatured = group.featuredSlug === sub.slug;
                    return (
                      <Link
                        key={sub.slug}
                        href={`/services/${sub.slug}`}
                        className={`group flex flex-col rounded-3xl overflow-hidden border transition-all duration-300 ${
                          isFeatured
                            ? "bg-[#faf8ff] border-purple-300 shadow-[0_12px_35px_rgba(124,58,237,0.12)] hover:border-purple-500"
                            : "bg-white border-slate-200 shadow-sm hover:border-purple-300 hover:shadow-[0_15px_35px_rgba(124,58,237,0.1)]"
                        }`}
                      >
                        <div className="relative h-44 w-full overflow-hidden bg-slate-900/10">
                          <Image
                            src={sub.heroImage}
                            alt={sub.title}
                            fill
                            className="object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-transparent" />
                          <div className="absolute top-3 left-3">
                            <span className="text-[10px] font-mono font-bold uppercase tracking-wider bg-white/95 text-purple-700 px-2.5 py-1 rounded-full shadow-sm">
                              {sub.categoryBadge}
                            </span>
                          </div>
                        </div>

                        <div className="p-6 flex-1 flex flex-col justify-between">
                          <div>
                            <h3 className="font-display font-black text-lg sm:text-xl text-[#0f0f17] group-hover:text-purple-700 transition-colors leading-snug">
                              {sub.title}
                            </h3>
                            <p className="mt-2 text-xs sm:text-sm text-slate-600 font-light leading-relaxed line-clamp-2">
                              {sub.tagline}
                            </p>

                            <ul className="mt-4 space-y-1.5">
                              {sub.highlights.slice(0, 3).map((h, i) => (
                                <li
                                  key={i}
                                  className="flex items-start gap-2 text-xs text-slate-600"
                                >
                                  <CheckCircle2 className="w-3.5 h-3.5 text-purple-500 mt-0.5 shrink-0" />
                                  <span>{h}</span>
                                </li>
                              ))}
                            </ul>
                          </div>

                          <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
                            <span className="text-xs font-mono font-semibold text-slate-500">
                              {sub.priceBadge}
                            </span>
                            <span className="inline-flex items-center gap-1 text-xs font-display font-bold text-purple-700 group-hover:gap-2 transition-all">
                              <span>View Full Details</span>
                              <ArrowUpRight className="w-3.5 h-3.5" />
                            </span>
                          </div>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ── Bottom Checkout / Onboarding CTA ── */}
      <section className="py-16 bg-[#faf8ff] border-t border-purple-100">
        <div className="max-w-4xl mx-auto px-5 sm:px-6 text-center">
          <div className="rounded-3xl bg-gradient-to-br from-purple-900 via-indigo-950 to-slate-900 text-white p-8 sm:p-12 shadow-2xl border border-purple-300/20">
            <span className="inline-block text-xs font-mono uppercase tracking-widest text-purple-200 bg-white/10 px-3.5 py-1 rounded-full mb-4">
              Ready to Start?
            </span>
            <h2 className="font-display font-black text-2xl sm:text-4xl">
              Get Started With {hub.title}
            </h2>
            <p className="mt-3 text-purple-100 text-sm sm:text-base font-light max-w-xl mx-auto">
              Proceed to our secure checkout portal to enter your agreed amount, or chat with our team on WhatsApp for tailored guidance.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
              <PayNowButton
                serviceSlug={hub.slug}
                serviceTitle={hub.title}
                label="Proceed to Checkout"
                iconSize="w-4 h-4"
                className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-purple-500 hover:bg-purple-400 text-white font-display font-bold text-sm shadow-[0_6px_25px_rgba(124,58,237,0.45)] transition-all"
              />
              <a
                href={`https://wa.me/923322568950?text=${encodeURIComponent(
                  `Hi Xonehub, I want to start ${hub.title}.`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-white font-semibold text-sm transition-all"
              >
                <MessageCircle className="w-4 h-4 text-emerald-400" />
                <span>Chat on WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ── FAQs ── */}
      {hub.faqs.length > 0 && (
        <section className="py-16 bg-slate-50 border-t border-slate-200">
          <div className="max-w-3xl mx-auto px-6">
            <div className="text-center mb-10">
              <h2 className="font-display font-black text-2xl sm:text-3xl text-[#0f0f17]">
                Frequently Asked Questions
              </h2>
            </div>
            <div className="space-y-3">
              {hub.faqs.map((faq, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-sm"
                >
                  <button
                    onClick={() =>
                      setOpenFaqIndex(openFaqIndex === idx ? null : idx)
                    }
                    className="w-full p-5 text-left flex items-center justify-between gap-4 font-display font-bold text-sm sm:text-base text-[#0f0f17]"
                  >
                    <span>{faq.question}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-purple-600 shrink-0 transition-transform ${
                        openFaqIndex === idx ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {openFaqIndex === idx && (
                    <div className="px-6 pb-5 text-sm text-slate-600 font-light leading-relaxed border-t border-slate-100 pt-4">
                      {faq.answer}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      <Footer onOpenQuote={() => setQuoteModalOpen(true)} />
      <QuoteModal
        isOpen={quoteModalOpen}
        onClose={() => setQuoteModalOpen(false)}
      />
    </div>
  );
}
