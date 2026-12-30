"use client";

import React, { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import SiteLayout from "@/components/SiteLayout";
import { CheckCircle2, MessageCircle, ArrowRight, Home } from "lucide-react";

function SuccessCard() {
  const searchParams = useSearchParams();
  const serviceName =
    searchParams.get("service") || "X ONE HUB Business Package";
  const referenceId =
    searchParams.get("receipt") ||
    searchParams.get("session") ||
    searchParams.get("plan") ||
    "WHOP-VERIFIED";

  const whatsappMsg = encodeURIComponent(
    `Hello X ONE HUB Team,\n\nI have just completed my online payment on xonehub.com/pay.\nService: ${serviceName}\nReference ID: ${referenceId}\n\nPlease start my onboarding!`
  );

  return (
    <div className="rounded-3xl bg-white border border-purple-200 shadow-[0_25px_70px_rgba(124,58,237,0.12)] p-8 sm:p-12 text-center">
      <div className="w-20 h-20 rounded-3xl bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center mx-auto mb-6 shadow-sm">
        <CheckCircle2 className="w-10 h-10" />
      </div>

      <span className="inline-block text-xs font-mono font-bold uppercase tracking-widest text-emerald-700 bg-emerald-50 border border-emerald-200 px-3.5 py-1 rounded-full mb-4">
        Payment Verified • WHOP*XONEHUB
      </span>

      <h1 className="font-display font-black text-3xl sm:text-4xl text-[#0f0f17]">
        Thank You! Order Confirmed
      </h1>

      <p className="mt-3 text-slate-600 text-sm sm:text-base font-light leading-relaxed max-w-lg mx-auto">
        Your payment for{" "}
        <strong className="text-[#0f0f17] font-semibold">{serviceName}</strong>{" "}
        has been received. A payment receipt has been sent to your email and our
        onboarding desk has been notified.
      </p>

      <div className="mt-7 p-4 rounded-2xl bg-[#faf8ff] border border-purple-100 text-left space-y-2 text-xs font-mono">
        <div className="flex items-center justify-between">
          <span className="text-slate-500">SERVICE:</span>
          <span className="font-bold text-[#0f0f17] text-right">
            {serviceName}
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-slate-500">REFERENCE:</span>
          <span className="font-bold text-purple-700">{referenceId}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-slate-500">STATUS:</span>
          <span className="font-bold text-emerald-600">
            PAID &amp; QUEUED FOR ONBOARDING
          </span>
        </div>
      </div>

      <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3.5">
        <a
          href={`https://wa.me/923322568950?text=${whatsappMsg}`}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full sm:w-auto px-7 py-4 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white font-display font-bold text-sm flex items-center justify-center gap-2 shadow-lg transition-all"
        >
          <MessageCircle className="w-4 h-4" />
          <span>Start Instant WhatsApp Onboarding</span>
          <ArrowRight className="w-4 h-4" />
        </a>

        <Link
          href="/"
          className="w-full sm:w-auto px-6 py-4 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
        >
          <Home className="w-4 h-4" />
          <span>Return Home</span>
        </Link>
      </div>
    </div>
  );
}

export default function PaySuccessPage() {
  return (
    <SiteLayout>
      <section className="pt-36 pb-24 bg-[#faf8ff] min-h-[82vh] flex items-center">
        <div className="max-w-2xl mx-auto px-6 w-full">
          <Suspense
            fallback={
              <div className="rounded-3xl bg-white border border-purple-200 p-12 text-center text-sm font-mono text-slate-500">
                Confirming payment details...
              </div>
            }
          >
            <SuccessCard />
          </Suspense>
        </div>
      </section>
    </SiteLayout>
  );
}
