import { Prisma } from "@prisma/client";
import { ApiError, json, parseBody, requireUser, withErrors } from "@/lib/api";
import { dateKeyToUTC } from "@/lib/dates";
import { listUserGroups } from "@/lib/group-data";
import { hashJoinCode, normalizeJoinCode } from "@/lib/join-code";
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
  const { joinCodeHash, joinCodeLookup } = await hashJoinCode(body.joinCode);

  try {
    const group = await prisma.group.create({
      data: {
        name: body.name,
        description: body.description || null,
        joinCode: normalizeJoinCode(body.joinCode),
        joinCodeHash,
        joinCodeLookup,
        leaderId: user.id,
        dateRangeStart: dateKeyToUTC(body.dateRangeStart),
        dateRangeEnd: dateKeyToUTC(body.dateRangeEnd),
        members: { create: { userId: user.id, role: "LEADER" } },
      },
      select: { id: true },
    });

    return json({ groupId: group.id }, 201);
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      throw new ApiError(409, "รหัสเข้าร่วมนี้ถูกใช้โดยกลุ่มอื่นแล้ว กรุณาเปลี่ยนรหัสใหม่");
    }
    throw err;
  }
});
