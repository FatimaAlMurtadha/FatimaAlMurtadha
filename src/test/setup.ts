import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, beforeEach } from "vitest";
import { installMatchMediaMock, resetSystemColorScheme } from "./systemColorScheme";

// Backend tests (server/) run in the Node environment, without a DOM.
const hasDom = typeof window !== "undefined";

if (hasDom) {
  installMatchMediaMock();
  // jsdom does not implement scrolling.
  Element.prototype.scrollIntoView = () => {};
  Element.prototype.scrollTo = () => {};
}

beforeEach(() => {
  if (!hasDom) return;
  window.localStorage.clear();
  resetSystemColorScheme();
  document.documentElement.removeAttribute("data-theme");
  document.documentElement.removeAttribute("data-design");
  document.documentElement.lang = "en";
  document.documentElement.dir = "ltr";
});

afterEach(() => {
  if (hasDom) cleanup();
});
