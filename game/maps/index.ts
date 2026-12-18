import { achievements, education, experience, projects } from "../../content/portfolio.ts";
import { bedroom } from "./bedroom.ts";
import { academy, center, hall, lab, office } from "./interiors.ts";
import { town } from "./town.ts";
import type { GameMap, MapId } from "./types.ts";

export const MAPS: Record<MapId, GameMap> = {
  bedroom,
  town,
  lab: lab(projects),
  office: office(experience),
  academy: academy(education),
  hall: hall(achievements),
  center: center(),
};
