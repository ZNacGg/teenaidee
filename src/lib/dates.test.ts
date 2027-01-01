import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  buildCalendarMonths,
  diffDays,
  enumerateDates,
  formatThaiRange,
  isValidDateKey,
} from "./dates";

describe("isValidDateKey", () => {
  it("accepts valid dates including leap day", () => {
    assert.equal(isValidDateKey("2027-01-01"), true);
    assert.equal(isValidDateKey("2027-12-31"), true);
    assert.equal(isValidDateKey("2024-02-29"), true);
    assert.equal(isValidDateKey("2000-02-29"), true);
  });

  it("rejects impossible calendar dates and non-leap Feb 29", () => {
    assert.equal(isValidDateKey("2025-02-29"), false);
    assert.equal(isValidDateKey("1900-02-29"), false);
    assert.equal(isValidDateKey("2027-02-30"), false);
    assert.equal(isValidDateKey("2027-04-31"), false);
    assert.equal(isValidDateKey("2027-06-31"), false);
    assert.equal(isValidDateKey("2027-13-01"), false);
    assert.equal(isValidDateKey("2027-00-10"), false);
  });

  it("rejects malformed date strings", () => {
    assert.equal(isValidDateKey(""), false);
    assert.equal(isValidDateKey("2027-1-2"), false);
    assert.equal(isValidDateKey("27-01-02"), false);
    assert.equal(isValidDateKey("2027/01/02"), false);
    assert.equal(isValidDateKey("2027-01-02T00:00:00Z"), false);
  });
});

describe("diffDays", () => {
  it("returns 0 for the same day and negative when end is before start", () => {
    assert.equal(diffDays("2027-05-10", "2027-05-10"), 0);
    assert.equal(diffDays("2027-05-10", "2027-05-05"), -5);
  });

  it("handles month, year, and leap-year boundaries", () => {
    assert.equal(diffDays("2024-02-28", "2024-03-01"), 2);
    assert.equal(diffDays("2025-02-28", "2025-03-01"), 1);
    assert.equal(diffDays("2026-12-31", "2027-01-01"), 1);
  });
});

describe("enumerateDates", () => {
  it("returns a single date when start equals end, and empty when end < start", () => {
    assert.deepEqual(enumerateDates("2027-01-15", "2027-01-15"), ["2027-01-15"]);
    assert.deepEqual(enumerateDates("2027-01-16", "2027-01-15"), []);
  });

  it("enumerates across leap-year February and year boundary", () => {
    assert.deepEqual(enumerateDates("2024-02-28", "2024-03-02"), [
      "2024-02-28",
      "2024-02-29",
      "2024-03-01",
      "2024-03-02",
    ]);
    assert.deepEqual(enumerateDates("2026-12-30", "2027-01-02"), [
      "2026-12-30",
      "2026-12-31",
      "2027-01-01",
      "2027-01-02",
    ]);
  });
});

describe("buildCalendarMonths", () => {
  it("builds leap-year and non-leap-year February with accurate leading blanks and day counts", () => {
    const leapFeb = buildCalendarMonths("2024-02-10", "2024-02-20");
    assert.equal(leapFeb.length, 1);
    assert.equal(leapFeb[0].key, "2024-02");
    assert.equal(leapFeb[0].label, "กุมภาพันธ์ 2567");
    assert.equal(leapFeb[0].leadingBlanks, 4); // 2024-02-01 is Thursday (4)
    assert.equal(leapFeb[0].days.length, 29);
    assert.equal(leapFeb[0].days[28], "2024-02-29");

    const normalFeb = buildCalendarMonths("2025-02-01", "2025-02-28");
    assert.equal(normalFeb[0].days.length, 28);
    assert.equal(normalFeb[0].leadingBlanks, 6); // 2025-02-01 is Saturday (6)
  });

  it("spans multiple months across a year boundary", () => {
    const months = buildCalendarMonths("2026-12-20", "2027-02-05");
    assert.deepEqual(
      months.map((m) => ({ key: m.key, label: m.label, count: m.days.length })),
      [
        { key: "2026-12", label: "ธันวาคม 2569", count: 31 },
        { key: "2027-01", label: "มกราคม 2570", count: 31 },
        { key: "2027-02", label: "กุมภาพันธ์ 2570", count: 28 },
      ],
    );
  });
});

describe("formatThaiRange", () => {
  it("formats single day, same month, same year, and cross-year ranges", () => {
    assert.equal(formatThaiRange("2027-01-10", "2027-01-10"), "10 ม.ค. 2570");
    assert.equal(formatThaiRange("2027-01-10", "2027-01-15"), "10–15 ม.ค. 2570");
    assert.equal(formatThaiRange("2027-01-28", "2027-02-03"), "28 ม.ค. – 3 ก.พ. 2570");
    assert.equal(formatThaiRange("2026-12-30", "2027-01-02"), "30 ธ.ค. 2569 – 2 ม.ค. 2570");
  });
});
