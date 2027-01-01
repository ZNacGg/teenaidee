import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { MAX_RANGE_DAYS } from "./constants";
import { addDays } from "./dates";
import {
  availabilitySchema,
  createGroupSchema,
  usernameSchema,
  validateDateRange,
} from "./validation";

describe("validateDateRange", () => {
  it("accepts single-day and exact MAX_RANGE_DAYS spans", () => {
    assert.equal(validateDateRange("2027-01-01", "2027-01-01"), null);
    assert.equal(validateDateRange("2027-01-01", addDays("2027-01-01", MAX_RANGE_DAYS - 1)), null);
  });

  it("rejects end before start and spans exceeding MAX_RANGE_DAYS", () => {
    assert.equal(validateDateRange("2027-01-10", "2027-01-09"), "วันสิ้นสุดต้องไม่อยู่ก่อนวันเริ่มต้น");
    const overMax = validateDateRange("2027-01-01", addDays("2027-01-01", MAX_RANGE_DAYS));
    assert.ok(overMax && overMax.includes(String(MAX_RANGE_DAYS)));
  });
});

describe("createGroupSchema", () => {
  const validInput = {
    name: "  ทริปทะเล  ",
    description: " ไปกันเถอะ ",
    dateRangeStart: "2027-03-01",
    dateRangeEnd: "2027-03-10",
    joinCode: "  SEA2027  ",
  };

  it("accepts valid group data and trims string fields", () => {
    const res = createGroupSchema.safeParse(validInput);
    assert.equal(res.success, true);
    if (res.success) {
      assert.equal(res.data.name, "ทริปทะเล");
      assert.equal(res.data.description, "ไปกันเถอะ");
      assert.equal(res.data.joinCode, "SEA2027");
    }
  });

  it("rejects end date before start date and attaches issue to dateRangeEnd", () => {
    const res = createGroupSchema.safeParse({
      ...validInput,
      dateRangeStart: "2027-03-10",
      dateRangeEnd: "2027-03-09",
    });
    assert.equal(res.success, false);
    if (!res.success) {
      assert.deepEqual(res.error.issues[0]?.path, ["dateRangeEnd"]);
    }
  });

  it("rejects ranges over MAX_RANGE_DAYS and invalid calendar dates", () => {
    const over = createGroupSchema.safeParse({
      ...validInput,
      dateRangeEnd: addDays(validInput.dateRangeStart, MAX_RANGE_DAYS),
    });
    assert.equal(over.success, false);

    const invalidDate = createGroupSchema.safeParse({
      ...validInput,
      dateRangeStart: "2025-02-29",
      dateRangeEnd: "2025-03-05",
    });
    assert.equal(invalidDate.success, false);
  });

  it("rejects short joinCode", () => {
    const res = createGroupSchema.safeParse({ ...validInput, joinCode: "abc" });
    assert.equal(res.success, false);
  });
});

describe("availabilitySchema", () => {
  it("accepts valid entries including null status (clear) and note", () => {
    const res = availabilitySchema.safeParse({
      entries: [
        { date: "2027-03-01", status: "AVAILABLE", note: "  ว่างหลังเที่ยง  " },
        { date: "2027-03-02", status: null, note: null },
      ],
    });
    assert.equal(res.success, true);
    if (res.success) {
      assert.equal(res.data.entries[0].note, "ว่างหลังเที่ยง");
    }
  });

  it("rejects empty entries, >200 entries, invalid status, or overlong note", () => {
    assert.equal(availabilitySchema.safeParse({ entries: [] }).success, false);

    const tooMany = Array.from({ length: 201 }, (_, i) => ({
      date: addDays("2027-01-01", i),
      status: "AVAILABLE" as const,
    }));
    assert.equal(availabilitySchema.safeParse({ entries: tooMany }).success, false);

    assert.equal(
      availabilitySchema.safeParse({
        entries: [{ date: "2027-03-01", status: "BUSY" }],
      }).success,
      false,
    );

    assert.equal(
      availabilitySchema.safeParse({
        entries: [{ date: "2027-03-01", status: "AVAILABLE", note: "x".repeat(101) }],
      }).success,
      false,
    );
  });
});

describe("usernameSchema", () => {
  it("trims and lowercases valid usernames", () => {
    const res = usernameSchema.safeParse("  Alice_01.Test  ");
    assert.equal(res.success, true);
    if (res.success) assert.equal(res.data, "alice_01.test");
  });

  it("rejects too-short, too-long, and disallowed characters", () => {
    assert.equal(usernameSchema.safeParse("ab").success, false);
    assert.equal(usernameSchema.safeParse("a".repeat(31)).success, false);
    assert.equal(usernameSchema.safeParse("alice-bob").success, false);
    assert.equal(usernameSchema.safeParse("alice bob").success, false);
    assert.equal(usernameSchema.safeParse("สมชาย").success, false);
  });
});
