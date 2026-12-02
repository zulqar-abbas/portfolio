import type { ReactNode } from "react";
import { Footer } from "./Footer";
import { Header } from "./Header";

/**
 * Site chrome wrapper: `Header`, the page `children`, then `Footer`. Server component. Single source of
 * the chrome so `app/layout.tsx` and `tests/components/home.test.tsx` render the same composition
 * (dropping it from the layout fails the test). Consumers: `app/layout.tsx`, the home test.
 */
export function SiteChrome({ children }: { children: ReactNode }) {
  return (
    <>
      <Header />
      {children}
      <Footer />
    </>
  );
}
