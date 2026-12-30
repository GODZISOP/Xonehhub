"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import SiteLayout from "@/components/SiteLayout";
import PaymentPortalClient, { PublicWhopPlan } from "@/components/PaymentPortalClient";
import { ChevronRight, ShieldCheck, Loader2 } from "lucide-react";

function PayPageContent() {
  const searchParams = useSearchParams();
  const initialService = searchParams.get("service") || undefined;
  const initialPlanId = searchParams.get("plan") || undefined;

  const [plans, setPlans] = useState<PublicWhopPlan[] | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/whop/plans")
      .then((r) => r.json())
      .then((data) => {
        if (!active) return;
        setPlans(Array.isArray(data?.plans) ? data.plans : []);
      })
      .catch(() => {
        if (!active) return;
        setPlans([]);
      });
    return () => {
      active = false;
    };
  }, []);

  if (plans === null) {
    return (
      <div className="rounded-3xl bg-white border border-purple-100 p-16 flex flex-col items-center justify-center gap-3 text-slate-500">
        <Loader2 className="w-8 h-8 text-purple-600 animate-spin" />
        <span className="text-xs font-mono uppercase tracking-widest">
          Loading Verified Whop Packages...
        </span>
      </div>
    );
  }

  return (
    <PaymentPortalClient
      initialPlans={plans}
      initialService={initialService}
      initialPlanId={initialPlanId}
    />
  );
}

export default function PayPage() {
  return (
    <SiteLayout>
      {/* Header Banner */}
      <section className="relative pt-32 sm:pt-36 pb-12 bg-white border-b border-slate-200 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_50%_at_50%_-20%,rgba(124,58,237,0.09),transparent)]" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 md:px-10 z-10">
          {/* Breadcrumb */}
          <div className="flex items-center gap-2 text-xs font-mono text-slate-400 mb-4">
            <Link href="/" className="hover:text-purple-700 transition-colors">
              Home
            </Link>
            <ChevronRight className="w-3 h-3" />
            <span className="text-purple-700 font-semibold">
              Client Payment Portal
            </span>
          </div>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-purple-50 border border-purple-200 text-purple-700 font-mono text-xs font-bold uppercase tracking-wider mb-4">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Official Whop Verified Checkout</span>
              </div>
              <h1 className="font-display font-black text-3xl sm:text-5xl text-[#0f0f17] tracking-tight">
                Secure Client{" "}
                <span className="gradient-text-purple">Payment Portal</span>
              </h1>
              <p className="mt-3 text-slate-600 text-sm sm:text-base max-w-2xl font-light leading-relaxed">
                Select your X ONE HUB service package below and complete your
                payment securely without leaving our website. All transactions
                are protected by Whop&apos;s global PCI-DSS infrastructure.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Main Checkout Section */}
      <section className="py-12 sm:py-16 bg-[#faf8ff]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-10">
          <Suspense
            fallback={
              <div className="rounded-3xl bg-white border border-purple-100 p-16 flex flex-col items-center justify-center gap-3 text-slate-500">
                <Loader2 className="w-8 h-8 text-purple-600 animate-spin" />
                <span className="text-xs font-mono uppercase tracking-widest">
                  Loading Portal...
                </span>
              </div>
            }
          >
            <PayPageContent />
          </Suspense>
        </div>
      </section>
    </SiteLayout>
  );
}
