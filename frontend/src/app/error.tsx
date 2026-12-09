"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Unhandled Runtime Exception:", error);
  }, [error]);

  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center p-6 text-center">
      <div className="max-w-md w-full p-8 rounded-xl bg-card border border-red-500/20 space-y-4">
        <div className="w-10 h-10 rounded-lg bg-red-500/10 text-red-500 flex items-center justify-center mx-auto">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        </div>
        <h2 className="text-lg font-semibold text-foreground">Something went wrong</h2>
        <p className="text-xs text-muted-foreground leading-relaxed">
          {error.message || "An unexpected error occurred while rendering this page."}
        </p>
        <div className="pt-2">
          <Button onClick={() => reset()} variant="primary" size="sm">
            Try Again
          </Button>
        </div>
      </div>
    </div>
  );
}
