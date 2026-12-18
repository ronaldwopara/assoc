import type { ProgramContent } from "@/lib/site-content/types";

type Area = ProgramContent["area"];

/**
 * Each program's shareable address: asosc.ca/programs/<slug>. Tied to the tile's
 * place (not its title) so a link keeps working if staff rename the program.
 */
export const PROGRAM_SLUGS: Record<Area, string> = {
  story: "our-story-our-voice",
  youth: "youth-creative-lab",
  festival: "african-festival",
  bhm: "black-history-month",
  wellness: "settlement-and-wellbeing",
  celebration: "end-of-year-party",
};

export const programPath = (area: Area) => `/programs/${PROGRAM_SLUGS[area]}`;

const slugify = (s: string) =>
  s.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** The program a /programs/<slug> link means: its fixed slug, or its current title as a slug. */
export function programForSlug<T extends Pick<ProgramContent, "area" | "title">>(items: T[], slug: string): T | undefined {
  const s = slug.toLowerCase();
  return items.find((p) => PROGRAM_SLUGS[p.area] === s) ?? items.find((p) => slugify(p.title) === s);
}
