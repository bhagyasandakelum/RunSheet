"use client";

import React from "react";
import { cn } from "@/lib/utils/cn";

export interface PageLoaderProps {
  message?: string;
  subMessage?: string;
  fullScreen?: boolean;
  className?: string;
}

export const PageLoader: React.FC<PageLoaderProps> = ({
  message,
  fullScreen = false,
  className,
}) => {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-3 p-8 text-center select-none",
        fullScreen
          ? "fixed inset-0 z-50 bg-background/90"
          : "min-h-[40vh] w-full",
        className
      )}
      role="status"
      aria-live="polite"
    >
      <div className="w-7 h-7 rounded-full border-2 border-slate-200 dark:border-slate-800 border-t-[#44D944] animate-spin motion-reduce:animate-none" />
      {message && (
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
          {message}
        </p>
      )}
    </div>
  );
};
