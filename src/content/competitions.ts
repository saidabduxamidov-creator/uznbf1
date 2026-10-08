/** Kinds of Federation events shown in the "Competitions" section. Events themselves are managed in the Admin panel. */
import type { CompetitionLevel } from "./types";

export const competitionLevels: Array<{ level: CompetitionLevel; index: string }> = [
  { level: "national", index: "01" },
  { level: "regional", index: "02" },
  { level: "international", index: "03" },
  { level: "federation", index: "04" },
];

/** Global = international events; everything else is held locally, in Uzbekistan. */
export const isGlobalCompetition = (level: CompetitionLevel) => level === "international";
