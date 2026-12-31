"use client";

import React from "react";
import Link from "next/link";
import { CreditCard } from "lucide-react";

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
  label = "Proceed to Checkout",
  iconSize = "w-3.5 h-3.5",
}: PayNowButtonProps) {
  void serviceTitle;

  return (
    <Link
      href={`/pay?service=${encodeURIComponent(serviceSlug)}`}
      className={className}
    >
      <CreditCard className={iconSize} />
      <span>{label}</span>
    </Link>
  );
}
