import Link from "next/link";
import { SignupForm } from "@/components/auth/signup-form";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface SignupPageProps {
  searchParams: Promise<{ redirect?: string }>;
}

export default async function SignupPage({ searchParams }: SignupPageProps) {
  const { redirect } = await searchParams;
  return (
    <Card>
      <CardHeader>
        <p className="font-mono text-[0.7rem] uppercase tracking-[0.22em] text-muted-foreground">
          ▍ Create account
        </p>
        <CardTitle className="text-3xl font-semibold tracking-tight">
          Join the practice
        </CardTitle>
        <CardDescription>
          Track every attempt, every score, every domain — all in one place.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <SignupForm redirectTo={redirect ?? "/dashboard"} />
      </CardContent>
      <CardFooter className="flex justify-between text-sm">
        <span className="text-muted-foreground">Already have an account?</span>
        <Link
          href={
            redirect
              ? `/login?redirect=${encodeURIComponent(redirect)}`
              : "/login"
          }
          className="font-medium text-primary hover:underline"
        >
          Sign in →
        </Link>
      </CardFooter>
    </Card>
  );
}
