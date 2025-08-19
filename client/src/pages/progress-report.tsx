import TopNav from "@/components/layout/top-nav";
import Sidebar from "@/components/layout/sidebar";
import { useQuery } from "@tanstack/react-query";
import type { User, UserStats, TrainingModuleWithProgress } from "@shared/types";

// Mock user ID
const MOCK_USER_ID = "d7b5b12d-1e78-494b-86b0-fc922e1af03a";

export default function ProgressReport() {
  const { data: user } = useQuery<User>({
    queryKey: ['/api/user', MOCK_USER_ID],
  });

  const { data: stats } = useQuery<UserStats>({
    queryKey: ['/api/user-stats', MOCK_USER_ID],
  });

  const { data: modules } = useQuery<TrainingModuleWithProgress[]>({
    queryKey: ['/api/training-modules', MOCK_USER_ID],
  });

  if (!user || !stats) return null;

  const completedModules = modules?.filter(m => m.progress?.status === 'completed') || [];
  const inProgressModules = modules?.filter(m => m.progress?.status === 'in_progress') || [];

  return (
    <div className="min-h-screen bg-slate-50 font-inter">
      <TopNav user={user} stats={stats} />
      
      <div className="flex">
        <Sidebar stats={stats} />
        
        <main className="flex-1 p-6">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-slate-900 mb-2">Progress Report</h1>
            <p className="text-slate-600">Track your learning journey and achievements</p>
          </div>

          {/* Progress Overview */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
            <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200 text-center">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <i className="fas fa-calendar-check text-blue-600 text-lg"></i>
              </div>
              <div className="text-2xl font-bold text-slate-900 mb-1">{stats.completed}</div>
              <div className="text-sm text-slate-600">Days Completed</div>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200 text-center">
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <i className="fas fa-trophy text-green-600 text-lg"></i>
              </div>
              <div className="text-2xl font-bold text-slate-900 mb-1">{completedModules.length}</div>
              <div className="text-sm text-slate-600">Modules Completed</div>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200 text-center">
              <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <i className="fas fa-clock text-yellow-600 text-lg"></i>
              </div>
              <div className="text-2xl font-bold text-slate-900 mb-1">{inProgressModules.length}</div>
              <div className="text-sm text-slate-600">In Progress</div>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200 text-center">
              <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <i className="fas fa-fire text-purple-600 text-lg"></i>
              </div>
              <div className="text-2xl font-bold text-slate-900 mb-1">{stats.streak}</div>
              <div className="text-sm text-slate-600">Day Streak</div>
            </div>
          </div>

          {/* Progress Chart */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200 mb-6">
            <h3 className="text-lg font-semibold text-slate-900 mb-4">Overall Progress</h3>
            <div className="mb-6">
              <div className="flex justify-between text-sm mb-2">
                <span className="text-slate-600">Training Completion</span>
                <span className="font-medium text-slate-900">{stats.progressPercentage}%</span>
              </div>
              <div className="w-full bg-slate-200 rounded-full h-4">
                <div 
                  className="bg-gradient-to-r from-blue-500 to-blue-600 h-4 rounded-full transition-all duration-1000 ease-out"
                  style={{ width: `${stats.progressPercentage}%` }}
                ></div>
              </div>
            </div>

            {/* Weekly Progress */}
            <div className="grid grid-cols-7 gap-2 mb-4">
              <div className="text-xs text-center text-slate-500 py-2">W1</div>
              <div className="text-xs text-center text-slate-500 py-2">W2</div>
              <div className="text-xs text-center text-slate-500 py-2">W3</div>
              <div className="text-xs text-center text-slate-500 py-2">W4</div>
              <div className="text-xs text-center text-slate-500 py-2">W5</div>
              <div className="text-xs text-center text-slate-500 py-2">W6</div>
              <div className="text-xs text-center text-slate-500 py-2">W7</div>
            </div>
            <div className="grid grid-cols-7 gap-2">
              {[100, 100, 65, 0, 0, 0, 0].map((progress, index) => (
                <div key={index} className="bg-slate-100 rounded h-8 relative overflow-hidden">
                  <div 
                    className={`absolute bottom-0 left-0 right-0 rounded transition-all duration-1000 ${
                      progress === 100 ? 'bg-green-500' : 
                      progress > 0 ? 'bg-yellow-500' : 
                      'bg-slate-300'
                    }`}
                    style={{ height: `${progress}%` }}
                  ></div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Module Progress */}
            <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
              <h3 className="text-lg font-semibold text-slate-900 mb-4">Module Progress</h3>
              <div className="space-y-4">
                {modules?.map((module) => (
                  <div key={module.id} className="border border-slate-200 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium text-slate-900">{module.title}</h4>
                      <span className={`px-2 py-1 text-xs rounded-full font-medium ${
                        module.progress?.status === 'completed' ? 'bg-green-100 text-green-800' :
                        module.progress?.status === 'in_progress' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-slate-100 text-slate-600'
                      }`}>
                        {module.progress?.status === 'completed' ? 'Completed' :
                         module.progress?.status === 'in_progress' ? 'In Progress' :
                         'Not Started'}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm mb-2">
                      <span className="text-slate-600">
                        {module.progress?.completedModules || 0}/{module.totalModules} modules
                      </span>
                      <span className="font-medium text-slate-900">{module.progressPercentage}%</span>
                    </div>
                    <div className="w-full bg-slate-200 rounded-full h-2">
                      <div 
                        className={`h-2 rounded-full transition-all duration-500 ${
                          module.progress?.status === 'completed' ? 'bg-green-500' :
                          module.progress?.status === 'in_progress' ? 'bg-yellow-500' :
                          'bg-slate-300'
                        }`}
                        style={{ width: `${module.progressPercentage}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Achievements */}
            <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
              <h3 className="text-lg font-semibold text-slate-900 mb-4">Achievements</h3>
              <div className="space-y-4">
                <div className="flex items-center space-x-3 p-3 bg-green-50 border border-green-200 rounded-lg">
                  <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                    <i className="fas fa-medal text-green-600"></i>
                  </div>
                  <div className="flex-1">
                    <h4 className="font-medium text-slate-900">First Week Complete!</h4>
                    <p className="text-sm text-slate-600">Completed your first 7 days of training</p>
                  </div>
                  <div className="text-xs text-green-600 font-medium">Earned</div>
                </div>

                <div className="flex items-center space-x-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                  <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                    <i className="fas fa-brain text-blue-600"></i>
                  </div>
                  <div className="flex-1">
                    <h4 className="font-medium text-slate-900">AI Expert</h4>
                    <p className="text-sm text-slate-600">Completed AI & Machine Learning module</p>
                  </div>
                  <div className="text-xs text-blue-600 font-medium">Earned</div>
                </div>

                <div className="flex items-center space-x-3 p-3 bg-slate-50 border border-slate-200 rounded-lg">
                  <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center">
                    <i className="fas fa-fire text-slate-400"></i>
                  </div>
                  <div className="flex-1">
                    <h4 className="font-medium text-slate-600">Consistency Champion</h4>
                    <p className="text-sm text-slate-500">Complete 14 consecutive days</p>
                  </div>
                  <div className="text-xs text-slate-500 font-medium">50% Complete</div>
                </div>

                <div className="flex items-center space-x-3 p-3 bg-slate-50 border border-slate-200 rounded-lg">
                  <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center">
                    <i className="fas fa-graduation-cap text-slate-400"></i>
                  </div>
                  <div className="flex-1">
                    <h4 className="font-medium text-slate-600">Training Graduate</h4>
                    <p className="text-sm text-slate-500">Complete all 30 days of training</p>
                  </div>
                  <div className="text-xs text-slate-500 font-medium">27% Complete</div>
                </div>
              </div>

              <div className="mt-6 p-4 bg-gradient-to-r from-purple-50 to-pink-50 border border-purple-200 rounded-lg">
                <div className="flex items-center space-x-2 mb-2">
                  <i className="fas fa-star text-yellow-500"></i>
                  <h4 className="font-medium text-slate-900">Next Milestone</h4>
                </div>
                <p className="text-sm text-slate-600 mb-2">
                  Complete 3 more days to unlock the "Consistency Champion" achievement!
                </p>
                <div className="w-full bg-slate-200 rounded-full h-2">
                  <div className="bg-gradient-to-r from-purple-500 to-pink-500 h-2 rounded-full" style={{ width: '64%' }}></div>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
