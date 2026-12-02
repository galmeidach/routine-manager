"use client";

import Link from "next/link";
import { NAV_GROUPS, type NavItem } from "./nav-config";
import { cn } from "@/lib/utils";
import { usePathname } from "next/navigation";

const ITEM_BASE =
  "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors";

function NavEntry({ item, pathname }: { item: NavItem; pathname: string }) {
  const Icon = item.icon;

  const content = (
    <>
      <Icon className="size-4 shrink-0" aria-hidden="true" />
      <span className="truncate">{item.label}</span>
    </>
  );

  if (!item.available) {
    return (
      <span
        aria-disabled="true"
        title="Em breve"
        className={cn(ITEM_BASE, "cursor-not-allowed text-muted-foreground/60")}
      >
        {content}
      </span>
    );
  }

  const isActive =
    pathname === item.href || pathname.startsWith(`${item.href}/`);

  return (
    <Link
      href={item.href}
      aria-current={isActive ? "page" : undefined}
      className={cn(
        ITEM_BASE,
        isActive
          ? "bg-accent text-accent-foreground"
          : "text-muted-foreground hover:bg-accent/60 hover:text-foreground",
      )}
    >
      {content}
    </Link>
  );
}

export function SidebarNav() {
  const pathname = usePathname();

  return (
    <nav aria-label="Navegação principal" className="flex flex-col gap-6">
      {NAV_GROUPS.map((group, index) => (
        <div key={group.label ?? index} className="flex flex-col gap-1">
          {group.label && (
            <p className="px-3 pb-1 text-xs font-medium uppercase tracking-wider text-muted-foreground">
              {group.label}
            </p>
          )}
          {group.items.map((item) => (
            <NavEntry key={item.href} item={item} pathname={pathname} />
          ))}
        </div>
      ))}
    </nav>
  );
}
