import { AppProviders } from '@/components/providers/AppProviders';
import type { Metadata } from 'next';
import { mantineHtmlProps, ColorSchemeScript } from '@mantine/core'; 
import "@/app/globals.css"; 
import "@mantine/core/styles.css"; 

export const metadata = {
  title: 'MS Appliances Ops Hub',
  description: 'Smartsheet-inspired operations workspace',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" {...mantineHtmlProps} suppressHydrationWarning>
      <head>
        <meta name="viewport" content="minimum-scale=1, initial-scale=1, width=device-width" />
        <ColorSchemeScript defaultColorScheme="auto" />
      </head>
      <body>
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
