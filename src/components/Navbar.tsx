"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import MagneticButton from "./ui/MagneticButton";
import {
  ArrowUpRight,
  Menu,
  X,
  Layers,
  Mail,
  MessageCircle,
  ChevronDown,
  ShoppingCart,
  BarChart3,
  Package,
  Briefcase,
  FileCheck2,
  Building2,
  CreditCard,
  Landmark,
} from "lucide-react";

interface NavbarProps {
  onOpenQuote: () => void;
}

const BANK_ITEMS = [
  { label: "Stripe Account", href: "/services/stripe-account-setup", icon: CreditCard },
  { label: "Wise Account", href: "/services/wise-account-setup", icon: CreditCard },
  { label: "Payoneer Account", href: "/services/payoneer-account-setup", icon: CreditCard },
  { label: "Airwallex Account", href: "/services/airwallex-account-setup", icon: CreditCard },
  { label: "Chase Bank Setup", href: "/services/chase-bank-setup", icon: Landmark },
  { label: "Bank of America", href: "/services/bank-of-america-setup", icon: Landmark },
];

const LLC_ITEMS = [
  { label: "Wyoming LLC", href: "/services/wyoming-llc", icon: Building2 },
  { label: "Florida LLC", href: "/services/florida-llc", icon: Building2 },
  { label: "Texas LLC", href: "/services/texas-llc", icon: Building2 },
];

const PRIVATE_LABEL_ITEMS = [
  { label: "A+ Content & EBC", href: "/services/a-plus-content", icon: FileCheck2 },
  { label: "Amazon PPC Advertising", href: "/services/amazon-ppc-management", icon: BarChart3 },
  { label: "Product Hunting & Sourcing", href: "/services/amazon-product-hunting", icon: Briefcase },
];

