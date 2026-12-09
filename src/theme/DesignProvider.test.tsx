import { act, renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it } from "vitest";
import { DesignProvider } from "./DesignProvider";
import { DESIGN_STORAGE_KEY } from "./design";
import { useDesign } from "./useDesign";

const wrapper = ({ children }: { children: ReactNode }) => (
  <DesignProvider>{children}</DesignProvider>
);

describe("DesignProvider", () => {
  it("shows the Old Sana'a design by default", () => {
    const { result } = renderHook(useDesign, { wrapper });

    expect(result.current.design).toBe("sanaa");
    expect(document.documentElement).toHaveAttribute("data-design", "sanaa");
  });

  it("restores a stored choice", () => {
    window.localStorage.setItem(DESIGN_STORAGE_KEY, "qamariya");
    const { result } = renderHook(useDesign, { wrapper });

    expect(result.current.design).toBe("qamariya");
  });

  it("ignores an unknown stored value", () => {
    window.localStorage.setItem(DESIGN_STORAGE_KEY, "purple");
    const { result } = renderHook(useDesign, { wrapper });

    expect(result.current.design).toBe("sanaa");
  });

  it("applies and persists a choice", () => {
    const { result } = renderHook(useDesign, { wrapper });

    act(() => result.current.setDesign("qamariya"));

    expect(document.documentElement).toHaveAttribute("data-design", "qamariya");
    expect(window.localStorage.getItem(DESIGN_STORAGE_KEY)).toBe("qamariya");
  });
});
