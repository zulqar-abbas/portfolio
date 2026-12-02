import type { ReactNode } from "react";
import "./globals.css";

/**
 * Root layout. Placeholder shell; the real layout (fonts, theme tokens, header,
 * footer, metadata from lib/site) arrives in a later task.
 */
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
