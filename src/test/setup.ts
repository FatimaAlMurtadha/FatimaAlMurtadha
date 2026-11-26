import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, beforeEach } from "vitest";
import { installMatchMediaMock, resetSystemColorScheme } from "./systemColorScheme";

installMatchMediaMock();

// jsdom does not implement scrolling.
Element.prototype.scrollIntoView = () => {};

beforeEach(() => {
  window.localStorage.clear();
  resetSystemColorScheme();
  document.documentElement.removeAttribute("data-theme");
  document.documentElement.lang = "en";
  document.documentElement.dir = "ltr";
});

afterEach(() => {
  cleanup();
});
