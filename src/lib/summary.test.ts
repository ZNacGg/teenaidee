import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { buildSummaryText, computeDayStats, getTopDates } from "./summary";
import type { AvailabilityEntry, GroupDetail, GroupMemberInfo } from "./types";

const makeMember = (id: string, displayName: string, role: "LEADER" | "MEMBER" = "MEMBER"): GroupMemberInfo => ({
  userId: id,
  username: id,
  displayName,
  avatarColor: "#6366f1",
  role,
  joinedAt: "2027-01-01T00:00:00.000Z",
});

const MEMBERS: GroupMemberInfo[] = [
  makeMember("u1", "เอ", "LEADER"),
  makeMember("u2", "บี"),
  makeMember("u3", "ซี"),
  makeMember("u4", "ดี"),
];

function makeGroup(overrides: Partial<GroupDetail> = {}): GroupDetail {
  return {
    id: "g1",
    name: "ทริปเชียงใหม่",
    description: null,
    joinCode: "TRIP27",
    leaderId: "u1",
    dateRangeStart: "2027-01-10",
    dateRangeEnd: "2027-01-14",
    confirmedDate: null,
    isLocked: false,
    createdAt: "2027-01-01T00:00:00.000Z",
    myRole: "LEADER",
    members: MEMBERS,
    availabilities: [],
    ...overrides,
  };
}

describe("computeDayStats", () => {
  it("groups members into available, maybe, unavailable, and pending with notes", () => {
    const availabilities: AvailabilityEntry[] = [
      { userId: "u1", date: "2027-01-10", status: "AVAILABLE", note: "ว่างทั้งวัน" },
      { userId: "u2", date: "2027-01-10", status: "MAYBE", note: "ขอดูงานก่อน" },
      { userId: "u3", date: "2027-01-10", status: "UNAVAILABLE", note: null },
      // out-of-range entry should be ignored
      { userId: "u1", date: "2027-01-20", status: "AVAILABLE", note: null },
    ];
    const stats = computeDayStats(makeGroup({ availabilities }));

    assert.equal(stats.size, 5);
    assert.equal(stats.has("2027-01-20"), false);

    const day10 = stats.get("2027-01-10")!;
    assert.deepEqual(
      day10.available.map((p) => [p.member.userId, p.note]),
      [["u1", "ว่างทั้งวัน"]],
    );
    assert.deepEqual(
      day10.maybe.map((p) => [p.member.userId, p.note]),
      [["u2", "ขอดูงานก่อน"]],
    );
    assert.deepEqual(
      day10.unavailable.map((p) => p.member.userId),
      ["u3"],
    );
    assert.deepEqual(
      day10.pending.map((p) => p.member.userId),
      ["u4"],
    );
  });
});

