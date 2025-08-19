import { useQuery } from "@tanstack/react-query";
import type { TrainingModuleWithProgress } from "@shared/types";

interface TrainingModulesProps {
  userId: string;
}

export default function TrainingModules({ userId }: TrainingModulesProps) {
  const { data: modules, isLoading } = useQuery<TrainingModuleWithProgress[]>({
    queryKey: ['/api/training-modules', userId],
  });

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-4 gap-6 mb-8">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="bg-white rounded-xl p-6 shadow-sm border border-slate-200 animate-pulse">
            <div className="flex items-center justify-between mb-4">
              <div className="w-10 h-10 bg-slate-200 rounded-lg"></div>
              <div className="w-16 h-5 bg-slate-200 rounded-full"></div>
            </div>
            <div className="h-4 bg-slate-200 rounded mb-2"></div>
            <div className="h-3 bg-slate-200 rounded mb-4"></div>
            <div className="h-2 bg-slate-200 rounded mb-3"></div>
            <div className="h-3 bg-slate-200 rounded"></div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-4 gap-6 mb-8">
      {modules?.map((module) => (
        <div 
          key={module.id} 
          className="bg-white rounded-xl p-6 shadow-sm border border-slate-200 hover:shadow-md transition-shadow cursor-pointer"
          data-testid={`module-${module.title.toLowerCase().replace(/\s+/g, '-')}`}
        >
          <div className="flex items-center justify-between mb-4">
            <div className={`w-10 h-10 ${module.iconColor.replace('text-', 'bg-').replace('-600', '-100')} rounded-lg flex items-center justify-center`}>
              <i className={`${module.icon} ${module.iconColor}`}></i>
            </div>
            <span className={`px-2 py-1 text-xs rounded-full font-medium ${getStatusBadgeClass(module.progress?.status)}`}>
              {getStatusText(module)}
            </span>
          </div>
          
          <h3 className="font-semibold text-slate-900 mb-2">{module.title}</h3>
          <p className="text-sm text-slate-600 mb-4">{module.description}</p>
          
          <div className="mb-3">
            <div className="flex justify-between text-sm mb-1">
              <span className="text-slate-600">
                {getProgressText(module)}
              </span>
              <span className={`font-medium ${getProgressTextColor(module)}`}>
                {module.progressPercentage}%
              </span>
            </div>
            <div className="w-full bg-slate-200 rounded-full h-2">
              <div 
                className={`h-2 rounded-full transition-all duration-500 ${getProgressBarColor(module)}`}
                style={{ width: `${module.progressPercentage}%` }}
              ></div>
            </div>
          </div>
          
          <p className="text-xs text-slate-500">
            {module.startDay && module.endDay ? `Days ${module.startDay}-${module.endDay}` : 'Throughout program'}
          </p>
        </div>
      ))}
    </div>
  );
}

function getStatusBadgeClass(status?: string) {
  switch (status) {
    case 'completed':
      return 'bg-green-100 text-green-800';
    case 'in_progress':
      return 'bg-yellow-100 text-yellow-800';
    default:
      return 'bg-slate-100 text-slate-600';
  }
}

function getStatusText(module: TrainingModuleWithProgress) {
  if (module.progress?.status === 'completed') return 'Completed';
  if (module.progress?.status === 'in_progress') return 'In Progress';
  return module.startDay ? `Starts Day ${module.startDay}` : 'Available';
}

function getProgressText(module: TrainingModuleWithProgress) {
  if (module.progress?.status === 'completed') return 'All sessions complete';
  if (module.progress?.status === 'in_progress') {
    return `${module.progress.completedModules} of ${module.totalModules} modules complete`;
  }
  return 'Ready to start';
}

function getProgressTextColor(module: TrainingModuleWithProgress) {
  if (module.progress?.status === 'completed') return 'text-green-600';
  if (module.progress?.status === 'in_progress') return 'text-yellow-600';
  return 'text-slate-500';
}

function getProgressBarColor(module: TrainingModuleWithProgress) {
  if (module.progress?.status === 'completed') return 'bg-green-500';
  if (module.progress?.status === 'in_progress') return 'bg-yellow-500';
  return 'bg-slate-300';
}
