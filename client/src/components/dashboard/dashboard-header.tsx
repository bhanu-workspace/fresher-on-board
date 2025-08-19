import type { User, UserStats } from "@shared/types";

interface DashboardHeaderProps {
  user: User;
  stats: UserStats;
}

export default function DashboardHeader({ user, stats }: DashboardHeaderProps) {
  return (
    <div className="bg-gradient-to-r from-primary to-blue-600 rounded-xl p-6 text-white mb-6">
      <h2 className="text-2xl font-bold mb-2">Welcome to Your Training Journey!</h2>
      <p className="text-blue-100 mb-4">Complete your 30-day onboarding program with technology-focused training and essential skills development.</p>
      
      <div className="grid grid-cols-3 gap-6 mt-6">
        <div className="text-center">
          <div className="text-3xl font-bold" data-testid="days-completed">{stats.completed}</div>
          <div className="text-blue-100 text-sm">Days Completed</div>
        </div>
        <div className="text-center">
          <div className="text-3xl font-bold" data-testid="days-remaining">{stats.total - stats.completed}</div>
          <div className="text-blue-100 text-sm">Days Remaining</div>
        </div>
        <div className="text-center">
          <div className="text-3xl font-bold" data-testid="tech-training-days">15</div>
          <div className="text-blue-100 text-sm">Tech Training Days</div>
        </div>
      </div>
    </div>
  );
}
