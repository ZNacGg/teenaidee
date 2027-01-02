import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { GroupPageClient } from "@/components/GroupPageClient";
import { InvitePreview } from "@/components/InvitePreview";
import { Skeleton } from "@/components/ui";
import { getGroupDetail, getGroupPreview } from "@/lib/group-data";
import { verifyJoinCode } from "@/lib/join-code";
import { prisma } from "@/lib/prisma";
import { checkRateLimit } from "@/lib/rate-limit";
import { getCurrentUser } from "@/lib/session";

type Params = Promise<{ groupId: string }>;
type SearchParams = Promise<{ code?: string | string[] }>;

export default function GroupPage({ params, searchParams }: { params: Params; searchParams: SearchParams }) {
  return (
    <Suspense fallback={<GroupSkeleton />}>
      <GroupContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function GroupContent({ params, searchParams }: { params: Params; searchParams: SearchParams }) {
  const [{ groupId }, sp] = await Promise.all([params, searchParams]);
  const rawCode = Array.isArray(sp.code) ? sp.code[0] : sp.code;
  const code = rawCode?.trim() || null;

  const user = await getCurrentUser();
  if (!user) {
    const nextPath = code ? `/groups/${groupId}?code=${encodeURIComponent(code)}` : `/groups/${groupId}`;
    redirect(`/?next=${encodeURIComponent(nextPath)}`);
  }

  const detail = await getGroupDetail(groupId, user.id);
  if (detail) {
    if (code) redirect(`/groups/${groupId}`);
    return <GroupPageClient key={detail.id} initial={detail} currentUserId={user.id} />;
  }

  let inviteError: string | null = null;
  if (code) {
    if (!checkRateLimit(`join:${user.id}`, 10, 10 * 60_000)) {
      inviteError = "ลองรหัสผิดบ่อยเกินไป กรุณารอประมาณ 10 นาทีแล้วลองใหม่";
    } else {
      const group = await prisma.group.findUnique({
        where: { id: groupId },
        select: { id: true, joinCodeHash: true },
      });
      if (!group) notFound();
      if (await verifyJoinCode(code, group.joinCodeHash)) {
        await prisma.groupMember.upsert({
          where: { groupId_userId: { groupId, userId: user.id } },
          create: { groupId, userId: user.id, role: "MEMBER" },
          update: {},
        });
        redirect(`/groups/${groupId}`);
      }
      inviteError = "ลิงก์เชิญไม่ถูกต้องหรือรหัสเข้าร่วมถูกเปลี่ยนแล้ว กรุณากรอกรหัสใหม่";
    }
  }

  const preview = await getGroupPreview(groupId);
  if (!preview) notFound();
  return <InvitePreview preview={preview} initialError={inviteError} />;
}

function GroupSkeleton() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-40 rounded-3xl" />
      <div className="space-y-3">
        <Skeleton className="h-5 w-64" />
        <div className="grid gap-3 sm:grid-cols-3">
          {Array.from({ length: 3 }, (_, i) => (
            <Skeleton key={i} className="h-36 rounded-2xl" />
          ))}
        </div>
      </div>
      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <Skeleton className="h-96 rounded-3xl" />
        <Skeleton className="h-72 rounded-3xl" />
      </div>
    </div>
  );
}
