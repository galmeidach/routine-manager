import { Suspense } from "react";
import { Button } from "@/components/ui/button";
import { requireUser } from "@/infrastructure/auth/get-current-user";
import { logoutAction } from "@/modules/user";

async function UserPanel() {
  const user = await requireUser();

  return (
    <div className="space-y-4">
      <p>Logado como {user.email}</p>
      <form action={logoutAction}>
        <Button type="submit">Sair</Button>
      </form>
    </div>
  );
}

export default function Home() {
  return (
    <main className="p-8">
      <Suspense fallback={<p>Carregando...</p>}>
        <UserPanel />
      </Suspense>
    </main>
  );
}
