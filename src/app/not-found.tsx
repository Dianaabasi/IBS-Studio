import { BookOpenIcon, HomeIcon } from "@/components/ui/icons";
import { Button } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#161B26] flex items-center justify-center p-4 font-sans">
      <div className="max-w-md w-full text-center space-y-6 p-8 rounded-3xl surface-elevated bg-white border border-black/10">
        <div className="w-16 h-16 rounded-2xl bg-[#FAF5E4] border border-[#C5A059]/40 text-[#855E1B] flex items-center justify-center mx-auto">
          <BookOpenIcon className="w-8 h-8" />
        </div>

        <div className="space-y-2">
          <h1 className="text-4xl font-serif font-bold text-[#0F2042] tabular-nums">404</h1>
          <h2 className="text-xl font-bold text-[#0F2042]">Page Not Found</h2>
          <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
            The chapter, book, or page you are looking for does not exist or has been relocated.
          </p>
        </div>

        <div className="pt-2">
          <Button href="/dashboard" variant="primary" size="md">
            <HomeIcon className="w-4 h-4 text-[#F3E5AB]" />
            <span>Return to Dashboard</span>
          </Button>
        </div>
      </div>
    </div>
  );
}
