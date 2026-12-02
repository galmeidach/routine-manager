import {
  BookOpen,
  CalendarClock,
  CalendarDays,
  ChartColumn,
  ClipboardCheck,
  Code,
  Crosshair,
  Dumbbell,
  LayoutDashboard,
  LucideIcon,
  Music,
  Repeat,
  SquareCheckBig,
  Target,
  TrendingUp,
  Wallet,
} from "lucide-react";

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  available: boolean;
}

export interface NavGroup {
  label?: string;
  items: NavItem[];
}

export const NAV_GROUPS: NavGroup[] = [
  {
    items: [
      {
        label: "Dashboard",
        href: "/dashboard",
        icon: LayoutDashboard,
        available: true,
      },
      {
        label: "Minha rotina",
        href: "/routine",
        icon: CalendarClock,
        available: false,
      },
      {
        label: "Tarefas",
        href: "/tasks",
        icon: SquareCheckBig,
        available: false,
      },
      { label: "Hábitos", href: "/habits", icon: Repeat, available: false },
      { label: "Metas", href: "/goals", icon: Target, available: false },
      {
        label: "Calendário",
        href: "/calendar",
        icon: CalendarDays,
        available: false,
      },
      {
        label: "Desenvolvimento",
        href: "/development",
        icon: TrendingUp,
        available: false,
      },
      {
        label: "Revisão semanal",
        href: "/weekly-review",
        icon: ClipboardCheck,
        available: false,
      },
      {
        label: "Relatórios",
        href: "/reports",
        icon: ChartColumn,
        available: false,
      },
    ],
  },
  {
    label: "Desenvolvimento",
    items: [
      {
        label: "Academia",
        href: "/workouts",
        icon: Dumbbell,
        available: false,
      },
      {
        label: "Programação",
        href: "/programming",
        icon: Code,
        available: false,
      },
      {
        label: "Estudo bíblico",
        href: "/bible-study",
        icon: BookOpen,
        available: false,
      },
      { label: "Violino", href: "/violin", icon: Music, available: false },
      {
        label: "Treino de mira",
        href: "/aim-training",
        icon: Crosshair,
        available: false,
      },
      {
        label: "Educação financeira",
        href: "/finance",
        icon: Wallet,
        available: false,
      },
    ],
  },
];
