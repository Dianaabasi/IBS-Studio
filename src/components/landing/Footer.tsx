"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowUp } from "lucide-react";

function TwitterIcon({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" className={className} width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" className={className} width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
    </svg>
  );
}

function YoutubeIcon({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" className={className} width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.5 12 3.5 12 3.5s-7.505 0-9.377.55a3.016 3.016 0 0 0-2.122 2.136C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.55 9.376.55 9.376.55s7.505 0 9.377-.55a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
    </svg>
  );
}

function FacebookIcon({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" className={className} width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
    </svg>
  );
}

export function Footer() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const socials = [
    {
      prefix: "Follow us on X at",
      linkText: "@ibsstudio",
      href: "https://x.com/ibsstudio",
      icon: TwitterIcon,
    },
    {
      prefix: "Follow us on Instagram at",
      linkText: "@ibsstudio",
      href: "https://instagram.com/ibsstudio",
      icon: InstagramIcon,
    },
    {
      prefix: "Subscribe on YouTube at",
      linkText: "@ibsstudio",
      href: "https://youtube.com/@ibsstudio",
      icon: YoutubeIcon,
    },
    {
      prefix: "Connect with us on Facebook at",
      linkText: "IBS Studio",
      href: "https://facebook.com/ibsstudio",
      icon: FacebookIcon,
    },
  ];

  return (
    <footer className="w-full bg-[#F3EFE6] border-t border-black/8 mt-8 sm:mt-12">
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        {/* Main Brand (Left) & Vertical Social Sentences (Right) */}
        <div className="flex flex-col md:flex-row items-center md:items-start justify-between gap-10 pb-10 border-b border-black/8">
          {/* Large Logo Display */}
          <Link
            href="/"
            className="flex flex-col sm:flex-row items-center gap-4 sm:gap-5 text-center sm:text-left group rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0F2042]"
          >
            <div className="relative w-16 h-16 sm:w-20 sm:h-20 shrink-0 rounded-2xl bg-white border border-black/8 shadow-sm p-2.5">
              <Image
                src="/images/logo.png"
                alt="IBS Studio Logo"
                fill
                className="object-contain p-2"
              />
            </div>

            <div className="space-y-1.5">
              <span className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0F2042] group-hover:text-[#855E1B] transition-colors duration-150 block leading-none">
                IBS <span className="text-[#855E1B]">STUDIO</span>
              </span>
              <p className="text-xs sm:text-sm text-[#475569] max-w-md leading-relaxed">
                Observe Scripture accurately, interpret authorial intent faithfully, and apply God&apos;s Truth transformatively.
              </p>
            </div>
          </Link>

          {/* Vertical Social Links directly on footer canvas */}
          <ul className="flex flex-col items-center md:items-start gap-3 text-xs sm:text-sm text-[#475569]">
            {socials.map((social) => {
              const Icon = social.icon;
              return (
                <li key={social.href} className="flex items-center gap-2.5">
                  <Icon className="w-4 h-4 text-[#855E1B] shrink-0" />
                  <span>
                    {social.prefix}{" "}
                    <a
                      href={social.href}
                      target="_blank"
                      rel="noreferrer"
                      className="font-normal text-[#0F2042] hover:text-[#855E1B] underline decoration-[#C5A059]/60 underline-offset-4 transition-colors duration-150"
                    >
                      {social.linkText}
                    </a>
                  </span>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Bottom Metadata Bar + Back to Top */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <div className="flex flex-col sm:flex-row items-center gap-3 sm:gap-4">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-semibold bg-[#FAF5E4] text-[#855E1B] border border-[#C5A059]/35">
              <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-[#9E7324]" />
              Orthodox • Christocentric • Inductive
            </span>

            <p className="text-xs text-[#64748B]">
              &copy; {new Date().getFullYear()} IBS Studio. Curated for Biblical Faithfulness &amp; Discipleship.
            </p>
          </div>

          <button
            type="button"
            onClick={scrollToTop}
            aria-label="Back to top"
            className="min-h-[44px] inline-flex items-center justify-center gap-2 ps-4 pe-3.5 py-2 rounded-xl bg-white hover:bg-[#FAF7F2] text-[#0F2042] border border-black/10 shadow-xs text-xs font-semibold transition-[background-color,box-shadow,transform] duration-150 ease-out active:scale-[0.96] cursor-pointer shrink-0 group"
          >
            <span>Back to Top</span>
            <ArrowUp
              aria-hidden="true"
              className="w-4 h-4 text-[#855E1B] group-hover:-translate-y-0.5 transition-transform duration-150 ease-out"
            />
          </button>
        </div>
      </div>
    </footer>
  );
}
