import type { Language } from "../languages";
import type { Messages } from "../types";
import { ar } from "./ar";
import { en } from "./en";
import { sv } from "./sv";

/**
 * All locales are bundled: the text is small, so lazy-loading would add
 * complexity (loading states, flashes) without a measurable benefit.
 */
export const MESSAGES: Record<Language, Messages> = { en, sv, ar };
