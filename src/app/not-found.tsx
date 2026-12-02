import Link from "next/link";
import { BookOpen, Home } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#161B26] flex items-center justify-center p-4 font-sans">
      <div className="max-w-md w-full text-center space-y-6 p-8 rounded-3xl surface-elevated bg-white border border-black/10">
        <div className="w-16 h-16 rounded-2xl bg-[#FAF5E4] border border-[#C5A059]/40 text-[#855E1B] flex items-center justify-center mx-auto">
          <BookOpen className="w-8 h-8" />
        </div>

        <div className="space-y-2">
          <h1 className="text-4xl font-serif font-bold text-[#0F2042] tabular-nums">404</h1>
          <h2 className="text-xl font-bold text-[#0F2042]">Page Not Found</h2>
          <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
            The chapter, book, or page you are looking for does not exist or has been relocated.
          </p>
        </div>

        <div className="pt-2">
          <Link
            href="/dashboard"
            className="min-h-[44px] inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#0F2042] hover:bg-[#1A2F5A] text-white font-semibold text-xs shadow-sm transition-[background-color,transform] duration-150 ease-out active:scale-[0.96]"
          >
            <Home className="w-4 h-4 text-[#F3E5AB]" />
            <span>Return to Dashboard</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
