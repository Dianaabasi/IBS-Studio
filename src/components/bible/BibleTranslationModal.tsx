"use client";

import { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { SUPPORTED_TRANSLATIONS, TranslationId } from "@/lib/bible-data/translations";
import { CheckIcon, XIcon } from "@/components/ui/icons";
import { Button } from "@/components/ui/Button";
import { IconButton } from "@/components/ui/IconButton";

interface BibleTranslationModalProps {
  isOpen: boolean;
  currentTranslation: TranslationId;
  onSelect: (id: TranslationId) => void;
  onClose: () => void;
}

export function BibleTranslationModal({
  isOpen,
  currentTranslation,
  onSelect,
  onClose,
}: BibleTranslationModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="translation-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { duration: 0.25, ease: "easeOut" } }}
            exit={{ opacity: 0, transition: { duration: 0.15, ease: "easeOut" } }}
            onClick={onClose}
            className="fixed inset-0 bg-[#0F2042]/45 backdrop-blur-xs"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.98, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0, transition: { duration: 0.35, ease: "easeOut" } }}
            exit={{ opacity: 0, scale: 0.99, y: -12, transition: { duration: 0.15, ease: "easeOut" } }}
            className="relative z-10 w-full max-w-md max-h-[90vh] overflow-y-auto overscroll-contain rounded-3xl surface-elevated bg-white border border-black/10 p-6 text-[#161B26] space-y-4"
          >
            <div className="flex items-center justify-between pb-3 border-b border-black/8">
              <div>
                <h3 id="translation-modal-title" className="text-lg font-bold text-[#0F2042]">
                  Select Bible Translation
                </h3>
                <p className="text-xs text-[#475569]">
                  Choose from supported translations
                </p>
              </div>
              <IconButton
                variant="ghost"
                size="sm"
                aria-label="Close translation selector"
                onClick={onClose}
              >
                <XIcon className="w-5 h-5" />
              </IconButton>
            </div>

            <div className="space-y-2">
              {SUPPORTED_TRANSLATIONS.map((tr) => {
                const isSelected = currentTranslation === tr.id;
                return (
                  <button
                    key={tr.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => {
                      onSelect(tr.id);
                      onClose();
                    }}
                    className={`w-full p-3.5 rounded-2xl border text-left transition-[background-color,border-color,transform] duration-150 active:scale-[0.98] cursor-pointer flex items-center justify-between ${
                      isSelected
                        ? "bg-[#FAF5E4] border-[#C5A059] shadow-xs"
                        : "bg-[#FAF7F2] border-black/8 hover:bg-[#F3EFE6]"
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold font-mono text-sm text-[#0F2042]">
                          {tr.id}
                        </span>
                        <span className="text-xs text-[#161B26] font-semibold">
                          {tr.name}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#475569] mt-0.5">
                        {tr.shortDesc}
                      </p>
                    </div>

                    {isSelected && (
                      <div className="w-6 h-6 rounded-full bg-[#1C1E26] text-white flex items-center justify-center shrink-0">
                        <CheckIcon className="w-3.5 h-3.5" strokeWidth={2.5} />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            <Button
              variant="soft"
              size="md"
              fullWidth
              onClick={onClose}
            >
              Close
            </Button>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
