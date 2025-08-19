import TopNav from "@/components/layout/top-nav";
import Sidebar from "@/components/layout/sidebar";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import type { User, UserStats, Resource } from "@shared/types";

// Mock user ID
const MOCK_USER_ID = "d7b5b12d-1e78-494b-86b0-fc922e1af03a";

export default function ResourceLibrary() {
  const [searchQuery, setSearchQuery] = useState("");

  const { data: user } = useQuery<User>({
    queryKey: ['/api/user', MOCK_USER_ID],
  });

  const { data: stats } = useQuery<UserStats>({
    queryKey: ['/api/user-stats', MOCK_USER_ID],
  });

  const { data: searchResults, isLoading: searchLoading } = useQuery<Resource[]>({
    queryKey: ['/api/search', { q: searchQuery }],
    enabled: searchQuery.length > 0,
  });

  if (!user || !stats) return null;

  const handleSearch = (query: string) => {
    setSearchQuery(query);
  };

  const resourceCategories = [
    {
      title: "Learning Materials",
      icon: "fas fa-book",
      iconColor: "text-blue-600",
      bgColor: "bg-blue-100",
      resources: [
        { title: "Deep Learning Handbook", description: "Comprehensive guide to neural networks", type: "PDF", size: "2.4 MB" },
        { title: "Angular Best Practices", description: "Modern Angular development guide", type: "PDF", size: "1.8 MB" },
        { title: "JavaScript Mastery Course", description: "Advanced JS concepts and patterns", type: "Video", size: "450 MB" },
      ]
    },
    {
      title: "Video Tutorials",
      icon: "fas fa-play",
      iconColor: "text-green-600",
      bgColor: "bg-green-100",
      resources: [
        { title: "Neural Networks Explained", description: "Interactive video tutorial", type: "Video", size: "125 MB" },
        { title: "Angular Components Deep Dive", description: "Component architecture tutorial", type: "Video", size: "89 MB" },
        { title: "Team Communication Skills", description: "Soft skills development", type: "Video", size: "67 MB" },
      ]
    },
    {
      title: "Tools & Templates",
      icon: "fas fa-tools",
      iconColor: "text-purple-600",
      bgColor: "bg-purple-100",
      resources: [
        { title: "Project Planning Template", description: "Structured project planning", type: "Template", size: "45 KB" },
        { title: "Code Review Checklist", description: "Quality assurance guidelines", type: "Checklist", size: "28 KB" },
        { title: "Development Environment Setup", description: "Quick setup guide", type: "Guide", size: "156 KB" },
      ]
    },
    {
      title: "Reference Guides",
      icon: "fas fa-bookmark",
      iconColor: "text-orange-600",
      bgColor: "bg-orange-100",
      resources: [
        { title: "API Documentation", description: "Complete API reference", type: "Documentation", size: "2.1 MB" },
        { title: "Design System Guidelines", description: "UI/UX design standards", type: "Guide", size: "3.2 MB" },
        { title: "Security Best Practices", description: "Application security guide", type: "Guide", size: "1.5 MB" },
      ]
    }
  ];

  return (
    <div className="min-h-screen bg-slate-50 font-inter">
      <TopNav user={user} stats={stats} />
      
      <div className="flex">
        <Sidebar stats={stats} />
        
        <main className="flex-1 p-6">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-slate-900 mb-2">Resource Library</h1>
            <p className="text-slate-600">Access all training materials, guides, and learning resources</p>
          </div>

          {/* Search Section */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200 mb-6">
            <div className="relative">
              <i className="fas fa-search absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400"></i>
              <input 
                type="text" 
                placeholder="Search resources, guides, videos..." 
                className="pl-10 pr-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent w-full"
                value={searchQuery}
                onChange={(e) => handleSearch(e.target.value)}
                data-testid="search-resources"
              />
            </div>

            {searchQuery && (
              <div className="mt-4">
                <h3 className="text-sm font-medium text-slate-700 mb-2">Search Results</h3>
                {searchLoading ? (
                  <div className="space-y-2">
                    {[...Array(3)].map((_, i) => (
                      <div key={i} className="animate-pulse flex items-center space-x-3 p-3 bg-slate-50 rounded-lg">
                        <div className="w-8 h-8 bg-slate-200 rounded"></div>
                        <div className="flex-1">
                          <div className="h-4 bg-slate-200 rounded mb-1"></div>
                          <div className="h-3 bg-slate-200 rounded w-2/3"></div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : searchResults && searchResults.length > 0 ? (
                  <div className="space-y-2">
                    {searchResults.map((resource) => (
                      <div key={resource.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors">
                        <div className="flex items-center space-x-3">
                          <div className={`w-8 h-8 ${resource.iconColor.replace('text-', 'bg-').replace('-600', '-100')} rounded-lg flex items-center justify-center`}>
                            <i className={`${resource.icon} ${resource.iconColor} text-sm`}></i>
                          </div>
                          <div>
                            <p className="font-medium text-slate-900">{resource.title}</p>
                            <p className="text-sm text-slate-600">{resource.description}</p>
                          </div>
                        </div>
                        <button 
                          className="text-primary hover:text-blue-700 font-medium text-sm"
                          data-testid={`access-resource-${resource.id}`}
                        >
                          Access
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-slate-600 text-sm">No resources found matching your search.</p>
                )}
              </div>
            )}
          </div>

          {/* Resource Categories */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {resourceCategories.map((category, index) => (
              <div key={index} className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
                <div className="flex items-center space-x-3 mb-4">
                  <div className={`w-10 h-10 ${category.bgColor} rounded-lg flex items-center justify-center`}>
                    <i className={`${category.icon} ${category.iconColor}`}></i>
                  </div>
                  <h3 className="text-lg font-semibold text-slate-900">{category.title}</h3>
                </div>

                <div className="space-y-3">
                  {category.resources.map((resource, resourceIndex) => (
                    <div key={resourceIndex} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer">
                      <div className="flex-1">
                        <h4 className="font-medium text-slate-900 mb-1">{resource.title}</h4>
                        <p className="text-sm text-slate-600 mb-1">{resource.description}</p>
                        <div className="flex items-center space-x-3 text-xs text-slate-500">
                          <span className="bg-slate-200 px-2 py-1 rounded">{resource.type}</span>
                          <span>{resource.size}</span>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2 ml-4">
                        <button 
                          className="text-slate-400 hover:text-slate-600 transition-colors"
                          data-testid={`download-${resource.title.toLowerCase().replace(/\s+/g, '-')}`}
                        >
                          <i className="fas fa-download"></i>
                        </button>
                        <button 
                          className="text-primary hover:text-blue-700 transition-colors"
                          data-testid={`view-${resource.title.toLowerCase().replace(/\s+/g, '-')}`}
                        >
                          <i className="fas fa-external-link-alt"></i>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <button 
                  className="w-full mt-4 py-2 text-primary font-medium hover:bg-slate-50 rounded-lg transition-colors"
                  data-testid={`view-all-${category.title.toLowerCase().replace(/\s+/g, '-')}`}
                >
                  View All {category.title}
                </button>
              </div>
            ))}
          </div>

          {/* Quick Access Panel */}
          <div className="bg-gradient-to-r from-primary to-blue-600 rounded-xl p-6 text-white mt-6">
            <h3 className="text-xl font-semibold mb-2">Need Help Finding Something?</h3>
            <p className="text-blue-100 mb-4">
              Can't find what you're looking for? Our resource team is here to help you access any materials you need.
            </p>
            <button 
              className="bg-white text-primary px-6 py-2 rounded-lg font-medium hover:bg-blue-50 transition-colors"
              data-testid="request-resource-help"
            >
              Request Resource Help
            </button>
          </div>
        </main>
      </div>
    </div>
  );
}
