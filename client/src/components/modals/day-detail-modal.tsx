import { useQuery } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import type { TrainingDayWithTasks, Resource } from "@shared/types";

interface DayDetailModalProps {
  day: TrainingDayWithTasks | null;
  isOpen: boolean;
  onClose: () => void;
}

export default function DayDetailModal({ day, isOpen, onClose }: DayDetailModalProps) {
  const { data: resources, isLoading: resourcesLoading } = useQuery<Resource[]>({
    queryKey: ['/api/resources', day?.id],
    enabled: !!day?.id && isOpen,
  });

  if (!day) return null;

  const isCompleted = day.day <= 7;
  const isCurrent = day.day === 8;
  const isUpcoming = day.day > 8;

  const getStatusBadge = () => {
    if (isCompleted) return { text: "Completed", class: "bg-green-100 text-green-800" };
    if (isCurrent) return { text: "In Progress", class: "bg-yellow-100 text-yellow-800" };
    return { text: "Upcoming", class: "bg-slate-100 text-slate-600" };
  };

  const status = getStatusBadge();

  const handleResourceDownload = (resource: Resource) => {
    // In a real app, this would handle actual file downloads
    console.log('Downloading resource:', resource.title);
  };

  const handleResourceOpen = (resource: Resource) => {
    // In a real app, this would open the resource
    console.log('Opening resource:', resource.title);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto" data-testid="day-detail-modal">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle className="text-xl font-semibold text-slate-900">
              Day {day.day}: {day.title}
            </DialogTitle>
            <span className={`px-3 py-1 text-sm rounded-full font-medium ${status.class}`}>
              {status.text}
            </span>
          </div>
        </DialogHeader>

        <div className="space-y-6">
          {/* Day Overview */}
          <div className="bg-slate-50 p-4 rounded-lg">
            <h3 className="font-medium text-slate-900 mb-2">Day Overview</h3>
            <p className="text-sm text-slate-600">
              {day.description || `Training activities and learning objectives for ${day.title}`}
            </p>
            <div className="mt-3 flex items-center space-x-4 text-sm text-slate-600">
              <span className="flex items-center space-x-1">
                <i className="fas fa-tasks"></i>
                <span>{day.totalTasks} tasks</span>
              </span>
              {day.completedTasks > 0 && (
                <span className="flex items-center space-x-1">
                  <i className="fas fa-check-circle text-green-600"></i>
                  <span>{day.completedTasks} completed</span>
                </span>
              )}
            </div>
          </div>

          {/* Learning Objectives */}
          <div className="bg-slate-50 p-4 rounded-lg">
            <h3 className="font-medium text-slate-900 mb-3">Learning Objectives</h3>
            <ul className="text-sm text-slate-600 space-y-2">
              {day.day === 8 ? (
                <>
                  <li className="flex items-start space-x-2">
                    <i className="fas fa-circle text-xs text-slate-400 mt-2"></i>
                    <span>Understand the fundamentals of neural networks and deep learning</span>
                  </li>
                  <li className="flex items-start space-x-2">
                    <i className="fas fa-circle text-xs text-slate-400 mt-2"></i>
                    <span>Learn about activation functions and backpropagation algorithms</span>
                  </li>
                  <li className="flex items-start space-x-2">
                    <i className="fas fa-circle text-xs text-slate-400 mt-2"></i>
                    <span>Complete hands-on exercises with TensorFlow and Keras</span>
                  </li>
                  <li className="flex items-start space-x-2">
                    <i className="fas fa-circle text-xs text-slate-400 mt-2"></i>
                    <span>Build and train your first neural network model</span>
                  </li>
                </>
              ) : (
                <>
                  <li className="flex items-start space-x-2">
                    <i className="fas fa-circle text-xs text-slate-400 mt-2"></i>
                    <span>Complete assigned learning materials and exercises</span>
                  </li>
                  <li className="flex items-start space-x-2">
                    <i className="fas fa-circle text-xs text-slate-400 mt-2"></i>
                    <span>Apply theoretical concepts through practical activities</span>
                  </li>
                  <li className="flex items-start space-x-2">
                    <i className="fas fa-circle text-xs text-slate-400 mt-2"></i>
                    <span>Participate in team discussions and knowledge sharing</span>
                  </li>
                </>
              )}
            </ul>
          </div>

          {/* Tasks */}
          {day.tasks.length > 0 && (
            <div className="bg-slate-50 p-4 rounded-lg">
              <h3 className="font-medium text-slate-900 mb-3">Tasks for Today</h3>
              <div className="space-y-3">
                {day.tasks.map((task) => {
                  const isTaskCompleted = task.progress?.completed || false;
                  return (
                    <div 
                      key={task.id}
                      className={`flex items-center justify-between p-3 rounded-lg transition-all ${
                        isTaskCompleted ? 'bg-green-50 border border-green-200' : 'bg-white border border-slate-200'
                      }`}
                    >
                      <div className="flex items-center space-x-3">
                        <div className={`w-4 h-4 rounded-full flex items-center justify-center ${
                          isTaskCompleted ? 'bg-green-500' : 'bg-slate-300'
                        }`}>
                          {isTaskCompleted && <i className="fas fa-check text-white text-xs"></i>}
                        </div>
                        <div>
                          <p className={`text-sm font-medium ${
                            isTaskCompleted ? 'text-green-800 line-through' : 'text-slate-900'
                          }`}>
                            {task.title}
                          </p>
                          <p className={`text-xs ${
                            isTaskCompleted ? 'text-green-600' : 'text-slate-600'
                          }`}>
                            {task.type} • {task.duration}
                          </p>
                        </div>
                      </div>
                      <Button 
                        variant="ghost" 
                        size="sm"
                        className="text-slate-600 hover:text-slate-900"
                        data-testid={`task-link-${task.id}`}
                      >
                        <i className="fas fa-external-link-alt text-xs"></i>
                      </Button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Required Materials */}
          <div className="bg-slate-50 p-4 rounded-lg">
            <h3 className="font-medium text-slate-900 mb-3">Required Materials</h3>
            {resourcesLoading ? (
              <div className="space-y-2">
                {[...Array(2)].map((_, i) => (
                  <div key={i} className="animate-pulse flex items-center justify-between p-3 bg-white rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-slate-200 rounded"></div>
                      <div className="space-y-1">
                        <div className="h-4 bg-slate-200 rounded w-32"></div>
                        <div className="h-3 bg-slate-200 rounded w-24"></div>
                      </div>
                    </div>
                    <div className="w-8 h-6 bg-slate-200 rounded"></div>
                  </div>
                ))}
              </div>
            ) : resources && resources.length > 0 ? (
              <div className="space-y-2">
                {resources.map((resource) => {
                  const bgColorClass = resource.iconColor.replace('text-', 'bg-').replace('-600', '-100');
                  
                  return (
                    <div key={resource.id} className="flex items-center justify-between p-3 bg-white rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div className={`w-8 h-8 ${bgColorClass} rounded-lg flex items-center justify-center`}>
                          <i className={`${resource.icon} ${resource.iconColor} text-sm`}></i>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-slate-900">{resource.title}</p>
                          <p className="text-xs text-slate-600">
                            {resource.type}
                            {resource.fileSize && ` • ${resource.fileSize}`}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        {resource.type === 'book' && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleResourceDownload(resource)}
                            className="text-primary hover:text-blue-700"
                            data-testid={`download-resource-${resource.id}`}
                          >
                            <i className="fas fa-download text-xs"></i>
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleResourceOpen(resource)}
                          className="text-primary hover:text-blue-700"
                          data-testid={`open-resource-${resource.id}`}
                        >
                          <i className="fas fa-external-link-alt text-xs"></i>
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-4">
                <div className="w-12 h-12 bg-slate-200 rounded-full flex items-center justify-center mx-auto mb-2">
                  <i className="fas fa-folder-open text-slate-400"></i>
                </div>
                <p className="text-sm text-slate-600">No materials available for this day</p>
              </div>
            )}
          </div>

          {/* Additional Information */}
          {(isUpcoming || isCurrent) && (
            <div className="bg-blue-50 border border-blue-200 p-4 rounded-lg">
              <div className="flex items-start space-x-3">
                <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center mt-0.5">
                  <i className="fas fa-info text-blue-600 text-xs"></i>
                </div>
                <div>
                  <h4 className="font-medium text-blue-900 mb-1">
                    {isCurrent ? "Today's Focus" : "Preparation Tips"}
                  </h4>
                  <p className="text-sm text-blue-800">
                    {isCurrent 
                      ? "Focus on understanding the core concepts and don't hesitate to ask questions during the learning sessions."
                      : "Review previous materials and ensure you have completed all prerequisite tasks before starting this day."
                    }
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        <Separator />

        <div className="flex justify-end space-x-3">
          <Button variant="outline" onClick={onClose} data-testid="close-modal">
            Close
          </Button>
          {isCurrent && (
            <Button className="bg-primary text-white hover:bg-blue-600" data-testid="start-day">
              Continue Learning
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
