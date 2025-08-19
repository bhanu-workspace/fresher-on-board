import { useQuery } from "@tanstack/react-query";
import type { Resource, TrainingDay } from "@shared/types";

interface QuickResourcesProps {
  userId: string;
  currentDay: number;
}

export default function QuickResources({ userId, currentDay }: QuickResourcesProps) {
  const { data: day } = useQuery<TrainingDay>({
    queryKey: ['/api/training-day', currentDay],
  });

  const { data: resources, isLoading } = useQuery<Resource[]>({
    queryKey: ['/api/resources', day?.id],
    enabled: !!day?.id,
  });

  const handleResourceDownload = (resource: Resource) => {
    // In a real app, this would handle actual file downloads
    console.log('Downloading resource:', resource.title);
  };

  const handleResourceOpen = (resource: Resource) => {
    // In a real app, this would open the resource in a new tab or modal
    console.log('Opening resource:', resource.title);
  };

  if (isLoading) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <div className="animate-pulse">
          <div className="h-6 bg-slate-200 rounded mb-4"></div>
          <div className="space-y-3">
            {[...Array(2)].map((_, i) => (
              <div key={i} className="h-16 bg-slate-100 rounded-lg"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
      <h3 className="text-lg font-semibold text-slate-900 mb-4">Quick Resources</h3>
      <p className="text-sm text-slate-600 mb-4">Essential materials for today's learning</p>
      
      {!resources || resources.length === 0 ? (
        <div className="text-center py-8">
          <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-3">
            <i className="fas fa-folder-open text-slate-400 text-lg"></i>
          </div>
          <p className="text-slate-600">No resources available for today</p>
        </div>
      ) : (
        <div className="space-y-3">
          {resources.map((resource) => {
            const bgColorClass = resource.iconColor.replace('text-', 'bg-').replace('-600', '-50');
            const borderColorClass = resource.iconColor.replace('text-', 'border-').replace('-600', '-200');
            const iconBgClass = resource.iconColor.replace('text-', 'bg-').replace('-600', '-100');
            
            return (
              <div 
                key={resource.id} 
                className={`flex items-center justify-between p-3 ${bgColorClass} border ${borderColorClass} rounded-lg`}
              >
                <div className="flex items-center space-x-3">
                  <div className={`w-8 h-8 ${iconBgClass} rounded-lg flex items-center justify-center`}>
                    <i className={`${resource.icon} ${resource.iconColor} text-sm`}></i>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-800">{resource.title}</p>
                    <p className="text-xs text-slate-600">
                      {resource.description}
                      {resource.fileSize && ` • ${resource.fileSize}`}
                    </p>
                  </div>
                </div>
                <div className="flex space-x-2">
                  {resource.type === 'book' && (
                    <button 
                      className={`${resource.iconColor} hover:opacity-70 transition-opacity`}
                      onClick={() => handleResourceDownload(resource)}
                      data-testid={`download-resource-${resource.id}`}
                    >
                      <i className="fas fa-download"></i>
                    </button>
                  )}
                  <button 
                    className={`${resource.iconColor} hover:opacity-70 transition-opacity`}
                    onClick={() => handleResourceOpen(resource)}
                    data-testid={`open-resource-${resource.id}`}
                  >
                    <i className="fas fa-external-link-alt"></i>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
      
      <div className="mt-4 pt-4 border-t border-slate-200">
        <button 
          className="w-full border border-slate-300 text-slate-700 py-2 px-4 rounded-lg font-medium hover:bg-slate-50 transition-colors"
          data-testid="browse-all-resources"
        >
          Browse All Resources
        </button>
      </div>
    </div>
  );
}
