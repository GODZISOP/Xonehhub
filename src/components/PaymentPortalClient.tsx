"use client";

import React, { useState, useEffect } from "react";
import { servicesData } from "@/data/servicesData";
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
  initialPlans,
  initialService,
  initialPlanId,
}: PaymentPortalClientProps) {
  const [plans] = useState<PublicWhopPlan[]>(initialPlans);
  const [selectedPlanId, setSelectedPlanId] = useState<string>(() => {
    if (initialPlanId && initialPlans.some((p) => p.id === initialPlanId)) {
      return initialPlanId;
    }
    return "custom";
  });

  const [customAmount, setCustomAmount] = useState<string>("100");
  const [selectedService, setSelectedService] = useState<string>(() => {
    if (initialService) {
      const found = servicesData.find(
        (s) =>
          s.slug === initialService.toLowerCase() ||
          s.title.toLowerCase() === initialService.toLowerCase()
      );
      if (found) return found.title;
      return initialService;
    }
    return servicesData[0]?.title || "Wyoming LLC Formation";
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
  }, [selectedPlanId, customAmount, clientName, clientEmail]);

  const activePlan = plans.find((p) => p.id === selectedPlanId) || null;
  const isCustomMode = selectedPlanId === "custom";

  const handleStartCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setIsGenerating(true);

    try {
      const payload: Record<string, unknown> = {
        serviceTitle: selectedService,
        clientName,
        clientEmail,
        clientPhone,
        notes,
      };

      if (isCustomMode) {
        const parsed = Number(customAmount);
        if (!Number.isFinite(parsed) || parsed < 1) {
          throw new Error("Please enter a valid amount in USD ($1.00+).");
        }
        payload.customAmount = parsed;
      } else {
        payload.planId = selectedPlanId;
      }

      const res = await fetch("/api/whop/checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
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

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* ── LEFT COLUMN: Order Configuration OR Embedded Whop Checkout ── */}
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
              <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-mono font-semibold">
                <Lock className="w-3.5 h-3.5" />
                <span>256-Bit Encrypted</span>
                {/* Custom Amount Option */}
                <button
                  type="button"
                  onClick={() => setSelectedPlanId("custom")}
                  className={`text-left p-4 rounded-2xl border transition-all relative ${
                    isCustomMode
                      ? "bg-purple-50/90 border-purple-600 shadow-[0_6px_20px_rgba(124,58,237,0.14)]"
                      : "bg-white border-slate-200 hover:border-purple-300"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-display font-black text-lg text-[#0f0f17]">
                      Custom Amount
                    </span>
                    <span
                      className={`w-4 h-4 rounded-full border flex items-center justify-center mt-1 shrink-0 ${
                        isCustomMode
                          ? "border-purple-600 bg-purple-600 text-white"
                          : "border-slate-300"
                      }`}
                    >
                      {isCustomMode && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                    </span>
                  </div>
                  <p className="mt-1 text-xs font-semibold text-slate-700">
                    Enter any agreed USD amount
                  </p>
                  <span className="mt-1 inline-block text-[10px] font-mono uppercase tracking-wider text-purple-700 bg-purple-100/80 px-2 py-0.5 rounded-md">
                    Dynamic USD Invoice
                  </span>
                </button>
              </div>

              {isCustomMode && (
                <div className="mt-3 p-4 rounded-2xl bg-[#faf8ff] border border-purple-200">
                  <label className="block text-xs font-mono font-bold uppercase tracking-wider text-purple-800 mb-1.5">
                    Enter Amount to Pay (USD) *
                  </label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 font-display font-bold text-slate-500">
                      $
                    </span>
                    <input
                      type="number"
                      min="1"
                      step="0.01"
                      required={isCustomMode}
                      value={customAmount}
                      onChange={(e) => setCustomAmount(e.target.value)}
                      placeholder="e.g. 500.00"
                      className="w-full pl-8 pr-16 py-3 rounded-xl bg-white border border-purple-200 text-[#0f0f17] font-mono font-bold text-sm focus:outline-none focus:border-purple-600"
                    />
                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-mono text-slate-400">
                      USD
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* 1. Select X-One Hub Service */}
            <div>
              <label className="block text-xs font-mono font-bold uppercase tracking-wider text-slate-600 mb-2">
                1. Select Service / Engagement *
              </label>
              <select
                value={selectedService}
                onChange={(e) => setSelectedService(e.target.value)}
                className="w-full px-4 py-3.5 rounded-2xl bg-[#faf8ff] border border-purple-200 text-[#0f0f17] font-medium text-sm focus:outline-none focus:border-purple-600 transition-colors"
              >
                {servicesData.map((svc) => (
                  <option key={svc.slug} value={svc.title}>
                    {svc.number}. {svc.title} ({svc.category})
                  </option>
                ))}
                <option value="Custom Retainer / Agency Invoice">
                  Custom Retainer / Agency Invoice
                </option>
              </select>
            </div>

            {/* 2. Select Payment Tier / Package */}
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <label className="block text-xs font-mono font-bold uppercase tracking-wider text-slate-600">
                  2. Select Payment Package (USD) *
                </label>
                <span className="text-[11px] font-mono text-purple-600 font-semibold">
                  Powered by Whop Payments
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {plans.map((plan) => {
                  const isSelected = selectedPlanId === plan.id;
                  return (
                    <button
                      type="button"
                      key={plan.id}
                      onClick={() => setSelectedPlanId(plan.id)}
                      className={`text-left p-4 rounded-2xl border transition-all relative ${
                        isSelected
                          ? "bg-purple-50/90 border-purple-600 shadow-[0_6px_20px_rgba(124,58,237,0.14)]"
                          : "bg-white border-slate-200 hover:border-purple-300"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="font-display font-black text-xl text-[#0f0f17]">
                          {plan.formattedPrice}
                        </span>
                        <span
                          className={`w-4 h-4 rounded-full border flex items-center justify-center mt-1 shrink-0 ${
                            isSelected
                              ? "border-purple-600 bg-purple-600 text-white"
                              : "border-slate-300"
                          }`}
                        >
                          {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                        </span>
                      </div>
                      <p className="mt-1 text-xs font-semibold text-slate-800 line-clamp-1">
                        {plan.title}
                      </p>
                      <span className="mt-1 inline-block text-[10px] font-mono uppercase tracking-wider text-purple-700 bg-purple-100/80 px-2 py-0.5 rounded-md">
                        {plan.billingType === "one_time" ? "One-Time Payment" : "Subscription"}
                      </span>
                    </button>
                  );
                })}

                {/* Custom Amount Option */}
                <button
                  type="button"
                  onClick={() => setSelectedPlanId("custom")}
                  className={`text-left p-4 rounded-2xl border transition-all relative ${
                    isCustomMode
                      ? "bg-purple-50/90 border-purple-600 shadow-[0_6px_20px_rgba(124,58,237,0.14)]"
                      : "bg-white border-slate-200 hover:border-purple-300"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-display font-black text-lg text-[#0f0f17]">
                      Custom Amount
                    </span>
                    <span
                      className={`w-4 h-4 rounded-full border flex items-center justify-center mt-1 shrink-0 ${
                        isCustomMode
                          ? "border-purple-600 bg-purple-600 text-white"
                          : "border-slate-300"
                      }`}
                    >
                      {isCustomMode && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                    </span>
                  </div>
                  <p className="mt-1 text-xs font-semibold text-slate-700">
                    Enter any agreed USD amount
                  </p>
                  <span className="mt-1 inline-block text-[10px] font-mono uppercase tracking-wider text-purple-700 bg-purple-100/80 px-2 py-0.5 rounded-md">
                    Dynamic USD Invoice
                  </span>
                </button>
              </div>

              {isCustomMode && (
                <div className="mt-3 p-4 rounded-2xl bg-[#faf8ff] border border-purple-200">
                  <label className="block text-xs font-mono font-bold uppercase tracking-wider text-purple-800 mb-1.5">
                    Enter Amount to Pay (USD) *
                  </label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 font-display font-bold text-slate-500">
                      $
                    </span>
                    <input
                      type="number"
                      min="1"
                      step="0.01"
                      required={isCustomMode}
                      value={customAmount}
                      onChange={(e) => setCustomAmount(e.target.value)}
                      placeholder="e.g. 500.00"
                      className="w-full pl-8 pr-16 py-3 rounded-xl bg-white border border-purple-200 text-[#0f0f17] font-mono font-bold text-sm focus:outline-none focus:border-purple-600"
                    />
                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-mono text-slate-400">
                      USD
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* 3. Client Information */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-mono font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                  Full Legal / Business Name *
                </label>
                <input
                  type="text"
                  required
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="e.g. Hamza Tariq"
                  className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-[#0f0f17] text-sm focus:outline-none focus:border-purple-600 focus:bg-white transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-mono font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                  Email for Receipt & Onboarding *
                </label>
                <input
                  type="email"
                  required
                  value={clientEmail}
                  onChange={(e) => setClientEmail(e.target.value)}
                  placeholder="you@company.com"
                  className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-[#0f0f17] text-sm focus:outline-none focus:border-purple-600 focus:bg-white transition-colors"
                />
                {/* Custom Amount Option */}
                <button
                  type="button"
                  onClick={() => setSelectedPlanId("custom")}
                  className={`text-left p-4 rounded-2xl border transition-all relative ${
                    isCustomMode
                      ? "bg-purple-50/90 border-purple-600 shadow-[0_6px_20px_rgba(124,58,237,0.14)]"
                      : "bg-white border-slate-200 hover:border-purple-300"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-display font-black text-lg text-[#0f0f17]">
                      Custom Amount
                    </span>
                    <span
                      className={`w-4 h-4 rounded-full border flex items-center justify-center mt-1 shrink-0 ${
                        isCustomMode
                          ? "border-purple-600 bg-purple-600 text-white"
                          : "border-slate-300"
                      }`}
                    >
                      {isCustomMode && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                    </span>
                  </div>
                  <p className="mt-1 text-xs font-semibold text-slate-700">
                    Enter any agreed USD amount
                  </p>
                  <span className="mt-1 inline-block text-[10px] font-mono uppercase tracking-wider text-purple-700 bg-purple-100/80 px-2 py-0.5 rounded-md">
                    Dynamic USD Invoice
                  </span>
                </button>
              </div>

              {isCustomMode && (
                <div className="mt-3 p-4 rounded-2xl bg-[#faf8ff] border border-purple-200">
                  <label className="block text-xs font-mono font-bold uppercase tracking-wider text-purple-800 mb-1.5">
                    Enter Amount to Pay (USD) *
                  </label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 font-display font-bold text-slate-500">
                      $
                    </span>
                    <input
                      type="number"
                      min="1"
                      step="0.01"
                      required={isCustomMode}
                      value={customAmount}
                      onChange={(e) => setCustomAmount(e.target.value)}
                      placeholder="e.g. 500.00"
                      className="w-full pl-8 pr-16 py-3 rounded-xl bg-white border border-purple-200 text-[#0f0f17] font-mono font-bold text-sm focus:outline-none focus:border-purple-600"
                    />
                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-mono text-slate-400">
                      USD
                    </span>
                  </div>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-mono font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                  WhatsApp Number (Recommended)
                </label>
                <input
                  type="tel"
                  value={clientPhone}
                  onChange={(e) => setClientPhone(e.target.value)}
                  placeholder="+1 / +44 / +92 ..."
                  className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-[#0f0f17] text-sm focus:outline-none focus:border-purple-600 focus:bg-white transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-mono font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                  Reference / Company Name (Optional)
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="LLC name or Amazon store note"
                  className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-[#0f0f17] text-sm focus:outline-none focus:border-purple-600 focus:bg-white transition-colors"
                />
                {/* Custom Amount Option */}
                <button
                  type="button"
                  onClick={() => setSelectedPlanId("custom")}
                  className={`text-left p-4 rounded-2xl border transition-all relative ${
                    isCustomMode
                      ? "bg-purple-50/90 border-purple-600 shadow-[0_6px_20px_rgba(124,58,237,0.14)]"
                      : "bg-white border-slate-200 hover:border-purple-300"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-display font-black text-lg text-[#0f0f17]">
                      Custom Amount
                    </span>
                    <span
                      className={`w-4 h-4 rounded-full border flex items-center justify-center mt-1 shrink-0 ${
                        isCustomMode
                          ? "border-purple-600 bg-purple-600 text-white"
                          : "border-slate-300"
                      }`}
                    >
                      {isCustomMode && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                    </span>
                  </div>
                  <p className="mt-1 text-xs font-semibold text-slate-700">
                    Enter any agreed USD amount
                  </p>
                  <span className="mt-1 inline-block text-[10px] font-mono uppercase tracking-wider text-purple-700 bg-purple-100/80 px-2 py-0.5 rounded-md">
                    Dynamic USD Invoice
                  </span>
                </button>
              </div>

              {isCustomMode && (
                <div className="mt-3 p-4 rounded-2xl bg-[#faf8ff] border border-purple-200">
                  <label className="block text-xs font-mono font-bold uppercase tracking-wider text-purple-800 mb-1.5">
                    Enter Amount to Pay (USD) *
                  </label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 font-display font-bold text-slate-500">
                      $
                    </span>
                    <input
                      type="number"
                      min="1"
                      step="0.01"
                      required={isCustomMode}
                      value={customAmount}
                      onChange={(e) => setCustomAmount(e.target.value)}
                      placeholder="e.g. 500.00"
                      className="w-full pl-8 pr-16 py-3 rounded-xl bg-white border border-purple-200 text-[#0f0f17] font-mono font-bold text-sm focus:outline-none focus:border-purple-600"
                    />
                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-mono text-slate-400">
                      USD
                    </span>
                  </div>
                </div>
              )}
            </div>

            {errorMessage && (
              <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs sm:text-sm flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-semibold">Unable to start checkout</p>
                  <p className="text-red-600/90">{errorMessage}</p>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={isGenerating}
              className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-purple-600 via-indigo-600 to-purple-700 hover:from-purple-500 hover:to-indigo-600 disabled:opacity-60 text-white font-display font-bold text-sm sm:text-base flex items-center justify-center gap-2.5 shadow-[0_12px_30px_rgba(124,58,237,0.35)] transition-all cursor-pointer"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Initializing Secure Whop Session...</span>
                </>
              ) : (
                <>
                  <CreditCard className="w-5 h-5" />
                  <span>
                    Proceed to Secure Checkout{" "}
                    {activePlan ? `(${activePlan.formattedPrice})` : ""}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        ) : (
          <div className="rounded-3xl bg-white border border-purple-200 shadow-[0_20px_60px_rgba(124,58,237,0.12)] overflow-hidden">
            {/* Top Bar above Embedded Checkout */}
            <div className="px-6 py-4 bg-[#faf8ff] border-b border-purple-100 flex flex-wrap items-center justify-between gap-3">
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

                <a
                  href={activeSession.purchaseUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[11px] font-mono font-semibold text-slate-500 hover:text-purple-700 inline-flex items-center gap-1"
                >
                  <span>Open Hosted Page</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
                {/* Custom Amount Option */}
                <button
                  type="button"
                  onClick={() => setSelectedPlanId("custom")}
                  className={`text-left p-4 rounded-2xl border transition-all relative ${
                    isCustomMode
                      ? "bg-purple-50/90 border-purple-600 shadow-[0_6px_20px_rgba(124,58,237,0.14)]"
                      : "bg-white border-slate-200 hover:border-purple-300"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-display font-black text-lg text-[#0f0f17]">
                      Custom Amount
                    </span>
                    <span
                      className={`w-4 h-4 rounded-full border flex items-center justify-center mt-1 shrink-0 ${
                        isCustomMode
                          ? "border-purple-600 bg-purple-600 text-white"
                          : "border-slate-300"
                      }`}
                    >
                      {isCustomMode && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                    </span>
                  </div>
                  <p className="mt-1 text-xs font-semibold text-slate-700">
                    Enter any agreed USD amount
                  </p>
                  <span className="mt-1 inline-block text-[10px] font-mono uppercase tracking-wider text-purple-700 bg-purple-100/80 px-2 py-0.5 rounded-md">
                    Dynamic USD Invoice
                  </span>
                </button>
              </div>

              {isCustomMode && (
                <div className="mt-3 p-4 rounded-2xl bg-[#faf8ff] border border-purple-200">
                  <label className="block text-xs font-mono font-bold uppercase tracking-wider text-purple-800 mb-1.5">
                    Enter Amount to Pay (USD) *
                  </label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 font-display font-bold text-slate-500">
                      $
                    </span>
                    <input
                      type="number"
                      min="1"
                      step="0.01"
                      required={isCustomMode}
                      value={customAmount}
                      onChange={(e) => setCustomAmount(e.target.value)}
                      placeholder="e.g. 500.00"
                      className="w-full pl-8 pr-16 py-3 rounded-xl bg-white border border-purple-200 text-[#0f0f17] font-mono font-bold text-sm focus:outline-none focus:border-purple-600"
                    />
                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-mono text-slate-400">
                      USD
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Verified Whop Checkout Launch Card */}
            <div className="p-8 sm:p-12 text-center space-y-6 bg-white">
              <div className="w-16 h-16 rounded-2xl bg-purple-50 border border-purple-200 text-purple-600 flex items-center justify-center mx-auto">
                <ShieldCheck className="w-8 h-8" />
              </div>

              <div className="space-y-2 max-w-md mx-auto">
                <span className="inline-block text-[11px] font-mono font-bold uppercase tracking-widest text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
                  Checkout Session Ready
                </span>
                <h3 className="font-display font-black text-2xl text-[#0f0f17]">
                  Complete Your Payment on Whop
                </h3>
                <p className="text-slate-600 text-sm font-light leading-relaxed">
                  Your encrypted checkout session for{" "}
                  <strong className="text-[#0f0f17] font-semibold">
                    {selectedService}
                  </strong>{" "}
                  is ready. Click below if the Whop checkout window didn&apos;t open automatically.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                <a
                  href={activeSession.purchaseUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-gradient-to-r from-purple-600 via-indigo-600 to-purple-700 hover:from-purple-500 hover:to-indigo-600 text-white font-display font-bold text-sm flex items-center justify-center gap-2 shadow-[0_12px_30px_rgba(124,58,237,0.35)] transition-all"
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
              <span>Selected Package</span>
              <span className="font-semibold text-purple-200 text-right max-w-[200px] truncate">
                {isCustomMode
                  ? "Custom Agreed Amount"
                  : activePlan?.title || "Standard Package"}
              </span>
            </div>
            <div className="flex items-center justify-between text-zinc-300">
              <span>Statement Descriptor</span>
              <span className="font-mono text-xs bg-white/10 px-2.5 py-1 rounded-md text-purple-200">
                WHOP*XONEHUB
              </span>
            </div>

            <div className="pt-4 mt-4 border-t border-white/10 flex items-baseline justify-between">
              <span className="text-xs font-mono uppercase tracking-wider text-purple-300">
                Total Due Today
              </span>
              <span className="font-display font-black text-3xl text-white">
                {isCustomMode
                  ? customAmount
                    ? `$${Number(customAmount).toFixed(2)}`
                    : "$0.00"
                  : activePlan?.formattedPrice || "—"}
              </span>
            </div>
          </div>

          <div className="mt-7 pt-6 border-t border-white/10 space-y-3 text-xs text-zinc-300">
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>
                Accepts Visa, Mastercard, Amex, Apple Pay, Google Pay &amp; regional cards worldwide.
              </span>
            </div>
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>
                3D-Secure authentication &amp; PCI-DSS Level 1 compliant processing via Whop.
              </span>
            </div>
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>
                Instant automated webhook confirmation (`xonehub.com/webhooks/whop`) &amp; dedicated account manager onboarding.
              </span>
            </div>
          </div>
        </div>

        {/* Need Custom Payment Link / Support Card */}
        <div className="rounded-3xl bg-[#faf8ff] border border-purple-100 p-6 space-y-3">
          <div className="flex items-center gap-2 text-purple-800 font-display font-bold text-sm">
            <ShieldCheck className="w-4 h-4 text-purple-600" />
            <span>Need a Custom Split or Milestone Link?</span>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed font-light">
            If our strategy lead quoted you a custom milestone package on call or WhatsApp, message our billing desk and we&apos;ll activate your exact tier immediately.
          </p>
          <a
            href={`https://wa.me/923322568950?text=${encodeURIComponent(
              `Hi Xonehub Billing Team, I want to complete my online payment for ${selectedService}.`
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-xs font-display font-bold text-emerald-700 hover:text-emerald-800 pt-1"
          >
            <MessageCircle className="w-4 h-4 text-emerald-600" />
            <span>Chat with Billing Support on WhatsApp →</span>
          </a>
        </div>
      </div>
    </div>
  );
}
