"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { LogOut, ShieldCheck, User as UserIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { signOut, useSession } from "@/lib/auth-client";

export function UserMenu() {
  const router = useRouter();
  const { data: session, isPending } = useSession();

  if (isPending) return null;

  if (!session?.user) {
    return (
      <Link
        href="/login"
        className="font-mono text-[0.7rem] uppercase tracking-[0.18em] text-muted-foreground transition-colors hover:text-foreground"
      >
        Sign in
      </Link>
    );
  }

  const isAdmin = session.user.role === "admin";

  return (
    <div className="flex items-center gap-2">
      <Link
        href="/dashboard"
        className="hidden items-center gap-1.5 font-mono text-[0.7rem] uppercase tracking-[0.16em] text-muted-foreground transition-colors hover:text-foreground sm:inline-flex"
      >
        <UserIcon className="h-3.5 w-3.5" />
        {session.user.name?.split(" ")[0] ?? "Dashboard"}
      </Link>
      {isAdmin && (
        <Link
          href="/admin"
          className="inline-flex items-center gap-1 rounded-md border border-primary/40 bg-primary/10 px-2 py-1 font-mono text-[0.62rem] font-semibold uppercase tracking-[0.16em] text-primary"
        >
          <ShieldCheck className="h-3 w-3" />
          Admin
        </Link>
      )}
      <Button
        variant="outline"
        size="icon"
        aria-label="Sign out"
        onClick={async () => {
          await signOut();
          router.push("/login");
          router.refresh();
        }}
      >
        <LogOut className="h-4 w-4" />
      </Button>
    </div>
  );
}
