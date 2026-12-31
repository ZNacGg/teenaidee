import bcrypt from "bcryptjs";
import { json, parseBody, requireUser, withErrors } from "@/lib/api";
import { dateKeyToUTC } from "@/lib/dates";
import { listUserGroups } from "@/lib/group-data";
import { prisma } from "@/lib/prisma";
import { createGroupSchema } from "@/lib/validation";

export const GET = withErrors(async () => {
  const user = await requireUser();
  const groups = await listUserGroups(user.id);
  return json({ groups });
});

export const POST = withErrors(async (req) => {
  const user = await requireUser();
  const body = await parseBody(req, createGroupSchema);
  const joinCodeHash = await bcrypt.hash(body.joinCode, 10);

  const group = await prisma.group.create({
    data: {
      name: body.name,
      description: body.description || null,
      joinCodeHash,
      leaderId: user.id,
      dateRangeStart: dateKeyToUTC(body.dateRangeStart),
      dateRangeEnd: dateKeyToUTC(body.dateRangeEnd),
      members: { create: { userId: user.id, role: "LEADER" } },
    },
    select: { id: true },
  });

  return json({ groupId: group.id }, 201);
});
