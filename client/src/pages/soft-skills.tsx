import TopNav from "@/components/layout/top-nav";
import Sidebar from "@/components/layout/sidebar";
import { useQuery } from "@tanstack/react-query";
import type { User, UserStats, TrainingModuleWithProgress } from "@shared/types";

// Mock user ID
const MOCK_USER_ID = "d7b5b12d-1e78-494b-86b0-fc922e1af03a";

export default function SoftSkills() {
  const { data: user } = useQuery<User>({
    queryKey: ['/api/user', MOCK_USER_ID],
  });

  const { data: stats } = useQuery<UserStats>({
    queryKey: ['/api/user-stats', MOCK_USER_ID],
  });

  const { data: modules, isLoading } = useQuery<TrainingModuleWithProgress[]>({
    queryKey: ['/api/training-modules', MOCK_USER_ID],
  });

  if (!user || !stats) return null;

  const softSkillsModules = modules?.filter(module => 
    module.title.includes('Soft Skills')
  );

  return (
    <div className="min-h-screen bg-slate-50 font-inter">
      <TopNav user={user} stats={stats} />
      
      <div className="flex">
        <Sidebar stats={stats} />
        
        <main className="flex-1 p-6">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-slate-900 mb-2">Soft Skills Development</h1>
            <p className="text-slate-600">Build essential interpersonal and communication skills for your career</p>
          </div>

          {isLoading ? (
            <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200 animate-pulse">
              <div className="w-10 h-10 bg-slate-200 rounded-lg mb-4"></div>
              <div className="h-4 bg-slate-200 rounded mb-2"></div>
              <div className="h-3 bg-slate-200 rounded mb-4"></div>
              <div className="h-2 bg-slate-200 rounded"></div>
            </div>
          ) : (
            <>
              {softSkillsModules?.map((module) => (
                <div key={module.id} className="bg-white rounded-xl p-6 shadow-sm border border-slate-200 mb-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                        <i className={`${module.icon} ${module.iconColor} text-lg`}></i>
                      </div>
                      <div>
                        <h2 className="text-xl font-semibold text-slate-900">{module.title}</h2>
                        <p className="text-slate-600">{module.description}</p>
                      </div>
                    </div>
                    <span className={`px-3 py-1 text-sm rounded-full font-medium ${
                      module.progress?.status === 'completed' ? 'bg-green-100 text-green-800' :
                      module.progress?.status === 'in_progress' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-slate-100 text-slate-600'
                    }`}>
                      {module.progress?.status === 'completed' ? 'Completed' :
                       module.progress?.status === 'in_progress' ? 'In Progress' :
                       'Upcoming'}
                    </span>
                  </div>
                  
                  <div className="mb-4">
                    <div className="flex justify-between text-sm mb-2">
                      <span className="text-slate-600">
                        {module.progress?.completedModules || 0} of {module.totalModules} modules completed
                      </span>
                      <span className="font-medium text-slate-900">{module.progressPercentage}%</span>
                    </div>
                    <div className="w-full bg-slate-200 rounded-full h-3">
                      <div 
                        className={`h-3 rounded-full transition-all duration-500 ${
                          module.progress?.status === 'completed' ? 'bg-green-500' :
                          module.progress?.status === 'in_progress' ? 'bg-yellow-500' :
                          'bg-slate-300'
                        }`}
                        style={{ width: `${module.progressPercentage}%` }}
                      ></div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
                    <div className="bg-slate-50 p-4 rounded-lg">
                      <h4 className="font-medium text-slate-900 mb-2">Communication</h4>
                      <p className="text-sm text-slate-600">Effective verbal and written communication skills</p>
                    </div>
                    <div className="bg-slate-50 p-4 rounded-lg">
                      <h4 className="font-medium text-slate-900 mb-2">Teamwork</h4>
                      <p className="text-sm text-slate-600">Collaboration and team dynamics</p>
                    </div>
                    <div className="bg-slate-50 p-4 rounded-lg">
                      <h4 className="font-medium text-slate-900 mb-2">Leadership</h4>
                      <p className="text-sm text-slate-600">Leadership principles and practices</p>
                    </div>
                  </div>
                </div>
              ))}

              <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
                <h3 className="text-lg font-semibold text-slate-900 mb-4">Skill Assessment Areas</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[
                    { skill: "Communication", level: 75 },
                    { skill: "Problem Solving", level: 60 },
                    { skill: "Time Management", level: 80 },
                    { skill: "Leadership", level: 45 },
                    { skill: "Adaptability", level: 70 },
                    { skill: "Critical Thinking", level: 55 }
                  ].map((item) => (
                    <div key={item.skill} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                      <span className="font-medium text-slate-900">{item.skill}</span>
                      <div className="flex items-center space-x-2">
                        <div className="w-20 h-2 bg-slate-200 rounded-full">
                          <div 
                            className="h-2 bg-green-500 rounded-full transition-all duration-500"
                            style={{ width: `${item.level}%` }}
                          ></div>
                        </div>
                        <span className="text-sm font-medium text-slate-600">{item.level}%</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
}
