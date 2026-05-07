import Link from "next/link";
import Image from "next/image";
import { ThemeToggle } from "@/components/theme-toggle";
import { UserMenu } from "@/components/auth/user-menu";

interface SiteHeaderProps {
  label?: string;
  /** Extra controls placed before the user menu (e.g. timer on exam page). */
  beforeUser?: React.ReactNode;
  /** Hide user menu (used on auth pages). */
  hideUserMenu?: boolean;
  homeHref?: string;
}

export function SiteHeader({
  label,
  beforeUser,
  hideUserMenu,
  homeHref = "/",
}: SiteHeaderProps) {
  return (
    <header className="sticky top-0 z-50 border-b bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/70">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link
          href={homeHref}
          className="flex items-center gap-3 font-mono text-xs tracking-[0.18em] uppercase text-foreground"
        >
          <Image
            src="/thegatewaycorp_logo.png"
            alt="The Gateway Corp"
            width={120}
            height={32}
            priority
            className="h-7 w-auto select-none object-contain"
          />
          <span className="hidden h-5 w-px bg-border sm:inline-block" aria-hidden />
          <span className="hidden text-muted-foreground sm:inline">
            {label ?? "Foundations Practice"}
          </span>
        </Link>
        <div className="flex items-center gap-2 sm:gap-3">
          {beforeUser}
          {!hideUserMenu && <UserMenu />}
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
