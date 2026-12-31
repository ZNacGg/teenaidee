import { json, parseBody, requireUser, withErrors } from "@/lib/api";
import { prisma } from "@/lib/prisma";
import { publicUserSelect } from "@/lib/session";
import { updateProfileSchema } from "@/lib/validation";

export const GET = withErrors(async () => {
  const user = await requireUser();
  return json({ user });
});

export const PATCH = withErrors(async (req) => {
  const current = await requireUser();
  const body = await parseBody(req, updateProfileSchema);
  const user = await prisma.user.update({
    where: { id: current.id },
    data: { displayName: body.displayName, avatarColor: body.avatarColor },
    select: publicUserSelect,
  });
  return json({ user });
});
