import { describe, expect, it, vi } from "vitest";
import { COUNTRY, project, unproject } from "@/lib/geo/italy";
import { parseFilters, toQuery } from "@/lib/search";
vi.mock("server-only", () => ({}));

describe("the map of Italy", () => {
  it("turns a place into a point and back", () => { const [lng, lat] = unproject(...project(11.25, 43.77)); expect(lng).toBeCloseTo(11.25, 2); expect(lat).toBeCloseTo(43.77, 2); });
  it("has all twenty regions, inside the picture, and every region has its towns", async () => {
    const { municipalities, regionShapes } = await import("@/lib/geo/italy-shapes"), s = regionShapes(); expect(Object.keys(s).sort()).toEqual(Array.from({ length: 20 }, (_, i) => String(i + 1).padStart(2, "0")));
    for (const { box: [x, y, w, h] } of Object.values(s)) { expect(x).toBeGreaterThanOrEqual(0); expect(y).toBeGreaterThanOrEqual(0); expect(x + w).toBeLessThanOrEqual(COUNTRY[2]); expect(y + h).toBeLessThanOrEqual(COUNTRY[3]); }
    const towns = await Promise.all(Object.keys(s).map(municipalities)); expect(towns.every((t) => t.length > 50)).toBe(true); expect(new Set(towns.flat().map((t) => t.code)).size).toBe(towns.flat().length);
  });
  it("joins towns into one area and finds its middle", async () => {
    const { areaShapes, middleOf, municipalities } = await import("@/lib/geo/italy-shapes"), codes = (await municipalities("09")).filter((t) => t.province === "Prato").map((t) => t.code); const { areas, rest } = await areaShapes("09", [{ id: "a", codes }]);
    expect(areas.a.d).toMatch(/^M/); expect(rest).toMatch(/^M/); const m = await middleOf(codes); expect(m!.lat).toBeCloseTo(43.95, 0); expect(await middleOf([])).toBeNull(); expect((await areaShapes("99", [])).rest).toBe("");
  });
});
it("Italian filters survive a round trip", () => { const q = toQuery(parseFilters({ type: "farmhouse", region: "tuscany", area: "chianti,lucca" }, "italy" as never)); expect(q).toContain("type=farmhouse"); expect(q).toContain("chianti"); });
