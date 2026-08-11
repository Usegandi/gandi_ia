import { describe, it, expect } from "vitest";
import { isScraperConfigReady } from "../scraperConfig";

describe("isScraperConfigReady", () => {
  it("returns false when required fields are missing", () => {
    expect(isScraperConfigReady({ id: 1, role: "Dev", keywords: "react" })).toBe(false);
    expect(isScraperConfigReady({ id: 1, role: "", keywords: "react,ts", location: "Remoto" })).toBe(false);
  });

  it("returns true when role, location and 2+ keywords are set", () => {
    expect(
      isScraperConfigReady({
        id: 1,
        role: "Dev",
        keywords: "react,typescript",
        location: "Remoto",
        industries: "Tech",
        profile_id: 1,
      })
    ).toBe(true);
  });
});
