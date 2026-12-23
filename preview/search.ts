import { matchHomes, type Filters } from "@/lib/search";
import type { Property } from "@/lib/types";
type Place = { id: string; slug: string };
let data: { homes: Property[]; areas: Place[]; regions: Place[] } = { homes: [], areas: [], regions: [] };
export const load = (d: typeof data) => { data = d; };
export const find = (f: Filters): Property[] => matchHomes(data.homes, f, data.regions, data.areas);
