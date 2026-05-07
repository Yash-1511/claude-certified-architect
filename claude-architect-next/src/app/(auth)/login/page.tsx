import Link from "next/link";
import { LoginForm } from "@/components/auth/login-form";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface LoginPageProps {
  searchParams: Promise<{ redirect?: string }>;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const { redirect } = await searchParams;
  return (
    <Card>
      <CardHeader>
        <p className="font-mono text-[0.7rem] uppercase tracking-[0.22em] text-muted-foreground">
          ▍ Sign in
        </p>
        <CardTitle className="text-3xl font-semibold tracking-tight">
          Welcome back
        </CardTitle>
        <CardDescription>
          Sign in to continue your CCAF practice and view your progress.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <LoginForm redirectTo={redirect ?? "/dashboard"} />
      </CardContent>
      <CardFooter className="flex justify-between text-sm">
        <span className="text-muted-foreground">No account?</span>
        <Link
          href={
            redirect
              ? `/signup?redirect=${encodeURIComponent(redirect)}`
              : "/signup"
          }
          className="font-medium text-primary hover:underline"
        >
          Create one →
        </Link>
      </CardFooter>
    </Card>
  );
}
