import { afterEach, describe, expect, it, vi } from "vitest";
import { detectWebGL, resolveMode } from "@/lib/cafe/mode";

describe("resolveMode", () => {
  it("closes the café without WebGL, even if the visitor asked to enter", () => {
    expect(resolveMode({ webgl: false, phone: false, entered: false })).toBe("closed");
    expect(resolveMode({ webgl: false, phone: true, entered: true })).toBe("closed");
  });
  it("shows the menu on phones until the visitor steps inside", () => {
    expect(resolveMode({ webgl: true, phone: true, entered: false })).toBe("menu");
    expect(resolveMode({ webgl: true, phone: true, entered: true })).toBe("cafe");
  });
  it("opens the café on desktop", () => {
    expect(resolveMode({ webgl: true, phone: false, entered: false })).toBe("cafe");
  });
});

describe("detectWebGL", () => {
  afterEach(() => vi.unstubAllGlobals());
  it("asks for the API without creating a canvas, which would block the page", () => {
    const createElement = vi.fn();
    vi.stubGlobal("document", { createElement });
    vi.stubGlobal("window", { WebGL2RenderingContext: class {} });
    expect(detectWebGL()).toBe(true);
    expect(createElement).not.toHaveBeenCalled();
  });
  it("reports no WebGL when the browser lacks the API", () => {
    vi.stubGlobal("window", {});
    expect(detectWebGL()).toBe(false);
  });
});
