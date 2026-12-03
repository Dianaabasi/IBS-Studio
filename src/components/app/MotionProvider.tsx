"use client";

import { MotionConfig } from "framer-motion";
import { IconoirProvider } from "iconoir-react";

export function MotionProvider({ children }: { children: React.ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <IconoirProvider
        iconProps={{
          strokeWidth: 1.5,
          width: "1em",
          height: "1em",
        }}
      >
        {children}
      </IconoirProvider>
    </MotionConfig>
  );
}
