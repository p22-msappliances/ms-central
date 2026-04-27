"use client";

import { MantineProvider } from "@mantine/core";
import { Notifications } from "@mantine/notifications";
import { theme } from "@/theme";

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <MantineProvider theme={theme}>
      <Notifications position="top-right" zIndex={2000} />
      <ThemedContent>{children}</ThemedContent>
    </MantineProvider>
  );
}

// Helper client component to wrap children
function ThemedContent({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
    </>
  );
}
