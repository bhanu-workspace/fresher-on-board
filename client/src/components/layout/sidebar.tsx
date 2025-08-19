import { Link, useLocation } from "wouter";
import type { UserStats } from "@shared/types";

interface SidebarProps {
  stats: UserStats;
}

export default function Sidebar({ stats }: SidebarProps) {
  const [location] = useLocation();

  const navigationItems = [
    { path: "/", label: "Training Calendar", icon: "fas fa-calendar-alt" },
    {
      path: "/technology-track",
      label: "Technology Track",
      icon: "fas fa-code",
    },
    { path: "/soft-skills", label: "Soft Skills", icon: "fas fa-users" },
    {
      path: "/company-culture",
      label: "Company Culture",
      icon: "fas fa-building",
    },
    {
      path: "/resource-library",
      label: "Resource Library",
      icon: "fas fa-book",
    },
    {
      path: "/progress-report",
      label: "Progress Report",
      icon: "fas fa-chart-line",
    },
  ];

  return (
    <aside className="w-64 bg-white border-r border-slate-200 min-h-screen">
      <nav className="p-4 space-y-2">
        {navigationItems.map((item) => (
          <Link key={item.path} href={item.path}>
            <a
              className={`flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors ${
                location === item.path
                  ? "text-primary bg-primary/10 hover:bg-primary/20"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
              data-testid={`nav-${item.label.toLowerCase().replace(/\s+/g, "-")}`}
            >
              <i className={item.icon}></i>
              <span className={location === item.path ? "font-medium" : ""}>
                {item.label}
              </span>
            </a>
          </Link>
        ))}
      </nav>

      <div className="p-4 border-t border-slate-200">
        <h3 className="text-sm font-semibold text-slate-700 mb-3">
          QUICK STATS
        </h3>
        <div className="space-y-3">
          <div className="flex justify-between">
            <span className="text-sm text-slate-600">Completed</span>
            <span
              className="text-sm font-semibold text-green-600"
              data-testid="stats-completed"
            >
              {stats.completed}/{stats.total}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-sm text-slate-600">In Progress</span>
            <span
              className="text-sm font-semibold text-yellow-600"
              data-testid="stats-in-progress"
            >
              {stats.inProgress}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-sm text-slate-600">Streak</span>
            <span
              className="text-sm font-semibold text-primary"
              data-testid="stats-streak"
            >
              {stats.streak} days
            </span>
          </div>
        </div>
      </div>
    </aside>
  );
}
