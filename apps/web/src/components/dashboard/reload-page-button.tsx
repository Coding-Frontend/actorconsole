"use client";

import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ReloadPageButton({
  label = "Try again",
  variant = "outline",
}: {
  label?: string;
  variant?: "default" | "outline" | "ghost" | "signal";
}) {
  return (
    <Button type="button" variant={variant} size="sm" onClick={() => window.location.reload()}>
      <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
      {label}
    </Button>
  );
}
