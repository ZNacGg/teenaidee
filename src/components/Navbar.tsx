import { Suspense } from "react";
import { Logo } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";
import { UserMenu } from "./UserMenu";
import { Skeleton } from "./ui";
import { getCurrentUser } from "@/lib/session";

export function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-slate-50/80 backdrop-blur-lg dark:border-slate-800/70 dark:bg-slate-950/80">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
        <Logo href="/dashboard" />
        <div className="flex items-center gap-1">
          <ThemeToggle />
          <Suspense fallback={<Skeleton className="size-10 rounded-full" />}>
            <UserMenuLoader />
          </Suspense>
        </div>
      </div>
    </header>
  );
}

async function UserMenuLoader() {
  const user = await getCurrentUser();
  if (!user) return null;
  return <UserMenu user={user} />;
}
