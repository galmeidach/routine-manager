import { Suspense } from "react";
import { Sidebar } from "@/components/navigation/layout/siderbar";
import { Topbar } from "@/components/navigation/layout/topbar";
import { requireUser } from "@/infrastructure/auth/get-current-user";
import { provisionUser } from "@/modules/user";

async function ProvisionedUser({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  await provisionUser(user);
  return <>{children}</>;
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar />
        <main className="flex-1 px-10 py-9">
          <div className="mx-auto w-full max-w-282">
            <Suspense
              fallback={
                <p className="text-sm text-muted-foreground">Carregando...</p>
              }
            >
              <ProvisionedUser>{children}</ProvisionedUser>
            </Suspense>
          </div>
        </main>
      </div>
    </div>
  );
}
