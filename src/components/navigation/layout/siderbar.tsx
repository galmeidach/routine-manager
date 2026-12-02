import { SidebarNav } from "@/components/navigation/siderbar-nav";

export function Sidebar() {
  return (
    <aside className="hidden w-58 shrink-0 flex-col gap-8 border-r border-border bg-secondary px-3 py-7 lg:flex">
      <div className="px-3">
        <p className="text-2xl font-semibold leading-none tracking-tight">
          Routine
        </p>
        <p className="mt-1.5 text-[11px] font-medium uppercase tracking-[0.3em] text-muted-foreground">
          Manager
        </p>
      </div>

      <SidebarNav />

      <div className="mt-auto rounded-lg bg-accent p-3">
        <p className="text-xs font-medium text-accent-foreground">
          Progresso, não perfeição.
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          Seu ritmo também importa.
        </p>
      </div>
    </aside>
  );
}
