"use client";

import React, { useState, useEffect } from "react";
import { servicesData } from "@/data/servicesData";
import { PARENT_SERVICE_HUBS } from "@/data/serviceCatalog";
import {
  ShieldCheck,
  Lock,
  CreditCard,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  ExternalLink,
  MessageCircle,
  Loader2,
  AlertCircle,
} from "lucide-react";

export interface PublicWhopPlan {
  id: string;
  productTitle: string;
  productId: string;
  title: string;
  description: string | null;
  amount: number;
  formattedPrice: string;
  currency: string;
  billingType: string;
}

interface PaymentPortalClientProps {
  initialPlans: PublicWhopPlan[];
  initialService?: string;
  initialPlanId?: string;
}

export default function PaymentPortalClient({
  initialService,
}: PaymentPortalClientProps) {
  const [customAmount, setCustomAmount] = useState<string>("");
  const [selectedService, setSelectedService] = useState<string>(() => {
    if (initialService) {
      const lower = initialService.toLowerCase();
      const foundHub = PARENT_SERVICE_HUBS.find(
        (h) => h.slug === lower || h.title.toLowerCase() === lower
      );
      if (foundHub) return foundHub.title;

      const found = servicesData.find(
        (s) => s.slug === lower || s.title.toLowerCase() === lower
      );
      if (found) return found.title;
      return initialService;
    }
    return "Amazon Account Creation";
  });

  const [clientName, setClientName] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [notes, setNotes] = useState("");

  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [activeSession, setActiveSession] = useState<{
    sessionId: string;
    planId: string;
    purchaseUrl: string;
    returnUrl: string;
  } | null>(null);

  useEffect(() => {
    setErrorMessage(null);
  }, [customAmount, clientName, clientEmail]);

  const handleStartCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setIsGenerating(true);

    try {
      const parsed = Number(customAmount);
      if (!Number.isFinite(parsed) || parsed < 1) {
        throw new Error("Please enter a valid amount in USD ($1.00+).");
      }
      if (!clientName.trim() || clientName.trim().length < 2) {
        throw new Error("Please enter your full legal or business name.");
      }
      if (!clientEmail.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clientEmail.trim())) {
        throw new Error("Please enter a valid email address.");
      }
      if (!clientPhone.trim() || clientPhone.trim().length < 6) {
        throw new Error("Please enter your WhatsApp / phone number.");
      }

      const res = await fetch("/api/whop/checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          customAmount: parsed,
          serviceTitle: selectedService,
          clientName,
          clientEmail,
          clientPhone,
          notes,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.ok) {
        throw new Error(
          data.error || "Unable to initialize secure Whop checkout session."
        );
      }

      setActiveSession(data.session);
      if (data.session?.purchaseUrl) {
        window.open(data.session.purchaseUrl, "_blank", "noopener,noreferrer");
      }
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : "Something went wrong initializing payment."
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const formattedTotal =
    customAmount && Number.isFinite(Number(customAmount)) && Number(customAmount) > 0
      ? `$${Number(customAmount).toFixed(2)}`
      : "$0.00";

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* ── LEFT COLUMN: Order Configuration OR Whop Checkout Launch ── */}
      <div className="lg:col-span-7">
        {!activeSession ? (
          <form
            onSubmit={handleStartCheckout}
            className="rounded-2xl bg-white border border-purple-100 shadow-[0_12px_40px_rgba(124,58,237,0.07)] p-5 sm:p-6 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
              <div>
                <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-purple-600">
                  Step 1 of 2 • Billing Details
                </span>
                <h2 className="mt-0.5 font-display font-black text-xl sm:text-2xl text-[#0f0f17]">
                  Configure Your Order
                </h2>
              </div>
              <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-mono font-semibold">
                <Lock className="w-3 h-3" />
                <span>256-Bit Encrypted</span>
              </div>
            </div>

            {/* 1. Select X-One Hub Service */}
            <div>
              <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                1. Select Service / Engagement *
              </label>
              <select
                value={selectedService}
                onChange={(e) => setSelectedService(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#faf8ff] border border-purple-200 text-[#0f0f17] font-medium text-sm focus:outline-none focus:border-purple-600 transition-colors"
              >
                <optgroup label="Core Service Pillars">
                  {PARENT_SERVICE_HUBS.map((hub) => (
                    <option key={hub.slug} value={hub.title}>
                      {hub.title} ({hub.category})
                    </option>
                  ))}
                </optgroup>
                <optgroup label="Specific Services">
                  {servicesData.map((svc) => (
                    <option key={svc.slug} value={svc.title}>
                      {svc.number}. {svc.title} ({svc.category})
                    </option>
                  ))}
                </optgroup>
                <option value="Custom Retainer / Agency Invoice">
                  Custom Retainer / Agency Invoice
                </option>
              </select>
            </div>

            {/* 2. Custom Amount (USD) */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-slate-600">
                  2. Enter Amount to Pay (USD) *
                </label>
                <span className="text-[11px] font-mono text-purple-600 font-semibold">
                  Powered by Whop Payments
                </span>
              </div>

              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-display font-bold text-slate-500">
                  $
                </span>
                <input
                  type="number"
                  min="1"
                  step="0.01"
                  required
                  value={customAmount}
                  onChange={(e) => setCustomAmount(e.target.value)}
                  placeholder="Enter amount e.g. 500"
                  className="w-full pl-8 pr-14 py-2.5 rounded-xl bg-[#faf8ff] border border-purple-200 text-[#0f0f17] font-mono font-bold text-sm focus:outline-none focus:border-purple-600 focus:bg-white transition-colors"
                />
                <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-mono text-slate-400">
                  USD
                </span>
              </div>
            </div>

            {/* 3. Client Information */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-slate-600 mb-1">
                  Full Legal / Business Name *
                </label>
                <input
                  type="text"
                  required
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="e.g. Hamza Tariq"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-[#0f0f17] text-sm focus:outline-none focus:border-purple-600 focus:bg-white transition-colors"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-slate-600 mb-1">
                  Email for Receipt &amp; Onboarding *
                </label>
                <input
                  type="email"
                  required
                  value={clientEmail}
                  onChange={(e) => setClientEmail(e.target.value)}
                  placeholder="you@company.com"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-[#0f0f17] text-sm focus:outline-none focus:border-purple-600 focus:bg-white transition-colors"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-slate-600 mb-1">
                  WhatsApp Number *
                </label>
                <input
                  type="tel"
                  required
                  value={clientPhone}
                  onChange={(e) => setClientPhone(e.target.value)}
                  placeholder="+1 / +44 / +92 ..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-[#0f0f17] text-sm focus:outline-none focus:border-purple-600 focus:bg-white transition-colors"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-slate-600 mb-1">
                  Reference / Company Name (Optional)
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="LLC name or Amazon store note"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-[#0f0f17] text-sm focus:outline-none focus:border-purple-600 focus:bg-white transition-colors"
                />
              </div>
            </div>

            {errorMessage && (
              <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs space-y-2.5">
                <div className="flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold">Unable to start checkout</p>
                    <p className="text-red-600/90">{errorMessage}</p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2 pl-6">
                  <button
                    type="submit"
                    disabled={isGenerating}
                    className="px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white font-semibold text-[11px] cursor-pointer"
                  >
                    Retry Payment
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setErrorMessage(null);
                      setActiveSession(null);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-white border border-red-200 text-red-700 hover:bg-red-100 font-semibold text-[11px] cursor-pointer"
                  >
                    Cancel / Reset
                  </button>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={isGenerating}
              className="w-full py-3.5 px-6 rounded-xl bg-gradient-to-r from-purple-600 via-indigo-600 to-purple-700 hover:from-purple-500 hover:to-indigo-600 disabled:opacity-60 text-white font-display font-bold text-sm flex items-center justify-center gap-2 shadow-[0_10px_25px_rgba(124,58,237,0.3)] transition-all cursor-pointer"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Initializing Secure Whop Session...</span>
                </>
              ) : (
                <>
                  <CreditCard className="w-4 h-4" />
                  <span>Proceed to Secure Checkout ({formattedTotal})</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        ) : (
          <div className="rounded-2xl bg-white border border-purple-200 shadow-[0_15px_45px_rgba(124,58,237,0.1)] overflow-hidden">
            <div className="px-5 py-3.5 bg-[#faf8ff] border-b border-purple-100 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setActiveSession(null)}
                className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-purple-700 hover:text-purple-900 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Edit Order Details</span>
              </button>

              <div className="flex items-center gap-3">
                <span className="text-[11px] font-mono text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full flex items-center gap-1">
                  <Lock className="w-3 h-3" />
                  <span>Session: {activeSession.sessionId.slice(0, 12)}...</span>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setActiveSession(null);
                    setErrorMessage(null);
                  }}
                  className="text-[11px] font-mono font-bold text-red-600 hover:text-red-700 bg-red-50 border border-red-200 px-2.5 py-1 rounded-full cursor-pointer"
                >
                  Cancel Checkout
                </button>
              </div>
            </div>

            <div className="p-8 text-center space-y-5 bg-white">
              <div className="w-14 h-14 rounded-2xl bg-purple-50 border border-purple-200 text-purple-600 flex items-center justify-center mx-auto">
                <ShieldCheck className="w-7 h-7" />
              </div>

              <div className="space-y-1.5 max-w-md mx-auto">
                <span className="inline-block text-[10px] font-mono font-bold uppercase tracking-widest text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
                  Checkout Session Ready
                </span>
                <h3 className="font-display font-black text-xl text-[#0f0f17]">
                  Complete Your Payment on Whop
                </h3>
                <p className="text-slate-600 text-xs sm:text-sm font-light leading-relaxed">
                  Your encrypted checkout session for{" "}
                  <strong className="text-[#0f0f17] font-semibold">
                    {selectedService}
                  </strong>{" "}
                  ({formattedTotal}) is ready.
                </p>
              </div>

              <div className="flex justify-center pt-1">
                <a
                  href={activeSession.purchaseUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-7 py-3.5 rounded-xl bg-gradient-to-r from-purple-600 via-indigo-600 to-purple-700 hover:from-purple-500 hover:to-indigo-600 text-white font-display font-bold text-sm flex items-center justify-center gap-2 shadow-[0_10px_25px_rgba(124,58,237,0.3)] transition-all"
                >
                  <Lock className="w-4 h-4" />
                  <span>Pay Now via Whop Checkout</span>
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>

              <p className="text-[11px] font-mono text-slate-400">
                Cards • Apple Pay • Google Pay • 3D-Secure Protected
              </p>
            </div>
          </div>
        )}
      </div>

      {/* ── RIGHT COLUMN: Order Summary & Trust Guarantees ── */}
      <div className="lg:col-span-5 space-y-4">
        <div className="rounded-2xl bg-gradient-to-br from-[#0d0b18] via-[#151029] to-[#0a0910] text-white p-5 sm:p-6 shadow-xl border border-purple-500/20">
          <div className="flex items-center gap-2 text-[10px] font-mono uppercase tracking-widest text-purple-300 mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Official Merchant Summary</span>
          </div>

          <h3 className="font-display font-black text-lg sm:text-xl text-white leading-snug">
            {selectedService}
          </h3>

          <div className="mt-4 pt-4 border-t border-white/10 space-y-2.5 text-xs sm:text-sm">
            <div className="flex items-center justify-between text-zinc-300">
              <span>Merchant of Record</span>
              <span className="font-mono font-bold text-white">XONEHUB (Whop Verified)</span>
            </div>
            <div className="flex items-center justify-between text-zinc-300">
              <span>Payment Type</span>
              <span className="font-semibold text-purple-200">Custom Agreed Amount</span>
            </div>
            <div className="flex items-center justify-between text-zinc-300">
              <span>Statement Descriptor</span>
              <span className="font-mono text-xs bg-white/10 px-2 py-0.5 rounded-md text-purple-200">
                WHOP*XONEHUB
              </span>
            </div>

            <div className="pt-3 mt-3 border-t border-white/10 flex items-baseline justify-between">
              <span className="text-[11px] font-mono uppercase tracking-wider text-purple-300">
                Total Due Today
              </span>
              <span className="font-display font-black text-2xl text-white">
                {formattedTotal}
              </span>
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-white/10 space-y-2 text-[11px] text-zinc-300">
            <div className="flex items-start gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
              <span>
                Accepts Visa, Mastercard, Amex, Apple Pay, Google Pay &amp; regional cards worldwide.
              </span>
            </div>
            <div className="flex items-start gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
              <span>
                3D-Secure authentication &amp; PCI-DSS Level 1 compliant processing via Whop.
              </span>
            </div>
          </div>
        </div>

        {/* Support Card */}
        <div className="rounded-2xl bg-[#faf8ff] border border-purple-100 p-4 sm:p-5 space-y-2">
          <div className="flex items-center gap-2 text-purple-800 font-display font-bold text-xs sm:text-sm">
            <ShieldCheck className="w-4 h-4 text-purple-600" />
            <span>Need Help With Billing?</span>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed font-light">
            Message our billing desk on WhatsApp if you need any assistance with your payment.
          </p>
          <a
            href={`https://wa.me/923322568950?text=${encodeURIComponent(
              `Hi Xonehub Billing Team, I want to complete my online payment for ${selectedService}.`
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-xs font-display font-bold text-emerald-700 hover:text-emerald-800 pt-0.5"
          >
            <MessageCircle className="w-3.5 h-3.5 text-emerald-600" />
            <span>Chat with Billing Support on WhatsApp →</span>
          </a>
        </div>
      </div>
    </div>
  );
}
