"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Alert, PasswordInput } from "@mantine/core";
import { IconArrowLeft, IconKey, IconLockPassword } from "@tabler/icons-react";
import { updatePasswordAction } from "@/app/actions";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { idleActionState } from "@/lib/action-state";

export function ResetPasswordShell({ hasSession }: { hasSession: boolean }) {
  const [state, formAction, pending] = useActionState(updatePasswordAction, idleActionState);

  return (
    <main className="min-h-screen px-4 py-6 sm:px-6">
      <div className="mx-auto grid min-h-[calc(100vh-3rem)] max-w-5xl items-center gap-6 lg:grid-cols-[1fr_0.9fr]">
        <section className="rounded-[calc(var(--radius)+0.5rem)] border border-[color:var(--border)] bg-[linear-gradient(145deg,rgba(20,45,28,0.96),rgba(14,90,99,0.92))] p-8 text-white shadow-[var(--shadow-lg)] sm:p-10">
          <div className="max-w-2xl space-y-5">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/8 px-4 py-2 text-sm">
              <IconLockPassword size={16} />
              Choose a new password
            </div>
            <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
              Finish the recovery flow and secure your account again.
            </h1>
            <p className="max-w-xl text-base text-white/74">
              Reset links are single-use. Once you set a new password, your old password
              stops working immediately.
            </p>
          </div>
        </section>

        <Card>
          <CardHeader>
            <CardTitle>Update Password</CardTitle>
            <CardDescription>
              Use at least 8 characters. Password manager generated values are fine.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {!hasSession && (
              <Alert color="yellow" radius="md">
                Recovery session not found. Request a new reset email if this link expired.
              </Alert>
            )}

            <form action={formAction} className="space-y-4">
              <PasswordInput
                leftSection={<IconKey size={16} />}
                label="New password"
                name="password"
                placeholder="Enter new password"
                required
                radius="md"
                size="md"
              />
              <PasswordInput
                leftSection={<IconKey size={16} />}
                label="Confirm password"
                name="confirmPassword"
                placeholder="Repeat new password"
                required
                radius="md"
                size="md"
              />
              <Button className="w-full" disabled={pending || !hasSession} type="submit">
                {pending ? "Updating password..." : "Update password"}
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
