import TopNav from "@/components/layout/top-nav";
import Sidebar from "@/components/layout/sidebar";
import { useQuery } from "@tanstack/react-query";
import type { User, UserStats } from "@shared/types";

// Mock user ID
const MOCK_USER_ID = "d7b5b12d-1e78-494b-86b0-fc922e1af03a";

export default function CompanyCulture() {
  const { data: user } = useQuery<User>({
    queryKey: ['/api/user', MOCK_USER_ID],
  });

  const { data: stats } = useQuery<UserStats>({
    queryKey: ['/api/user-stats', MOCK_USER_ID],
  });

  if (!user || !stats) return null;

  return (
    <div className="min-h-screen bg-slate-50 font-inter">
      <TopNav user={user} stats={stats} />
      
      <div className="flex">
        <Sidebar stats={stats} />
        
        <main className="flex-1 p-6">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-slate-900 mb-2">Company Culture</h1>
            <p className="text-slate-600">Learn about our values, mission, and the way we work together</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
                <i className="fas fa-bullseye text-blue-600 text-lg"></i>
              </div>
              <h3 className="text-lg font-semibold text-slate-900 mb-2">Our Mission</h3>
              <p className="text-slate-600 mb-4">
                To revolutionize how organizations onboard and develop talent through innovative, 
                technology-driven training solutions that accelerate learning and career growth.
              </p>
              <div className="bg-slate-50 p-3 rounded-lg">
                <span className="text-sm font-medium text-slate-700">Key Focus Areas:</span>
                <ul className="text-sm text-slate-600 mt-1 space-y-1">
                  <li>• Innovation and Technology Excellence</li>
                  <li>• Continuous Learning and Development</li>
                  <li>• Employee Growth and Empowerment</li>
                </ul>
              </div>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
                <i className="fas fa-heart text-green-600 text-lg"></i>
              </div>
              <h3 className="text-lg font-semibold text-slate-900 mb-2">Core Values</h3>
              <div className="space-y-3">
                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                  <div>
                    <h4 className="font-medium text-slate-900">Excellence</h4>
                    <p className="text-sm text-slate-600">We strive for excellence in everything we do</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                  <div>
                    <h4 className="font-medium text-slate-900">Collaboration</h4>
                    <p className="text-sm text-slate-600">We believe in the power of teamwork</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                  <div>
                    <h4 className="font-medium text-slate-900">Innovation</h4>
                    <p className="text-sm text-slate-600">We embrace new ideas and technologies</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                  <div>
                    <h4 className="font-medium text-slate-900">Growth</h4>
                    <p className="text-sm text-slate-600">We support continuous learning and development</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200 mb-6">
            <h3 className="text-lg font-semibold text-slate-900 mb-4">Cultural Milestones</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
                  <i className="fas fa-calendar-check text-blue-600 text-xl"></i>
                </div>
                <h4 className="font-semibold text-slate-900 mb-1">Day 1-3</h4>
                <p className="text-sm text-slate-600">Company Introduction & Team Integration</p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-3">
                  <i className="fas fa-users text-yellow-600 text-xl"></i>
                </div>
                <h4 className="font-semibold text-slate-900 mb-1">Week 2-3</h4>
                <p className="text-sm text-slate-600">Department Immersion & Mentorship</p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
                  <i className="fas fa-trophy text-green-600 text-xl"></i>
                </div>
                <h4 className="font-semibold text-slate-900 mb-1">Week 4</h4>
                <p className="text-sm text-slate-600">Culture Assessment & Feedback</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
              <h3 className="text-lg font-semibold text-slate-900 mb-4">Team Structure</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                      <i className="fas fa-user-tie text-purple-600 text-sm"></i>
                    </div>
                    <div>
                      <p className="font-medium text-slate-900">Leadership Team</p>
                      <p className="text-xs text-slate-600">Strategic direction and vision</p>
                    </div>
                  </div>
                  <span className="text-sm font-medium text-slate-600">8 members</span>
                </div>
                
                <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                      <i className="fas fa-code text-blue-600 text-sm"></i>
                    </div>
                    <div>
                      <p className="font-medium text-slate-900">Engineering</p>
                      <p className="text-xs text-slate-600">Product development and innovation</p>
                    </div>
                  </div>
                  <span className="text-sm font-medium text-slate-600">24 members</span>
                </div>
                
                <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                      <i className="fas fa-chart-line text-green-600 text-sm"></i>
                    </div>
                    <div>
                      <p className="font-medium text-slate-900">Growth & Marketing</p>
                      <p className="text-xs text-slate-600">Customer acquisition and success</p>
                    </div>
                  </div>
                  <span className="text-sm font-medium text-slate-600">12 members</span>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
              <h3 className="text-lg font-semibold text-slate-900 mb-4">Culture Resources</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-blue-50 border border-blue-200 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                      <i className="fas fa-book text-blue-600 text-sm"></i>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-800">Employee Handbook</p>
                      <p className="text-xs text-slate-600">Complete guide to company policies</p>
                    </div>
                  </div>
                  <button className="text-blue-600 hover:text-blue-700" data-testid="download-handbook">
                    <i className="fas fa-download"></i>
                  </button>
                </div>
                
                <div className="flex items-center justify-between p-3 bg-green-50 border border-green-200 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                      <i className="fas fa-video text-green-600 text-sm"></i>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-800">Culture Video Series</p>
                      <p className="text-xs text-slate-600">Meet the team and learn our story</p>
                    </div>
                  </div>
                  <button className="text-green-600 hover:text-green-700" data-testid="watch-videos">
                    <i className="fas fa-external-link-alt"></i>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
