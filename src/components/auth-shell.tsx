"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Alert, PasswordInput, TextInput } from "@mantine/core";
import { IconLock, IconMail, IconPassword, IconRotateClockwise } from "@tabler/icons-react";
import { signInAction } from "@/app/actions";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { idleActionState } from "@/lib/action-state";

export function AuthShell() {
  const [state, formAction, pending] = useActionState(signInAction, idleActionState);

  return (
    <main className="min-h-screen px-4 py-6 sm:px-6">
      <div className="mx-auto grid min-h-[calc(100vh-3rem)] max-w-6xl items-center gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <section className="rounded-[calc(var(--radius)+0.5rem)] border border-[color:var(--border)] bg-[linear-gradient(145deg,rgba(20,45,28,0.96),rgba(14,90,99,0.92))] p-8 text-white shadow-[var(--shadow-lg)] sm:p-10">
          <div className="max-w-2xl space-y-5">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/8 px-4 py-2 text-sm">
              <IconLock size={16} />
              MS Appliances secure access
            </div>
            <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
              Sign in to run sales, service, and returns for MS Appliances.
            </h1>
            <p className="max-w-xl text-base text-white/74">
              This workspace supports sales pipeline tracking, customer service, RA,
              RFC, and damage allowance operations for a single internal team.
            </p>
          </div>
        </section>

        <Card>
          <CardHeader>
            <CardTitle>Email And Password Login</CardTitle>
            <CardDescription>
              Sign in with your internal team credentials. MFA is disabled for this setup.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <form action={formAction} className="space-y-4">
              <TextInput
                leftSection={<IconMail size={16} />}
                label="Work email"
                name="email"
                placeholder="you@company.com"
                required
                radius="md"
                size="md"
                type="email"
              />
              <PasswordInput
                leftSection={<IconPassword size={16} />}
                label="Password"
                name="password"
                placeholder="Enter password"
                required
                radius="md"
                size="md"
              />
              <Button className="w-full" disabled={pending} type="submit">
                {pending ? "Signing in..." : "Sign in"}
              </Button>
            </form>

            <Link
              className="inline-flex items-center gap-2 text-sm text-[color:var(--muted-foreground)] transition hover:text-[color:var(--foreground)]"
              href="/forgot-password"
            >
              <IconRotateClockwise size={16} />
              Forgot password?
            </Link>

            {state.status !== "idle" && (
              <Alert color={state.status === "success" ? "green" : "red"} radius="md">
                {state.message}
              </Alert>
            )}
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
