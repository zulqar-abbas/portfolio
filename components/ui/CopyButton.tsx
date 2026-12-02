"use client";

import { useEffect, useState, useSyncExternalStore } from "react";

/** Props for {@link CopyButton}. All words are passed in from `site.labels.cta` by `CopyEmail`. */
export interface CopyButtonProps {
  /** The text written to the clipboard (the email address). */
  address: string;
  labels: { copy: string; copied: string; selectAddress: string };
}

const noopSubscribe = () => () => {};
const clipboardAvailable = () => typeof navigator !== "undefined" && navigator.clipboard !== undefined;

/**
 * Client island for `CopyEmail` (R23): a small button that writes `address` with
 * `navigator.clipboard.writeText` and announces the result in an `aria-live="polite"` region
 * ("Copied", or the "select the address" hint if the write rejects). The button is rendered only when
 * the Clipboard API exists (server snapshot is `false`, so there is no button without JS or in
 * in-app browsers; the visible address and the mailto link are the fallback). Resets after 2.5 s.
 * One of the four allowed client components. Consumers: `components/ui/CopyEmail.tsx`.
 */
export function CopyButton({ address, labels }: CopyButtonProps) {
  const canCopy = useSyncExternalStore(noopSubscribe, clipboardAvailable, () => false);
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");

  useEffect(() => {
    if (status === "idle") return;
    const timer = setTimeout(() => setStatus("idle"), 2500);
    return () => clearTimeout(timer);
  }, [status]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(address);
      setStatus("copied");
    } catch {
      // Permission denied or unsupported context: the address stays visible, so just say how to copy it.
      setStatus("failed");
    }
  }

  return (
    <>
      {canCopy ? (
        <button type="button" className="ce-copy" onClick={copy}>
          {labels.copy}
        </button>
      ) : null}
      <span className="ce-status" aria-live="polite">
        {status === "copied" ? labels.copied : status === "failed" ? labels.selectAddress : ""}
      </span>
    </>
  );
}
