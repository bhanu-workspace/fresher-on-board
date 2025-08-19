import { useQuery } from "@tanstack/react-query";
import TopNav from "@/components/layout/top-nav";
import Sidebar from "@/components/layout/sidebar";
import DashboardHeader from "@/components/dashboard/dashboard-header";
import TrainingModules from "@/components/dashboard/training-modules";
import TrainingCalendar from "@/components/dashboard/training-calendar";
import TodaysTasks from "@/components/dashboard/todays-tasks";
import QuickResources from "@/components/dashboard/quick-resources";
import type { User, UserStats } from "@shared/types";

// Mock user ID - in a real app this would come from authentication
const MOCK_USER_ID = "d7b5b12d-1e78-494b-86b0-fc922e1af03a";

export default function Dashboard() {
  const { data: user, isLoading: userLoading } = useQuery<User>({
    queryKey: ['/api/user', MOCK_USER_ID],
  });

  const { data: stats, isLoading: statsLoading } = useQuery<UserStats>({
    queryKey: ['/api/user-stats', MOCK_USER_ID],
  });

  if (userLoading || statsLoading) {
    return (
      <div className="min-h-screen bg-slate-50">
        <div className="flex items-center justify-center h-screen">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-slate-600">Loading your training dashboard...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!user || !stats) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-slate-900 mb-2">Unable to load dashboard</h2>
          <p className="text-slate-600">Please try refreshing the page.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 font-inter">
      <TopNav user={user} stats={stats} />
      
      <div className="flex">
        <Sidebar stats={stats} />
        
        <main className="flex-1 p-6">
          <DashboardHeader user={user} stats={stats} />
          <TrainingModules userId={MOCK_USER_ID} />
          <TrainingCalendar userId={MOCK_USER_ID} />
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
            <TodaysTasks userId={MOCK_USER_ID} currentDay={user.currentDay} />
            <QuickResources userId={MOCK_USER_ID} currentDay={user.currentDay} />
          </div>
        </main>
      </div>
    </div>
  );
}
