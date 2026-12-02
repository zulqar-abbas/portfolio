import { afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { Footer } from "@/components/home/Footer";
import { site } from "@/lib/site/data";

afterEach(() => {
  vi.unstubAllGlobals();
  Object.defineProperty(navigator, "clipboard", { value: undefined, configurable: true });
});

// Catches: no way to reach him in in-app browsers.
describe("Footer contact row without a clipboard API", () => {
  it("still shows the address as visible text and a working mailto link", () => {
    Object.defineProperty(navigator, "clipboard", { value: undefined, configurable: true });
    render(<Footer />);
    const link = screen.getByRole("link", { name: site.labels.cta.email });
    expect(link).toHaveAttribute("href", `mailto:${site.email}`);
    expect(screen.getByRole("link", { name: site.email })).toHaveAttribute("href", `mailto:${site.email}`);
    expect(screen.queryByRole("button", { name: site.labels.cta.copy })).not.toBeInTheDocument();
  });
});

// Catches: the copy button doing nothing, or copying without telling the visitor.
describe("Footer contact row with a working clipboard", () => {
  it("writes the address and announces the copied label in a polite live region", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
    render(<Footer />);
    const button = screen.getByRole("button", { name: site.labels.cta.copy });
    fireEvent.click(button);
    // The button shows the copied label (R2 prototype) and the polite live region announces it.
    await waitFor(() => expect(button).toHaveTextContent(site.labels.cta.copied));
    expect(writeText).toHaveBeenCalledWith(site.email);
    const live = document.querySelector("[aria-live]");
    expect(live).toHaveAttribute("aria-live", "polite");
    expect(live).toHaveTextContent(site.labels.cta.copied);
  });

  // Catches: a rejected clipboard write (permissions, in-app browser) leaving the visitor with no feedback.
  it("falls back to the select-the-address message when the write rejects", async () => {
    const writeText = vi.fn().mockRejectedValue(new Error("denied"));
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
    render(<Footer />);
    fireEvent.click(screen.getByRole("button", { name: site.labels.cta.copy }));
    await waitFor(() => expect(screen.getByText(site.labels.cta.selectAddress)).toBeInTheDocument());
    expect(screen.queryByText(site.labels.cta.copied)).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: site.email })).toBeVisible();
  });
});
