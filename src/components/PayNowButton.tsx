"use client";

import React, { useState } from "react";
import { CreditCard, Loader2 } from "lucide-react";
import { getServicePrice } from "@/data/servicePricing";

interface PayNowButtonProps {
  serviceSlug: string;
  serviceTitle: string;
  className?: string;
  label?: string;
  iconSize?: string;
}

export default function PayNowButton({
  serviceSlug,
  serviceTitle,
  className = "",
  label = "Pay Now",
  iconSize = "w-3.5 h-3.5",
}: PayNowButtonProps) {
  const [loading, setLoading] = useState(false);

  const handleDirectCheckout = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (loading) return;

    setLoading(true);
    try {
      const pricing = getServicePrice(serviceSlug);
      // Try dynamic exact-amount checkout first (requires plan:create on API key)
      const res = await fetch("/api/whop/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customAmount: pricing.price,
          serviceTitle,
        }),
      });

      const data = await res.json();
      if (res.ok && data?.ok && data?.session?.purchaseUrl) {
        window.location.href = data.session.purchaseUrl;
        return;
      }

      // Fallback to existing plan session if dynamic plan:create isn't enabled yet
      const fallbackRes = await fetch("/api/whop/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          planId: pricing.whopPlanId,
          serviceTitle,
        }),
      });
      const fallbackData = await fallbackRes.json();
      if (fallbackRes.ok && fallbackData?.ok && fallbackData?.session?.purchaseUrl) {
        window.location.href = fallbackData.session.purchaseUrl;
        return;
      }

      window.location.href = `https://whop.com/checkout/${pricing.whopPlanId}`;
    } catch {
      const pricing = getServicePrice(serviceSlug);
      window.location.href = `https://whop.com/checkout/${pricing.whopPlanId}`;
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleDirectCheckout}
      disabled={loading}
      className={className}
    >
      {loading ? (
        <>
          <Loader2 className={`${iconSize} animate-spin`} />
          <span>Opening Checkout...</span>
        </>
      ) : (
        <>
          <CreditCard className={iconSize} />
          <span>{label}</span>
        </>
      )}
    </button>
  );
}
