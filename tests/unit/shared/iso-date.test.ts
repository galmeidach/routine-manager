import { describe, expect, it } from "vitest";
import {
  formatIsoDateInTimeZone,
  isValidIsoDate,
} from "@/shared/date/iso-date";

describe("formatIsoDateInTimeZone", () => {
  it("usa o dia do fuso informado, e não o do UTC", () => {
    const instant = new Date("2026-12-04T01:00:00Z");

    expect(formatIsoDateInTimeZone(instant, "America/Sao_Paulo")).toBe(
      "2026-12-03",
    );
  });

  it("avança o dia em fusos a leste do UTC", () => {
    const instant = new Date("2026-12-03T20:00:00Z");

    expect(formatIsoDateInTimeZone(instant, "Asia/Tokyo")).toBe("2026-12-04");
  });

  it("mantém o dia quando o fuso é UTC", () => {
    const instant = new Date("2026-12-03T23:59:00Z");

    expect(formatIsoDateInTimeZone(instant, "UTC")).toBe("2026-12-03");
  });
});

describe("isValidIsoDate", () => {
  it("rejeita datas inexistentes", () => {
    expect(isValidIsoDate("2026-02-30")).toBe(false);
  });

  it("aceita 29 de fevereiro em ano bissexto", () => {
    expect(isValidIsoDate("2028-02-29")).toBe(true);
  });

  it("rejeita outros formatos", () => {
    expect(isValidIsoDate("03/12/2026")).toBe(false);
  });
});
