import Link from "next/link";
import { ChartBar, ShieldCheck, Users } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { requireAdmin } from "@/lib/auth-server";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireAdmin();
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader label="Admin Console" />

      <div className="border-b bg-card/40">
        <nav className="mx-auto flex max-w-6xl items-center gap-1 px-4 sm:px-6">
          <NavLink href="/admin" icon={<ChartBar className="h-3.5 w-3.5" />}>
            Overview
          </NavLink>
          <NavLink href="/admin/users" icon={<Users className="h-3.5 w-3.5" />}>
            Users
          </NavLink>
          <NavLink
            href="/admin/attempts"
            icon={<ShieldCheck className="h-3.5 w-3.5" />}
          >
            Attempts
          </NavLink>
        </nav>
      </div>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 sm:py-12">
        {children}
      </main>
    </div>
  );
}

function NavLink({
  href,
  icon,
  children,
}: {
  href: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className="inline-flex items-center gap-2 px-4 py-3 font-mono text-[0.7rem] uppercase tracking-[0.16em] text-muted-foreground transition-colors hover:text-primary"
    >
      {icon}
      {children}
    </Link>
  );
}
