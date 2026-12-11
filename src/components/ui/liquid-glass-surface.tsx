"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { cn } from "@/lib/utils";

const LiquidGlassCard = dynamic(
  () => import("@/components/liquid-glass/glass-card").then((module) => module.GlassCard),
  { ssr: false }
);

export function LiquidGlassSurface({
  children,
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  const { theme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  if (mounted && (theme === "liquid-glass" || resolvedTheme === "liquid-glass")) {
    return (
      <LiquidGlassCard
        className={cn("relative rounded-2xl text-card-foreground", className)}
        {...props}
      >
        {children}
      </LiquidGlassCard>
    );
  }

  return (
    <div
      className={cn("rounded-2xl border border-border bg-card text-card-foreground shadow-sm", className)}
      {...props}
    >
      {children}
    </div>
  );
}
