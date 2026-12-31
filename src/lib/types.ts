// Shared (client + server) types — ไม่ import อะไรจาก Prisma เพื่อให้ใช้ฝั่ง client ได้

export type Status = "AVAILABLE" | "UNAVAILABLE" | "MAYBE";
export type Role = "LEADER" | "MEMBER";

export interface PublicUser {
  id: string;
  username: string;
  displayName: string;
  avatarColor: string;
}

export interface GroupMemberInfo {
  userId: string;
  username: string;
  displayName: string;
  avatarColor: string;
  role: Role;
  joinedAt: string;
}

export interface AvailabilityEntry {
  userId: string;
  /** YYYY-MM-DD (UTC) */
  date: string;
  status: Status;
  note: string | null;
}

export interface GroupDetail {
  id: string;
  name: string;
  description: string | null;
  joinCode: string | null;
  leaderId: string;
  dateRangeStart: string;
  dateRangeEnd: string;
  confirmedDate: string | null;
  isLocked: boolean;
  createdAt: string;
  myRole: Role;
  members: GroupMemberInfo[];
  availabilities: AvailabilityEntry[];
}

export interface GroupSummary {
  id: string;
  name: string;
  description: string | null;
  role: Role;
  memberCount: number;
  isLocked: boolean;
  confirmedDate: string | null;
  dateRangeStart: string;
  dateRangeEnd: string;
  leaderName: string;
  previewMembers: { userId: string; displayName: string; avatarColor: string }[];
  createdAt: string;
}

export interface GroupSearchResult {
  id: string;
  name: string;
  memberCount: number;
  leaderName: string;
  isMember: boolean;
}

export interface GroupPreview {
  id: string;
  name: string;
  description: string | null;
  memberCount: number;
  leaderName: string;
  dateRangeStart: string;
  dateRangeEnd: string;
  isLocked: boolean;
  confirmedDate: string | null;
}
