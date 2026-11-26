/**
 * Skill groups in display order. Group titles and items are translated in
 * the locale files under `skills.groups[<id>]`.
 */
export const SKILL_GROUP_IDS = [
  "backend",
  "databases",
  "frontend",
  "testing",
  "tools",
  "agile",
] as const;

export type SkillGroupId = (typeof SKILL_GROUP_IDS)[number];
