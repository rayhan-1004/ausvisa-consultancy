"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { Button, type ButtonVariant } from "@/components/ui/Button";

export function LogoutButton({
  variant = "secondary",
  className = "",
}: {
  variant?: ButtonVariant;
  className?: string;
}) {
  const router = useRouter();
  const [isLoading, setIsLoading] = React.useState(false);

  async function handleLogout() {
    setIsLoading(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/login");
      router.refresh();
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Button
      variant={variant}
      size="sm"
      onClick={handleLogout}
      disabled={isLoading}
      className={className}
    >
      <LogOut className="h-4 w-4" aria-hidden="true" />
      {isLoading ? "Signing out..." : "Sign Out"}
    </Button>
  );
}
