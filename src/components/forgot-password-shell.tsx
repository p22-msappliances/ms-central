"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Alert, TextInput } from "@mantine/core";
import { IconArrowLeft, IconMail, IconRotateClockwise } from "@tabler/icons-react";
import { requestPasswordResetAction } from "@/app/actions";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { idleActionState } from "@/lib/action-state";

export function ForgotPasswordShell() {
  const [state, formAction, pending] = useActionState(
    requestPasswordResetAction,
    idleActionState,
  );

  return (
    <main className="min-h-screen px-4 py-6 sm:px-6">
      <div className="mx-auto grid min-h-[calc(100vh-3rem)] max-w-5xl items-center gap-6 lg:grid-cols-[1fr_0.9fr]">
        <section className="rounded-[calc(var(--radius)+0.5rem)] border border-[color:var(--border)] bg-[linear-gradient(145deg,rgba(20,45,28,0.96),rgba(14,90,99,0.92))] p-8 text-white shadow-[var(--shadow-lg)] sm:p-10">
          <div className="max-w-2xl space-y-5">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/8 px-4 py-2 text-sm">
              <IconRotateClockwise size={16} />
              Password recovery
            </div>
            <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
              Reset access without admin intervention.
            </h1>
            <p className="max-w-xl text-base text-white/74">
              Enter your MS Appliances work email and we will send a password reset link
              back through Supabase Auth.
            </p>
          </div>
        </section>

        <Card>
          <CardHeader>
            <CardTitle>Forgot Password</CardTitle>
            <CardDescription>
              Use the same internal email address you sign in with.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <form action={formAction} className="space-y-4">
              <TextInput
                leftSection={<IconMail size={16} />}
                label="Work email"
                name="email"
                placeholder="you@msappliances.com"
                required
                radius="md"
                size="md"
                type="email"
              />
              <Button className="w-full" disabled={pending} type="submit">
                {pending ? "Sending reset email..." : "Send reset email"}
              </Button>
            </form>

            {state.status !== "idle" && (
              <Alert color={state.status === "success" ? "green" : "red"} radius="md">
                {state.message}
              </Alert>
            )}

            <Link
              className="inline-flex items-center gap-2 text-sm text-[color:var(--muted-foreground)] transition hover:text-[color:var(--foreground)]"
              href="/"
            >
              <IconArrowLeft size={16} />
              Back to sign in
            </Link>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
