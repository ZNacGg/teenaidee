// Data access สำหรับกลุ่ม — ใช้ร่วมกันระหว่าง API routes และ Server Components
import { prisma } from "./prisma";
import { toDateKey } from "./dates";
import type { GroupDetail, GroupPreview, GroupSearchResult, GroupSummary } from "./types";

export async function getGroupDetail(groupId: string, userId: string): Promise<GroupDetail | null> {
  const group = await prisma.group.findUnique({
    where: { id: groupId },
    include: {
      members: {
        include: { user: { select: { id: true, username: true, displayName: true, avatarColor: true } } },
        orderBy: { joinedAt: "asc" },
      },
      availabilities: {
        orderBy: { targetDate: "asc" },
      },
    },
  });
  if (!group) return null;
  const me = group.members.find((m) => m.userId === userId);
  if (!me) return null;

  const memberIds = new Set(group.members.map((m) => m.userId));
  const startMs = group.dateRangeStart.getTime();
  const endMs = group.dateRangeEnd.getTime();
  const availabilities = group.availabilities.filter((a) => {
    const t = a.targetDate.getTime();
    return memberIds.has(a.userId) && t >= startMs && t <= endMs;
  });

  return {
    id: group.id,
    name: group.name,
    description: group.description,
    joinCode: group.joinCode,
    leaderId: group.leaderId,
    dateRangeStart: toDateKey(group.dateRangeStart),
    dateRangeEnd: toDateKey(group.dateRangeEnd),
    confirmedDate: group.confirmedDate ? toDateKey(group.confirmedDate) : null,
    isLocked: group.isLocked,
    createdAt: group.createdAt.toISOString(),
    myRole: me.role,
    members: group.members
      .map((m) => ({
        userId: m.userId,
        username: m.user.username,
        displayName: m.user.displayName,
        avatarColor: m.user.avatarColor,
        role: m.role,
        joinedAt: m.joinedAt.toISOString(),
      }))
      .sort((a, b) => (a.role === b.role ? 0 : a.role === "LEADER" ? -1 : 1)),
    availabilities: availabilities.map((a) => ({
      userId: a.userId,
      date: toDateKey(a.targetDate),
      status: a.status,
      note: a.note,
    })),
  };
}

export async function listUserGroups(userId: string): Promise<GroupSummary[]> {
  const memberships = await prisma.groupMember.findMany({
    where: { userId },
    include: {
      group: {
        include: {
          leader: { select: { displayName: true } },
          _count: { select: { members: true } },
          members: {
            take: 5,
            orderBy: { joinedAt: "asc" },
            include: { user: { select: { id: true, displayName: true, avatarColor: true } } },
          },
        },
      },
    },
    orderBy: { joinedAt: "desc" },
  });

  return memberships.map(({ group, role }) => ({
    id: group.id,
    name: group.name,
    description: group.description,
    role,
    memberCount: group._count.members,
    isLocked: group.isLocked,
    confirmedDate: group.confirmedDate ? toDateKey(group.confirmedDate) : null,
    dateRangeStart: toDateKey(group.dateRangeStart),
    dateRangeEnd: toDateKey(group.dateRangeEnd),
    leaderName: group.leader.displayName,
    previewMembers: group.members.map((m) => ({
      userId: m.user.id,
      displayName: m.user.displayName,
      avatarColor: m.user.avatarColor,
    })),
    createdAt: group.createdAt.toISOString(),
  }));
}

export async function searchGroups(query: string, userId: string): Promise<GroupSearchResult[]> {
  const groups = await prisma.group.findMany({
    where: { name: { contains: query, mode: "insensitive" } },
    include: {
      leader: { select: { displayName: true } },
      _count: { select: { members: true } },
      members: { where: { userId }, select: { id: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 10,
  });
  return groups.map((g) => ({
    id: g.id,
    name: g.name,
    memberCount: g._count.members,
    leaderName: g.leader.displayName,
    isMember: g.members.length > 0,
  }));
}

export async function getGroupPreview(groupId: string): Promise<GroupPreview | null> {
  const g = await prisma.group.findUnique({
    where: { id: groupId },
    include: { leader: { select: { displayName: true } }, _count: { select: { members: true } } },
  });
  if (!g) return null;
  return {
    id: g.id,
    name: g.name,
    description: g.description,
    memberCount: g._count.members,
    leaderName: g.leader.displayName,
    dateRangeStart: toDateKey(g.dateRangeStart),
    dateRangeEnd: toDateKey(g.dateRangeEnd),
    isLocked: g.isLocked,
    confirmedDate: g.confirmedDate ? toDateKey(g.confirmedDate) : null,
  };
}
