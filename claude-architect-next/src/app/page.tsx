import Link from "next/link";
import Image from "next/image";
import { redirect } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { buttonVariants } from "@/components/ui/button";
import { getCurrentSession } from "@/lib/auth-server";

export default async function HomePage() {
  const session = await getCurrentSession();
  if (session?.user) redirect("/dashboard");

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader homeHref="/" />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-12 sm:px-6 sm:py-20">
        <section className="grid gap-6 border-b pb-16">
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-muted-foreground">
            ▍ Foundations · Vol. 01 · Mock Examinations
          </p>
          <h1 className="text-balance text-5xl font-medium leading-[0.95] tracking-tight sm:text-6xl md:text-7xl">
            Train. Take.{" "}
            <span className="text-primary">Pass with confidence.</span>
          </h1>
          <p className="max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            A practice environment for the{" "}
            <span className="text-foreground">
              Claude Certified Architect — Foundations
            </span>{" "}
            exam. Sixty scenario-driven items across five domains, scored on the
            official 100–1000 scale. Track every attempt. Watch yourself
            improve.
          </p>
          <div className="flex flex-wrap gap-x-6 gap-y-2 pt-2 font-mono text-[0.7rem] uppercase tracking-[0.18em] text-muted-foreground">
            <span>60 items</span>
            <span>·</span>
            <span>5 domains</span>
            <span>·</span>
            <span>90 minutes</span>
            <span>·</span>
            <span>scale 100–1000</span>
            <span>·</span>
            <span>pass @ 720</span>
          </div>
          <div className="flex flex-wrap gap-3 pt-6">
            <Link
              href="/signup"
              className={buttonVariants({ size: "lg" })}
            >
              Create account
              <ArrowRight className="ml-1 h-4 w-4" />
            </Link>
            <Link
              href="/login"
              className={buttonVariants({ size: "lg", variant: "outline" })}
            >
              Sign in
            </Link>
          </div>
        </section>

        <section className="grid gap-8 pt-16 sm:grid-cols-3">
          <Feature
            label="01"
            title="Real exam structure"
            body="Scenario-driven multiple choice across all five domains, on the same 100–1000 scale and 720 pass threshold as the live exam."
          />
          <Feature
            label="02"
            title="Unlimited attempts"
            body="Take any set as many times as you need. Each attempt gets a freshly shuffled question order so you can’t game it."
          />
          <Feature
            label="03"
            title="Track every cohort"
            body="Distribute to your team and watch their progress, scores and weak domains land in the admin console."
          />
        </section>
      </main>

      <footer className="border-t py-8">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 sm:px-6">
          <Link
            href="/"
            className="flex items-center gap-3"
            aria-label="The Gateway Corp"
          >
            <Image
              src="/thegatewaycorp_logo.png"
              alt="The Gateway Corp"
              width={140}
              height={36}
              className="h-8 w-auto select-none object-contain"
            />
          </Link>
          <p className="font-mono text-[0.65rem] uppercase tracking-[0.2em] text-muted-foreground">
            © {new Date().getFullYear()} CCAF Practice
          </p>
        </div>
      </footer>
    </div>
  );
}

function Feature({
  label,
  title,
  body,
}: {
  label: string;
  title: string;
  body: string;
}) {
  return (
    <div className="border-l border-primary/40 pl-5">
      <p className="font-mono text-[0.62rem] uppercase tracking-[0.22em] text-primary">
        ▍ {label}
      </p>
      <h3 className="mt-2 text-xl font-semibold tracking-tight">{title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        {body}
      </p>
    </div>
  );
}
