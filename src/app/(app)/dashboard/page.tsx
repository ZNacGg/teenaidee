import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { DashboardClient } from "@/components/DashboardClient";
import { Skeleton } from "@/components/ui";
import { listUserGroups } from "@/lib/group-data";
import { getCurrentUser } from "@/lib/session";

export const metadata: Metadata = { title: "กลุ่มของฉัน" };

export default function DashboardPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <DashboardContent />
    </Suspense>
  );
}

async function DashboardContent() {
  const user = await getCurrentUser();
  if (!user) redirect("/?next=/dashboard");
  const groups = await listUserGroups(user.id);
  return <DashboardClient user={user} groups={groups} />;
}

function DashboardSkeleton() {
  return (
    <div className="space-y-8">
      <div className="flex items-end justify-between">
        <div className="space-y-2">
          <Skeleton className="h-4 w-28" />
          <Skeleton className="h-8 w-44" />
        </div>
        <Skeleton className="hidden h-11 w-72 sm:block" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }, (_, i) => (
          <Skeleton key={i} className="h-52 rounded-3xl" />
        ))}
      </div>
    </div>
  );
}
