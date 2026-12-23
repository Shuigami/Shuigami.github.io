import { act, fireEvent, render, screen } from "@testing-library/react";
import CopyEmail from "./CopyEmail";

describe("CopyEmail", () => {
  const withClipboard = async (value, run) => {
    const descriptor = Object.getOwnPropertyDescriptor(navigator, "clipboard");
    Object.defineProperty(navigator, "clipboard", { configurable: true, value });
    try { await run(); } finally {
      if (descriptor) Object.defineProperty(navigator, "clipboard", descriptor);
      else delete navigator.clipboard;
    }
  };

  test("copies the public email address and announces success", () => withClipboard({ writeText: jest.fn().mockResolvedValue(undefined) }, async () => {
    render(<CopyEmail email="ewan.schwaller@epita.fr" />);
    fireEvent.click(screen.getByRole("button", { name: "Copy email" }));
    expect(await screen.findByRole("button", { name: "Email copied" })).toHaveTextContent("Email copied ✓");
    expect(navigator.clipboard.writeText).toHaveBeenCalledWith("ewan.schwaller@epita.fr");
    expect(screen.getByRole("status")).toHaveTextContent("Email address copied.");
  }));

  test("returns to its idle label after 2.5 seconds", () => withClipboard({ writeText: jest.fn().mockResolvedValue(undefined) }, async () => {
    jest.useFakeTimers();
    try {
      render(<CopyEmail email="ewan.schwaller@epita.fr" />);
      fireEvent.click(screen.getByRole("button", { name: "Copy email" }));
      await screen.findByRole("button", { name: "Email copied" });
      act(() => { jest.advanceTimersByTime(2400); });
      expect(screen.getByRole("button", { name: "Email copied" })).toBeInTheDocument();
      act(() => { jest.advanceTimersByTime(200); });
      expect(await screen.findByRole("button", { name: "Copy email" })).toBeInTheDocument();
    } finally {
      jest.useRealTimers();
    }
  }));

  test("offers a manual copy fallback when clipboard access is denied", () => withClipboard({ writeText: jest.fn().mockRejectedValue(new Error("Denied")) }, async () => {
    render(<CopyEmail email="ewan.schwaller@epita.fr" />);
    fireEvent.click(screen.getByRole("button", { name: "Copy email" }));
    const input = await screen.findByRole("textbox", { name: "Email address to copy" });
    expect(input).toHaveValue("ewan.schwaller@epita.fr");
    expect(screen.getByRole("status")).toHaveTextContent("Copy unavailable");
    expect(screen.queryByRole("button", { name: "Email copied" })).not.toBeInTheDocument();
  }));
});
