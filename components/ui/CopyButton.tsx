"use client";

import { useEffect, useState, useSyncExternalStore } from "react";

/** Props for {@link CopyButton}. All words are passed in from `site.labels.cta`. */
export interface CopyButtonProps {
  /** The text written to the clipboard (the email address). */
  address: string;
  /**
   * `copy` is the button's accessible name, `copyShort` its visible text, `copied` the visible text and
   * announcement after a successful write, `selectAddress` the visible hint after a failed one.
   */
  labels: { copy: string; copyShort: string; copied: string; selectAddress: string };
  /** Class for the button (styled by the caller's CSS); none by default. */
  className?: string;
}

const noopSubscribe = () => () => {};
const clipboardAvailable = () => typeof navigator !== "undefined" && navigator.clipboard !== undefined;

/**
 * Client island (R23, R2 footer): a small button that writes `address` with
 * `navigator.clipboard.writeText`. On success its visible text becomes `copied` (as in the R2 prototype)
 * and the result is announced in an `aria-live="polite"` region; if the write rejects, the region shows
 * the "select the address" hint visibly. The success announcement is visually hidden (`sr-only`) because
 * the button already shows it. The button has a constant accessible name (`labels.copy`, which contains
 * the visible text). It is rendered only when the Clipboard API exists (server snapshot is `false`, so
 * there is no button without JS or in in-app browsers; the visible address and the mailto link are the
 * fallback). Resets after 2.5 s. The button is an R2c cursor snap target (`data-cursor="snap"`). Consumers: `components/home/Footer.tsx`.
 */
export function CopyButton({ address, labels, className = "" }: CopyButtonProps) {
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
        <button type="button" className={className} aria-label={labels.copy} onClick={copy} data-cursor="snap">
          {status === "copied" ? labels.copied : labels.copyShort}
        </button>
      ) : null}
      <span className={status === "failed" ? "ce-status" : "ce-status sr-only"} aria-live="polite">
        {status === "copied" ? labels.copied : status === "failed" ? labels.selectAddress : ""}
      </span>
    </>
  );
}