describe("getTopDates", () => {
  it("applies full tie-breaker order: available desc -> maybe desc -> unavailable asc -> earliest date", () => {
    const detail = makeGroup({
      dateRangeStart: "2027-01-10",
      dateRangeEnd: "2027-01-15",
      availabilities: [
        // 2027-01-10: 0 avail, 0 maybe, 2 unavail -> must be excluded
        { userId: "u1", date: "2027-01-10", status: "UNAVAILABLE", note: null },
        { userId: "u2", date: "2027-01-10", status: "UNAVAILABLE", note: null },

        // 2027-01-11: 2 avail, 0 maybe, 1 unavail
        { userId: "u1", date: "2027-01-11", status: "AVAILABLE", note: null },
        { userId: "u2", date: "2027-01-11", status: "AVAILABLE", note: null },
        { userId: "u3", date: "2027-01-11", status: "UNAVAILABLE", note: null },

        // 2027-01-12: 2 avail, 1 maybe, 1 unavail -> beats 11 (more maybe)
        { userId: "u1", date: "2027-01-12", status: "AVAILABLE", note: null },
        { userId: "u2", date: "2027-01-12", status: "AVAILABLE", note: null },
        { userId: "u3", date: "2027-01-12", status: "MAYBE", note: null },
        { userId: "u4", date: "2027-01-12", status: "UNAVAILABLE", note: null },

        // 2027-01-13: 2 avail, 1 maybe, 0 unavail -> beats 12 (fewer unavailable)
        { userId: "u1", date: "2027-01-13", status: "AVAILABLE", note: null },
        { userId: "u2", date: "2027-01-13", status: "AVAILABLE", note: null },
        { userId: "u3", date: "2027-01-13", status: "MAYBE", note: null },

        // 2027-01-14: 2 avail, 1 maybe, 0 unavail -> tied with 13, loses on later date
        { userId: "u1", date: "2027-01-14", status: "AVAILABLE", note: null },
        { userId: "u2", date: "2027-01-14", status: "AVAILABLE", note: null },
        { userId: "u3", date: "2027-01-14", status: "MAYBE", note: null },

        // 2027-01-15: 3 avail, 0 maybe, 1 unavail -> #1 overall (most available)
        { userId: "u1", date: "2027-01-15", status: "AVAILABLE", note: null },
        { userId: "u2", date: "2027-01-15", status: "AVAILABLE", note: null },
        { userId: "u3", date: "2027-01-15", status: "AVAILABLE", note: null },
        { userId: "u4", date: "2027-01-15", status: "UNAVAILABLE", note: null },
      ],
    });

    const stats = computeDayStats(detail);
    const allRanked = getTopDates(stats, 10).map((s) => s.date);
    assert.deepEqual(allRanked, [
      "2027-01-15", // 3 avail
      "2027-01-13", // 2 avail, 1 maybe, 0 unavail, earlier
      "2027-01-14", // 2 avail, 1 maybe, 0 unavail, later
      "2027-01-12", // 2 avail, 1 maybe, 1 unavail
      "2027-01-11", // 2 avail, 0 maybe
    ]);

    // Default limit is 3
    assert.deepEqual(
      getTopDates(stats).map((s) => s.date),
      ["2027-01-15", "2027-01-13", "2027-01-14"],
    );
  });
});

describe("buildSummaryText", () => {
  it("renders empty-response message when no confirmedDate and no votes", () => {
    const detail = makeGroup();
    const text = buildSummaryText(detail, computeDayStats(detail));
    assert.match(text, /สรุปนัด "ทริปเชียงใหม่"/);
    assert.match(text, /สมาชิก 4 คน · ลงวันแล้ว 0 คน/);
    assert.match(text, /ยังไม่มีใครลงวันว่างเลย/);
  });

  it("renders top dates, locked status, and share URL when unconfirmed", () => {
    const detail = makeGroup({
      isLocked: true,
      availabilities: [
        { userId: "u1", date: "2027-01-10", status: "AVAILABLE", note: null },
        { userId: "u2", date: "2027-01-10", status: "MAYBE", note: null },
      ],
    });
    const text = buildSummaryText(detail, computeDayStats(detail), "https://example.com/groups/g1");
    assert.match(text, /วันที่ว่างตรงกันมากที่สุด:/);
    assert.match(text, /ว่าง 1\/4 คน: เอ/);
    assert.match(text, /\(อาจจะว่าง: บี\)/);
    assert.match(text, /สถานะ: ปิดรับโหวตแล้ว/);
    assert.match(text, /ลงวันว่างได้ที่: https:\/\/example\.com\/groups\/g1/);
  });

  it("renders confirmed date breakdown and omits top-dates section when confirmedDate is set", () => {
    const detail = makeGroup({
      confirmedDate: "2027-01-12",
      isLocked: true,
      availabilities: [
        { userId: "u1", date: "2027-01-12", status: "AVAILABLE", note: null },
        { userId: "u2", date: "2027-01-12", status: "MAYBE", note: null },
        { userId: "u3", date: "2027-01-12", status: "UNAVAILABLE", note: null },
      ],
    });
    const text = buildSummaryText(detail, computeDayStats(detail));
    assert.match(text, /วันนัดที่ยืนยันแล้ว: วันอังคารที่ 12 มกราคม 2570/);
    assert.match(text, /- ว่าง 1\/4 คน: เอ/);
    assert.match(text, /- อาจจะว่าง: บี/);
    assert.match(text, /- ไม่ว่าง: ซี/);
    assert.match(text, /- ยังไม่ลงชื่อ: ดี/);
    assert.doesNotMatch(text, /วันที่ว่างตรงกันมากที่สุด:/);
  });
});
