"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import SectionLabel from "./ui/SectionLabel";
import { HoverMember, HoverMemberItem } from "./v1/skiper6";
import { Skiper30 } from "./v1/skiper30";
import { CORE_SERVICES } from "@/data/serviceCatalog";
import { ArrowUpRight } from "lucide-react";

interface SolutionsSectionProps {
  onSelectService?: (serviceName: string) => void;
}

export default function SolutionsSection({
  onSelectService,
}: SolutionsSectionProps) {
  const hoverMembersData: HoverMemberItem[] = CORE_SERVICES.map((s) => ({
    id: s.id,
    name: s.title,
    shortName: s.shortName,
    image: s.image,
    category: s.category,
    tagline: s.tagline,
    slug: s.slug,
    highlight: s.highlight,
    tags: s.tags,
  }));

  return (
    <section
      id="services"
      className="relative py-20 sm:py-24 md:py-32 bg-white overflow-hidden border-t border-purple-100"
    >
      {/* Background ambient lighting */}
      <div className="ambient-glow w-[500px] h-[500px] top-1/4 -left-32 bg-purple-200/40 pointer-events-none" />
      <div className="ambient-glow w-[500px] h-[500px] bottom-10 -right-20 bg-violet-200/40 pointer-events-none" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 md:px-10 z-10">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8"
        >
          <div>
            <SectionLabel number="02" text="Core Solutions" />
            <h2 className="mt-4 font-display font-black text-4xl sm:text-5xl md:text-6xl text-[#0f0f17] tracking-tight">
              Our Core <span className="gradient-text-purple">Services</span>
            </h2>
          </div>
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <p className="text-slate-600 max-w-md text-sm sm:text-base leading-relaxed font-light">
              6 streamlined pillars covering Amazon, US LLC Formation, and Global Banking. Open any service to explore options inside.
            </p>
            <Link
              href="/services"
              className="inline-flex items-center gap-1.5 self-start sm:self-auto text-xs font-mono font-bold uppercase tracking-wider text-purple-700 bg-purple-50 hover:bg-purple-100 border border-purple-200 px-4 py-2 rounded-full transition-all shrink-0"
            >
              <span>Explore All Services</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </motion.div>

        {/* ── HoverMember Showcase (6 Core Pillars — navigates directly to detail page) ── */}
        <div className="w-full my-6 sm:my-8 mb-10 sm:mb-14">
          <HoverMember
            teamMembers={hoverMembersData}
            defaultName="X-ONE HUB"
            backgroundColor="bg-transparent"
            textColor="text-slate-300"
            hoverTextColor="text-purple-600"
          />
        </div>

        {/* ── Services Gallery (Static on mobile/tablet, smooth framed parallax on desktop) ── */}
        <div className="w-full my-6 sm:my-8 mb-12 sm:mb-16">
          <Skiper30 onSelectService={onSelectService} />
        </div>

        {/* ── Explore All Services CTA Banner ── */}
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
          className="p-6 sm:p-10 rounded-3xl bg-gradient-to-r from-purple-700 via-indigo-700 to-purple-800 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 shadow-xl"
        >
          <div className="space-y-2">
            <span className="text-xs font-mono uppercase tracking-widest text-purple-200 font-bold flex items-center gap-2">
              6 Core Service Pillars
            </span>
            <h3 className="font-display font-black text-xl sm:text-3xl text-white">
              Ready to Explore Every Option?
            </h3>
            <p className="text-xs sm:text-sm text-purple-100 font-light max-w-xl leading-relaxed">
              Browse our 6 core services — including LLC states (Wyoming, Florida, Texas), global banking &amp; US physical banks, and full wholesale &amp; private label account management.
            </p>
          </div>
          <Link
            href="/services"
            className="w-full sm:w-auto justify-center px-6 sm:px-8 py-3.5 sm:py-4 rounded-full bg-white text-purple-800 font-display font-bold text-xs sm:text-sm hover:bg-purple-50 transition-all shrink-0 shadow-lg flex items-center gap-2 group"
          >
            <span>Explore All Services</span>
            <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
