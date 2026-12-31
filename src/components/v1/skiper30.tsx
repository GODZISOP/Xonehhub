"use client";

import React, { useRef, useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useScroll, useTransform, MotionValue } from "framer-motion";
import Lenis from "lenis";
import { CORE_SERVICES, CoreServicePillar } from "@/data/serviceCatalog";
import {
  ArrowUpRight,
  CheckCircle2,
  FileCheck2,
  ShoppingCart,
  Building2,
  Tag,
  Briefcase,
  Landmark,
} from "lucide-react";

const ICON_MAP: Record<string, React.ElementType> = {
  "amazon-account-creation": ShoppingCart,
  "account-management": Briefcase,
  "bank-account-creation": Landmark,
  "llc-formation": Building2,
  "brand-approvals": Tag,
  "trademark-brand-registry": FileCheck2,
};

function PillarCard({ service }: { service: CoreServicePillar }) {
  const Icon = ICON_MAP[service.slug] || Briefcase;

  return (
    <Link
      href={`/services/${service.slug}`}
      className="group relative flex flex-col justify-between h-full rounded-2xl sm:rounded-3xl bg-white border border-purple-100 shadow-[0_10px_30px_rgba(124,58,237,0.06)] hover:border-purple-300 hover:shadow-[0_20px_45px_rgba(124,58,237,0.14)] transition-all duration-300 overflow-hidden"
    >
      <div>
        {/* Image Banner */}
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-purple-50">
          <Image
            src={service.image}
            alt={service.title}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent pointer-events-none" />

          <div className="absolute top-3 left-3 right-3 flex items-center justify-between pointer-events-none">
            <span className="font-mono text-xs font-bold text-white bg-black/75 px-2.5 py-0.5 rounded-full border border-white/20">
              {service.number}
            </span>
            <span className="text-[10px] font-mono font-bold text-purple-100 bg-purple-600 px-2.5 py-0.5 rounded-full border border-purple-400/40 shadow-sm">
              {service.highlight}
            </span>
          </div>

          <div className="absolute bottom-3 left-3 pointer-events-none">
            <span className="text-[10px] font-mono uppercase tracking-widest text-purple-200 bg-black/75 px-2.5 py-0.5 rounded-full border border-white/20">
              {service.category}
            </span>
          </div>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6">
          <div className="flex items-center gap-3 mb-2.5">
            <div className="w-9 h-9 rounded-xl bg-purple-50 border border-purple-200 flex items-center justify-center text-purple-700 group-hover:bg-purple-600 group-hover:text-white transition-colors duration-300 shrink-0">
              <Icon className="w-4 h-4" />
            </div>
            <h3 className="font-display font-bold text-lg sm:text-xl text-[#0f0f17] group-hover:text-purple-700 transition-colors leading-tight">
              {service.title}
            </h3>
          </div>

          <p className="text-slate-600 text-xs sm:text-sm leading-relaxed mb-4 font-light">
            {service.tagline}
          </p>

          <div className="space-y-1.5 mb-4">
            {service.capabilities.slice(0, 3).map((cap, i) => (
              <div
                key={i}
                className="flex items-start gap-2 text-xs text-slate-700"
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-purple-600 shrink-0 mt-0.5" />
                <span>{cap}</span>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-1.5 pt-3 border-t border-purple-100">
            {service.tags.map((tag) => (
              <span
                key={tag}
                className="text-[10px] font-mono text-purple-700 bg-purple-50 px-2 py-0.5 rounded-md border border-purple-100"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Action Footer — Clean Explore CTA, NO price, NO Pay Now */}
      <div className="p-5 sm:p-6 pt-0">
        <div className="w-full py-2.5 px-4 rounded-full bg-purple-600 group-hover:bg-purple-700 text-white font-display font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm transition-all">
          <span>Explore Service</span>
          <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
        </div>
      </div>
    </Link>
  );
}

function DesktopParallaxColumn({
  items,
  y,
}: {
  items: CoreServicePillar[];
  y: MotionValue<number>;
}) {
  return (
    <motion.div
      className="flex flex-col gap-7 w-1/3 min-w-0 will-change-transform transform-gpu"
      style={{ y }}
    >
      {items.map((service) => (
        <div key={service.id} className="relative w-full">
          <PillarCard service={service} />
        </div>
      ))}
    </motion.div>
  );
}

function MobileAnimatedCard({
  service,
  index,
}: {
  service: CoreServicePillar;
  index: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{
        duration: 0.55,
        delay: (index % 2) * 0.08,
        ease: [0.22, 1, 0.36, 1],
      }}
      className="will-change-transform"
    >
      <PillarCard service={service} />
    </motion.div>
  );
}

export function Skiper30({
  onSelectService,
}: {
  onSelectService?: (name: string) => void;
}) {
  void onSelectService;
  const desktopContainerRef = useRef<HTMLDivElement>(null);
  const [isDesktop, setIsDesktop] = useState(false);
  const [stableHeight, setStableHeight] = useState(900);

  useEffect(() => {
    let lastWidth = window.innerWidth;

    const updateLayout = () => {
      const w = window.innerWidth;
      setIsDesktop(w >= 1024 && window.matchMedia("(pointer: fine)").matches);
      // Only update height on initial load or when width changes (prevents mobile URL-bar resize jitter)
      if (w !== lastWidth || stableHeight === 900) {
        lastWidth = w;
        setStableHeight(window.innerHeight);
      }
    };

    updateLayout();
    window.addEventListener("resize", updateLayout);
    return () => window.removeEventListener("resize", updateLayout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Only enable Lenis smooth scroll on desktop fine-pointer devices (never fights touch momentum on mobile)
  useEffect(() => {
    if (!isDesktop) return;

    let lenis: Lenis | null = null;
    let rafId = 0;

    try {
      lenis = new Lenis({
        duration: 1.2,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
      });

      const raf = (time: number) => {
        lenis?.raf(time);
        rafId = requestAnimationFrame(raf);
      };

      rafId = requestAnimationFrame(raf);
    } catch {
      // Graceful fallback
    }

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      lenis?.destroy();
    };
  }, [isDesktop]);

  const { scrollYProgress } = useScroll({
    target: desktopContainerRef,
    offset: ["start end", "end start"],
  });

  // Balanced Olivier Larose differential parallax travel on desktop:
  // Keeps all 6 cards immediately visible with zero empty top gap and zero clipping
  const travel = Math.min(85, Math.max(55, Math.round(stableHeight * 0.085)));
  const y1 = useTransform(scrollYProgress, [0, 1], [-travel, travel]);
  const y2 = useTransform(scrollYProgress, [0, 1], [travel * 1.25, -travel * 1.25]);
  const y3 = useTransform(scrollYProgress, [0, 1], [-travel * 0.85, travel * 0.85]);

  const col1 = CORE_SERVICES.slice(0, 2);
  const col2 = CORE_SERVICES.slice(2, 4);
  const col3 = CORE_SERVICES.slice(4, 6);

  return (
    <div className="relative w-full rounded-3xl border border-purple-100/90 bg-gradient-to-b from-purple-50/40 via-white to-purple-50/30 shadow-[0_20px_60px_rgba(124,58,237,0.08)] overflow-hidden">
      {/* Ambient lighting */}
      <div className="absolute top-1/4 -left-32 w-[460px] h-[460px] rounded-full bg-purple-200/30 blur-[130px] pointer-events-none" />
      <div className="absolute bottom-1/4 -right-32 w-[460px] h-[460px] rounded-full bg-violet-200/30 blur-[130px] pointer-events-none" />

      {/* Signature floating indicator badge */}
      <div className="relative z-30 flex justify-center pt-5 sm:pt-6 pointer-events-none">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/90 backdrop-blur-md border border-purple-200 text-purple-700 text-[11px] sm:text-xs font-mono font-semibold shadow-sm">
          <span>SCROLL TO EXPLORE PARALLAX GALLERY</span>
        </div>
      </div>

      {/* Mobile & Tablet (< 1024px): Smooth GPU scroll-reveal cards — zero shake, zero clipping */}
      <div className="lg:hidden relative z-10 grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 p-4 sm:p-6 pt-5">
        {CORE_SERVICES.map((service, index) => (
          <MobileAnimatedCard key={service.id} service={service} index={index} />
        ))}
      </div>

      {/* Desktop (>= 1024px): Signature 3-column differential parallax gallery */}
      <div
        ref={desktopContainerRef}
        className="hidden lg:flex relative z-10 gap-7 px-8 pt-14 pb-20 items-start"
      >
        <DesktopParallaxColumn items={col1} y={y1} />
        <DesktopParallaxColumn items={col2} y={y2} />
        <DesktopParallaxColumn items={col3} y={y3} />
      </div>
    </div>
  );
}

export const OliverParallax = Skiper30;
export default Skiper30;
