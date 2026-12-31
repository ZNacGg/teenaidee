import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { GroupPageClient } from "@/components/GroupPageClient";
import { InvitePreview } from "@/components/InvitePreview";
import { Skeleton } from "@/components/ui";
import { getGroupDetail, getGroupPreview } from "@/lib/group-data";
import { getCurrentUser } from "@/lib/session";

type Params = Promise<{ groupId: string }>;

export default function GroupPage({ params }: { params: Params }) {
  return (
    <Suspense fallback={<GroupSkeleton />}>
      <GroupContent params={params} />
    </Suspense>
  );
}

async function GroupContent({ params }: { params: Params }) {
  const { groupId } = await params;
  const user = await getCurrentUser();
  if (!user) redirect(`/?next=${encodeURIComponent(`/groups/${groupId}`)}`);

  const detail = await getGroupDetail(groupId, user.id);
  if (!detail) {
    const preview = await getGroupPreview(groupId);
    if (!preview) notFound();
    return <InvitePreview preview={preview} />;
  }
  return <GroupPageClient key={detail.id} initial={detail} currentUserId={user.id} />;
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