export default function Navbar({ onOpenQuote }: NavbarProps) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [servicesDropdownOpen, setServicesDropdownOpen] = useState(false);
  const [openDesktopAccordion, setOpenDesktopAccordion] = useState<string | null>(null);
  const [openPrivateLabelDesktop, setOpenPrivateLabelDesktop] = useState(false);

  const [mobileServicesOpen, setMobileServicesOpen] = useState(true);
  const [openMobileGroup, setOpenMobileGroup] = useState<string | null>(null);
  const [openPrivateLabelMobile, setOpenPrivateLabelMobile] = useState(false);

  const dropdownTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileMenuOpen(false);
        setServicesDropdownOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = "unset";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [mobileMenuOpen]);

  const openDropdown = () => {
    if (dropdownTimeout.current) clearTimeout(dropdownTimeout.current);
    setServicesDropdownOpen(true);
  };

  const closeDropdown = () => {
    dropdownTimeout.current = setTimeout(() => {
      setServicesDropdownOpen(false);
    }, 150);
  };

  const closeAllDesktop = () => {
    setServicesDropdownOpen(false);
    setOpenDesktopAccordion(null);
    setOpenPrivateLabelDesktop(false);
  };

  const toggleDesktopGroup = (key: string) => {
    setOpenDesktopAccordion((prev) => {
      const next = prev === key ? null : key;
      if (next !== "account-management") setOpenPrivateLabelDesktop(false);
      return next;
    });
  };

  const toggleMobileGroup = (key: string) => {
    setOpenMobileGroup((prev) => {
      const next = prev === key ? null : key;
      if (next !== "account-management") setOpenPrivateLabelMobile(false);
      return next;
    });
  };

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
          isScrolled
            ? "py-2.5 sm:py-3 bg-white/95 backdrop-blur-xl border-b border-purple-100 shadow-[0_4px_30px_rgba(124,58,237,0.07)]"
            : "py-3.5 sm:py-5 bg-white/70 backdrop-blur-md"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-10 flex items-center justify-between gap-3">
          {/* ── Logo ── */}
          <Link
            href="/"
            className="group flex items-center select-none shrink-0 transition-transform duration-300 hover:scale-105"
            aria-label="XoneHub Home"
          >
            <Image
              src="/logo-horizontal.png"
              alt="XoneHub"
              width={180}
              height={44}
              className="h-8 sm:h-9 md:h-10 w-auto object-contain"
              priority
            />
          </Link>

          {/* ── Desktop Nav ── */}
          <nav className="hidden lg:flex items-center gap-1 px-3 py-1.5 rounded-full border border-purple-100 bg-white/80 backdrop-blur-md shadow-sm">
            <Link
              href="/"
              className="px-3.5 py-2 text-xs font-semibold uppercase tracking-wider text-slate-600 hover:text-purple-700 hover:bg-purple-50/60 rounded-full transition-all"
            >
              Home
            </Link>

            {/* ── Services 2-Column Nested Accordion Dropdown ── */}
            <div
              className="relative"
              onMouseEnter={openDropdown}
              onMouseLeave={closeDropdown}
            >
              <Link
                href="/services"
                className="px-3.5 py-2 text-xs font-semibold uppercase tracking-wider text-slate-600 hover:text-purple-700 hover:bg-purple-50/60 rounded-full transition-all flex items-center gap-1"
              >
                <span>Services</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${
                    servicesDropdownOpen ? "rotate-180 text-purple-600" : ""
                  }`}
                />
              </Link>

              {servicesDropdownOpen && (
                <div
                  className="absolute top-full left-1/2 -translate-x-1/2 mt-3 w-[600px] p-4 rounded-2xl bg-white/95 backdrop-blur-xl border border-purple-100 shadow-[0_24px_64px_rgba(124,58,237,0.16)] z-50"
                  onMouseEnter={openDropdown}
                  onMouseLeave={closeDropdown}
                >
                  <div className="grid grid-cols-2 gap-2.5 items-start">
                    {/* ── LEFT COLUMN (3 items) ── */}
                    <div className="space-y-1">
                      {/* 1. Amazon Account Creation */}
                      <Link
                        href="/services/amazon-account-creation"
                        onClick={closeAllDesktop}
                        className="flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-700 hover:text-purple-700 hover:bg-purple-50 transition-all group/row"
                      >
                        <span>Amazon Account Creation</span>
                        <ArrowUpRight className="w-3.5 h-3.5 text-purple-500 opacity-0 group-hover/row:opacity-100 transition-opacity" />
                      </Link>

                      {/* 2. Bank Account Creation (Accordion) */}
                      <div className="rounded-xl transition-colors">
                        <button
                          type="button"
                          onClick={() => toggleDesktopGroup("bank")}
                          className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                            openDesktopAccordion === "bank"
                              ? "bg-purple-50 text-purple-800"
                              : "text-slate-700 hover:text-purple-700 hover:bg-purple-50/70"
                          }`}
                        >
                          <span>Bank Account Creation</span>
                          <ChevronDown
                            className={`w-4 h-4 transition-transform duration-200 ${
                              openDesktopAccordion === "bank"
                                ? "rotate-180 text-purple-600"
                                : "text-slate-400"
                            }`}
                          />
                        </button>

                        {openDesktopAccordion === "bank" && (
                          <div className="mt-1.5 ml-1 p-2 rounded-xl bg-slate-50 border border-purple-100 space-y-0.5">
                            {BANK_ITEMS.map((item) => {
                              const Icon = item.icon;
                              return (
                                <Link
                                  key={item.href}
                                  href={item.href}
                                  onClick={closeAllDesktop}
                                  className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-slate-700 hover:text-purple-700 hover:bg-white transition-all"
                                >
                                  <Icon className="w-3.5 h-3.5 text-purple-500 shrink-0" />
                                  <span>{item.label}</span>
                                </Link>
                              );
                            })}
                            <Link
                              href="/services/bank-account-creation"
                              onClick={closeAllDesktop}
                              className="flex items-center justify-between px-3 py-2 mt-1 border-t border-slate-200 text-[11px] font-semibold text-purple-700 hover:text-purple-900"
                            >
                              <span>View Bank Account Creation Overview</span>
                              <ArrowUpRight className="w-3 h-3" />
                            </Link>
                          </div>
                        )}
                      </div>

                      {/* 3. LLC Formation (Accordion) */}
                      <div className="rounded-xl transition-colors">
                        <button
                          type="button"
                          onClick={() => toggleDesktopGroup("llc")}
                          className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                            openDesktopAccordion === "llc"
                              ? "bg-purple-50 text-purple-800"
                              : "text-slate-700 hover:text-purple-700 hover:bg-purple-50/70"
                          }`}
                        >
                          <span>LLC Formation</span>
                          <ChevronDown
                            className={`w-4 h-4 transition-transform duration-200 ${
                              openDesktopAccordion === "llc"
                                ? "rotate-180 text-purple-600"
                                : "text-slate-400"
                            }`}
                          />
                        </button>

                        {openDesktopAccordion === "llc" && (
                          <div className="mt-1.5 ml-1 p-2 rounded-xl bg-slate-50 border border-purple-100 space-y-0.5">
                            {LLC_ITEMS.map((item) => {
                              const Icon = item.icon;
                              return (
                                <Link
                                  key={item.href}
                                  href={item.href}
                                  onClick={closeAllDesktop}
                                  className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-slate-700 hover:text-purple-700 hover:bg-white transition-all"
                                >
                                  <Icon className="w-3.5 h-3.5 text-purple-500 shrink-0" />
                                  <span>{item.label}</span>
                                </Link>
                              );
                            })}
                            <Link
                              href="/services/llc-formation"
                              onClick={closeAllDesktop}
                              className="flex items-center justify-between px-3 py-2 mt-1 border-t border-slate-200 text-[11px] font-semibold text-purple-700 hover:text-purple-900"
                            >
                              <span>View LLC Formation Overview</span>
                              <ArrowUpRight className="w-3 h-3" />
                            </Link>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* ── RIGHT COLUMN (3 items) ── */}
                    <div className="space-y-1">
                      {/* 4. Account Management (Nested Accordion) */}
                      <div className="rounded-xl transition-colors">
                        <button
                          type="button"
                          onClick={() => toggleDesktopGroup("account-management")}
                          className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                            openDesktopAccordion === "account-management"
                              ? "bg-purple-50 text-purple-800"
                              : "text-slate-700 hover:text-purple-700 hover:bg-purple-50/70"
                          }`}
                        >
                          <span>Account Management</span>
                          <ChevronDown
                            className={`w-4 h-4 transition-transform duration-200 ${
                              openDesktopAccordion === "account-management"
                                ? "rotate-180 text-purple-600"
                                : "text-slate-400"
                            }`}
                          />
                        </button>

                        {openDesktopAccordion === "account-management" && (
                          <div className="mt-1.5 mr-1 p-2 rounded-xl bg-slate-50 border border-purple-100 space-y-1">
                            <Link
                              href="/services/amazon-wholesale-fba"
                              onClick={closeAllDesktop}
                              className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-slate-700 hover:text-purple-700 hover:bg-white transition-all"
                            >
                              <ShoppingCart className="w-3.5 h-3.5 text-purple-500 shrink-0" />
                              <span>Wholesale Account Management</span>
                            </Link>

                            {/* Nested: Private Label Management */}
                            <div>
                              <button
                                type="button"
                                onClick={() =>
                                  setOpenPrivateLabelDesktop((prev) => !prev)
                                }
                                className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold transition-all ${
                                  openPrivateLabelDesktop
                                    ? "bg-white text-purple-800 shadow-xs border border-purple-100"
                                    : "text-slate-700 hover:text-purple-700 hover:bg-white"
                                }`}
                              >
                                <span className="flex items-center gap-2">
                                  <Package className="w-3.5 h-3.5 text-purple-500 shrink-0" />
                                  <span>Private Label Management</span>
                                </span>
                                <ChevronDown
                                  className={`w-3.5 h-3.5 transition-transform duration-200 ${
                                    openPrivateLabelDesktop
                                      ? "rotate-180 text-purple-600"
                                      : "text-slate-400"
                                  }`}
                                />
                              </button>

                              {openPrivateLabelDesktop && (
                                <div className="mt-1 ml-2 p-2 rounded-lg bg-white border border-purple-100 space-y-0.5">
                                  {PRIVATE_LABEL_ITEMS.map((sub) => {
                                    const Icon = sub.icon;
                                    return (
                                      <Link
                                        key={sub.href}
                                        href={sub.href}
                                        onClick={closeAllDesktop}
                                        className="flex items-center gap-2 px-2.5 py-1.5 rounded-md text-xs font-medium text-slate-600 hover:text-purple-700 hover:bg-purple-50 transition-all"
                                      >
                                        <Icon className="w-3 h-3 text-purple-500 shrink-0" />
                                        <span>{sub.label}</span>
                                      </Link>
                                    );
                                  })}
                                  <Link
                                    href="/services/amazon-private-label"
                                    onClick={closeAllDesktop}
                                    className="flex items-center justify-between px-2.5 py-1.5 mt-1 border-t border-slate-100 text-[11px] font-semibold text-purple-700 hover:text-purple-900"
                                  >
                                    <span>Private Label Overview</span>
                                    <ArrowUpRight className="w-3 h-3" />
                                  </Link>
                                  <Link
                                    href="/services/fba-store-automation"
                                    onClick={closeAllDesktop}
                                    className="flex items-center justify-between px-2.5 py-1.5 text-[11px] font-medium text-slate-600 hover:text-purple-700"
                                  >
                                    <span>FBA Store Automation</span>
                                    <ArrowUpRight className="w-3 h-3" />
                                  </Link>
                                </div>
                              )}
                            </div>

                            <Link
                              href="/services/account-management"
                              onClick={closeAllDesktop}
                              className="flex items-center justify-between px-3 py-1.5 mt-1 border-t border-slate-200 text-[11px] font-semibold text-purple-700 hover:text-purple-900"
                            >
                              <span>View Account Management Overview</span>
                              <ArrowUpRight className="w-3 h-3" />
                            </Link>
                          </div>
                        )}
                      </div>

                      {/* 5. Brand Approval */}
                      <Link
                        href="/services/brand-approvals"
                        onClick={closeAllDesktop}
                        className="flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-700 hover:text-purple-700 hover:bg-purple-50 transition-all group/row"
                      >
                        <span>Brand Approval</span>
                        <ArrowUpRight className="w-3.5 h-3.5 text-purple-500 opacity-0 group-hover/row:opacity-100 transition-opacity" />
                      </Link>

                      {/* 6. Trademark & Brand Registry */}
                      <Link
                        href="/services/trademark-brand-registry"
                        onClick={closeAllDesktop}
                        className="flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-700 hover:text-purple-700 hover:bg-purple-50 transition-all group/row"
                      >
                        <span>Trademark &amp; Brand Registry</span>
                        <ArrowUpRight className="w-3.5 h-3.5 text-purple-500 opacity-0 group-hover/row:opacity-100 transition-opacity" />
                      </Link>
                    </div>
                  </div>

                  {/* Footer strip */}
                  <div className="mt-3 pt-3 border-t border-purple-100 flex items-center justify-between px-1">
                    <span className="text-xs text-slate-400 font-mono">
                      6 core services
                    </span>
                    <Link
                      href="/services"
                      onClick={closeAllDesktop}
                      className="text-xs font-semibold text-purple-700 hover:text-purple-900 flex items-center gap-1 transition-colors"
                    >
                      <span>Explore All Services</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              )}
            </div>

            <Link
              href="/about"
              className="px-3.5 py-2 text-xs font-semibold uppercase tracking-wider text-slate-600 hover:text-purple-700 hover:bg-purple-50/60 rounded-full transition-all"
            >
              About Us
            </Link>

            <Link
              href="/contact"
              className="px-3.5 py-2 text-xs font-semibold uppercase tracking-wider text-slate-600 hover:text-purple-700 hover:bg-purple-50/60 rounded-full transition-all"
            >
              Contact
            </Link>

            <Link
              href="/privacy-policy"
              className="px-3.5 py-2 text-xs font-semibold uppercase tracking-wider text-slate-600 hover:text-purple-700 hover:bg-purple-50/60 rounded-full transition-all"
            >
              Privacy
            </Link>
          </nav>

          {/* ── Right Side Actions ── */}
          <div className="flex items-center gap-2 sm:gap-3">
            <MagneticButton onClick={onOpenQuote} dataCursor="Talk">
              <button className="hidden sm:flex relative group overflow-hidden px-5 md:px-6 py-2 sm:py-2.5 rounded-full bg-gradient-to-r from-purple-600 via-indigo-600 to-purple-700 text-white font-medium text-xs md:text-sm tracking-wide shadow-[0_4px_20px_rgba(124,58,237,0.35)] hover:shadow-[0_6px_25px_rgba(124,58,237,0.5)] transition-all duration-300 items-center gap-2">
                <span className="relative z-10 flex items-center gap-1.5 font-display font-semibold">
                  <span>Contact Us</span>
                  <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </span>
              </button>
            </MagneticButton>

            <a
              href="https://wa.me/923322568950"
              target="_blank"
              rel="noreferrer"
              className="sm:hidden p-2 rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 transition-colors shadow-sm"
              aria-label="WhatsApp"
            >
              <MessageCircle className="w-4 h-4 text-emerald-600" />
            </a>

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-xl border border-purple-200 bg-white text-slate-700 hover:text-purple-700 active:scale-95 transition-all shadow-sm"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5 text-purple-700" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* ── Mobile Navigation Drawer ── */}
      <div
        className={`fixed inset-0 z-50 lg:hidden transition-all duration-300 ${
          mobileMenuOpen
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none"
        }`}
      >
        <div
          className="absolute inset-0 bg-black/50 backdrop-blur-sm"
          onClick={() => setMobileMenuOpen(false)}
        />

        <div
          className={`absolute top-0 right-0 bottom-0 w-[88%] max-w-sm bg-white border-l border-purple-100 flex flex-col shadow-2xl transition-transform duration-300 ease-out ${
            mobileMenuOpen ? "translate-x-0" : "translate-x-full"
          }`}
        >
          <div className="flex items-center justify-between p-4 sm:p-5 border-b border-purple-100">
            <Link
              href="/"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="XoneHub Home"
            >
              <Image
                src="/logo-horizontal.png"
                alt="XoneHub"
                width={150}
                height={36}
                className="h-8 w-auto object-contain"
              />
            </Link>
            <button
              onClick={() => setMobileMenuOpen(false)}
              className="p-2 rounded-xl text-slate-500 hover:bg-slate-100 hover:text-purple-700 transition-colors"
              aria-label="Close menu"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto py-4 px-4 space-y-1">
            <Link
              href="/"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center justify-between py-3 px-4 rounded-xl font-display font-bold text-base text-slate-800 hover:text-purple-700 hover:bg-purple-50 transition-all"
            >
              <span>Home</span>
            </Link>

            {/* Mirrored 6-Item Nested Services Accordion */}
            <div className="rounded-2xl border border-purple-100/80 bg-purple-50/40 p-2">
              <button
                onClick={() => setMobileServicesOpen(!mobileServicesOpen)}
                className="w-full flex items-center justify-between py-2.5 px-3 rounded-xl font-display font-bold text-base text-purple-900 transition-all"
              >
                <div className="flex items-center gap-2">
                  <Layers className="w-4 h-4 text-purple-600" />
                  <span>Services (6)</span>
                </div>
                <ChevronDown
                  className={`w-4 h-4 transition-transform duration-200 ${
                    mobileServicesOpen
                      ? "rotate-180 text-purple-600"
                      : "text-slate-400"
                  }`}
                />
              </button>

              {mobileServicesOpen && (
                <div className="mt-2 space-y-1 pt-2 border-t border-purple-100">
                  {/* 1. Amazon Account Creation */}
                  <Link
                    href="/services/amazon-account-creation"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-between py-2.5 px-3 rounded-xl text-sm font-medium text-slate-800 hover:text-purple-700 hover:bg-white transition-all"
                  >
                    <span>Amazon Account Creation</span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-purple-500" />
                  </Link>

                  {/* 2. Account Management (Nested Accordion) */}
                  <div className="rounded-xl">
                    <button
                      type="button"
                      onClick={() => toggleMobileGroup("account-management")}
                      className="w-full flex items-center justify-between py-2.5 px-3 rounded-xl text-sm font-medium text-slate-800 hover:text-purple-700 hover:bg-white transition-all"
                    >
                      <span>Account Management</span>
                      <ChevronDown
                        className={`w-4 h-4 transition-transform duration-200 ${
                          openMobileGroup === "account-management"
                            ? "rotate-180 text-purple-600"
                            : "text-slate-400"
                        }`}
                      />
                    </button>
                    {openMobileGroup === "account-management" && (
                      <div className="mt-1 ml-2 p-2 rounded-xl bg-white border border-purple-100 space-y-1">
                        <Link
                          href="/services/amazon-wholesale-fba"
                          onClick={() => setMobileMenuOpen(false)}
                          className="flex items-center gap-2 py-2 px-3 rounded-lg text-xs font-medium text-slate-700 hover:text-purple-700 hover:bg-purple-50"
                        >
                          <ShoppingCart className="w-3.5 h-3.5 text-purple-500 shrink-0" />
                          <span>Wholesale Account Management</span>
                        </Link>

                        <button
                          type="button"
                          onClick={() =>
                            setOpenPrivateLabelMobile((prev) => !prev)
                          }
                          className="w-full flex items-center justify-between py-2 px-3 rounded-lg text-xs font-semibold text-slate-700 hover:text-purple-700 hover:bg-purple-50"
                        >
                          <span className="flex items-center gap-2">
                            <Package className="w-3.5 h-3.5 text-purple-500 shrink-0" />
                            <span>Private Label Management</span>
                          </span>
                          <ChevronDown
                            className={`w-3.5 h-3.5 transition-transform duration-200 ${
                              openPrivateLabelMobile
                                ? "rotate-180 text-purple-600"
                                : "text-slate-400"
                            }`}
                          />
                        </button>

                        {openPrivateLabelMobile && (
                          <div className="ml-3 pl-2 border-l-2 border-purple-100 space-y-0.5">
                            {PRIVATE_LABEL_ITEMS.map((sub) => (
                              <Link
                                key={sub.href}
                                href={sub.href}
                                onClick={() => setMobileMenuOpen(false)}
                                className="block py-1.5 px-2.5 rounded-md text-xs text-slate-600 hover:text-purple-700 hover:bg-purple-50"
                              >
                                {sub.label}
                              </Link>
                            ))}
                            <Link
                              href="/services/amazon-private-label"
                              onClick={() => setMobileMenuOpen(false)}
                              className="block py-1.5 px-2.5 rounded-md text-xs font-semibold text-purple-700"
                            >
                              Private Label Overview →
                            </Link>
                            <Link
                              href="/services/fba-store-automation"
                              onClick={() => setMobileMenuOpen(false)}
                              className="block py-1.5 px-2.5 rounded-md text-xs text-slate-600 hover:text-purple-700"
                            >
                              FBA Store Automation →
                            </Link>
                          </div>
                        )}

                        <Link
                          href="/services/account-management"
                          onClick={() => setMobileMenuOpen(false)}
                          className="block py-1.5 px-3 border-t border-slate-100 text-[11px] font-semibold text-purple-700"
                        >
                          View Account Management Overview →
                        </Link>
                      </div>
                    )}
                  </div>

                  {/* 3. Bank Account Creation */}
                  <div className="rounded-xl">
                    <button
                      type="button"
                      onClick={() => toggleMobileGroup("bank")}
                      className="w-full flex items-center justify-between py-2.5 px-3 rounded-xl text-sm font-medium text-slate-800 hover:text-purple-700 hover:bg-white transition-all"
                    >
                      <span>Bank Account Creation</span>
                      <ChevronDown
                        className={`w-4 h-4 transition-transform duration-200 ${
                          openMobileGroup === "bank"
                            ? "rotate-180 text-purple-600"
                            : "text-slate-400"
                        }`}
                      />
                    </button>
                    {openMobileGroup === "bank" && (
                      <div className="mt-1 ml-2 p-2 rounded-xl bg-white border border-purple-100 space-y-0.5">
                        {BANK_ITEMS.map((item) => (
                          <Link
                            key={item.href}
                            href={item.href}
                            onClick={() => setMobileMenuOpen(false)}
                            className="block py-1.5 px-3 rounded-lg text-xs font-medium text-slate-700 hover:text-purple-700 hover:bg-purple-50"
                          >
                            {item.label}
                          </Link>
                        ))}
                        <Link
                          href="/services/bank-account-creation"
                          onClick={() => setMobileMenuOpen(false)}
                          className="block py-1.5 px-3 border-t border-slate-100 text-[11px] font-semibold text-purple-700"
                        >
                          View Bank Account Creation Overview →
                        </Link>
                      </div>
                    )}
                  </div>

                  {/* 4. LLC Formation */}
                  <div className="rounded-xl">
                    <button
                      type="button"
                      onClick={() => toggleMobileGroup("llc")}
                      className="w-full flex items-center justify-between py-2.5 px-3 rounded-xl text-sm font-medium text-slate-800 hover:text-purple-700 hover:bg-white transition-all"
                    >
                      <span>LLC Formation</span>
                      <ChevronDown
                        className={`w-4 h-4 transition-transform duration-200 ${
                          openMobileGroup === "llc"
                            ? "rotate-180 text-purple-600"
                            : "text-slate-400"
                        }`}
                      />
                    </button>
                    {openMobileGroup === "llc" && (
                      <div className="mt-1 ml-2 p-2 rounded-xl bg-white border border-purple-100 space-y-0.5">
                        {LLC_ITEMS.map((item) => (
                          <Link
                            key={item.href}
                            href={item.href}
                            onClick={() => setMobileMenuOpen(false)}
                            className="block py-1.5 px-3 rounded-lg text-xs font-medium text-slate-700 hover:text-purple-700 hover:bg-purple-50"
                          >
                            {item.label}
                          </Link>
                        ))}
                        <Link
                          href="/services/llc-formation"
                          onClick={() => setMobileMenuOpen(false)}
                          className="block py-1.5 px-3 border-t border-slate-100 text-[11px] font-semibold text-purple-700"
                        >
                          View LLC Formation Overview →
                        </Link>
                      </div>
                    )}
                  </div>

                  {/* 5. Brand Approval */}
                  <Link
                    href="/services/brand-approvals"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-between py-2.5 px-3 rounded-xl text-sm font-medium text-slate-800 hover:text-purple-700 hover:bg-white transition-all"
                  >
                    <span>Brand Approval</span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-purple-500" />
                  </Link>

                  {/* 6. Trademark & Brand Registry */}
                  <Link
                    href="/services/trademark-brand-registry"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-between py-2.5 px-3 rounded-xl text-sm font-medium text-slate-800 hover:text-purple-700 hover:bg-white transition-all"
                  >
                    <span>Trademark &amp; Brand Registry</span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-purple-500" />
                  </Link>

                  <div className="pt-2">
                    <Link
                      href="/services"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-purple-600 text-white font-mono text-xs font-bold hover:bg-purple-700 transition-colors shadow-sm"
                    >
                      <span>Explore All Services</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              )}
            </div>

            <Link
              href="/about"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center justify-between py-3 px-4 rounded-xl font-display font-bold text-base text-slate-800 hover:text-purple-700 hover:bg-purple-50 transition-all"
            >
              <span>About Us</span>
            </Link>

            <Link
              href="/contact"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center justify-between py-3 px-4 rounded-xl font-display font-bold text-base text-slate-800 hover:text-purple-700 hover:bg-purple-50 transition-all"
            >
              <span>Contact Us</span>
            </Link>

            <Link
              href="/privacy-policy"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center justify-between py-3 px-4 rounded-xl font-display font-bold text-base text-slate-800 hover:text-purple-700 hover:bg-purple-50 transition-all"
            >
              <span>Privacy Policy</span>
            </Link>
          </div>

          <div className="border-t border-purple-100 p-4 sm:p-5 space-y-3 bg-slate-50">
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenQuote();
              }}
              className="w-full py-3.5 rounded-full bg-gradient-to-r from-purple-600 via-indigo-600 to-purple-700 text-white font-display font-bold text-sm flex items-center justify-center gap-2 shadow-[0_4px_15px_rgba(124,58,237,0.35)] active:scale-98 transition-all"
            >
              <span>Contact Us Now</span>
              <ArrowUpRight className="w-4 h-4" />
            </button>

            <div className="flex items-center justify-between pt-1 text-xs text-slate-600">
              <a
                href="https://wa.me/923322568950"
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1.5 text-emerald-700 font-semibold hover:underline"
              >
                <MessageCircle className="w-4 h-4 text-emerald-600" />
                <span>WhatsApp</span>
              </a>

              <a
                href="mailto:info@xonehub.com"
                className="flex items-center gap-1.5 text-purple-700 font-semibold hover:underline"
              >
                <Mail className="w-4 h-4 text-purple-600" />
                <span>info@xonehub.com</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
