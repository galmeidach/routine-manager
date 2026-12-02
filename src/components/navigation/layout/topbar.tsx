import { Button } from "@/components/ui/button";
import { getCurrentUser } from "@/infrastructure/auth/get-current-user";
import { logoutAction } from "@/modules/user";
import { Suspense } from "react";

async function TopbarUser() {
  const user = await getCurrentUser();

  if (!user) {
    return null;
  }

  return (
    <div className="flex items-center gap-4">
      <span className="text-sm text-muted-foreground">{user.email}</span>
      <form action={logoutAction}>
        <Button type="submit" variant="outline" size="sm">
          Sair
        </Button>
      </form>
    </div>
  );
}

export function Topbar() {
  return (
    <header className="flex h-19 shrink-0 items-center justify-end border-b border-border bg-card px-10">
      <Suspense fallback={null}>
        <TopbarUser />
      </Suspense>
    </header>
  );
}
