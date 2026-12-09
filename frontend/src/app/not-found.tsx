import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center p-6 text-center">
      <div className="max-w-md w-full p-8 rounded-xl bg-card border border-border space-y-4">
        <p className="text-4xl font-bold text-[#44D944]">404</p>
        <h1 className="text-lg font-semibold text-foreground">Page Not Found</h1>
        <p className="text-xs text-muted-foreground leading-relaxed">
          The page you requested does not exist or may have been moved.
        </p>
        <div className="pt-2">
          <Link href="/dashboard">
            <Button variant="primary" size="sm">
              Return to Dashboard
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
