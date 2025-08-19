import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { TrainingDayWithTasks } from "@shared/types";

interface TodaysTasksProps {
  userId: string;
  currentDay: number;
}

export default function TodaysTasks({ userId, currentDay }: TodaysTasksProps) {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: dayData, isLoading } = useQuery<TrainingDayWithTasks>({
    queryKey: ['/api/current-day-tasks', userId, currentDay],
  });

  const updateTaskMutation = useMutation({
    mutationFn: async ({ taskId, completed }: { taskId: string; completed: boolean }) => {
      return apiRequest('POST', '/api/task-progress', { userId, taskId, completed });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/current-day-tasks'] });
      queryClient.invalidateQueries({ queryKey: ['/api/user-stats'] });
      toast({ 
        title: "Task updated!", 
        description: "Your progress has been saved.",
      });
    },
    onError: () => {
      toast({ 
        title: "Error", 
        description: "Failed to update task progress. Please try again.",
        variant: "destructive",
      });
    }
  });

  const handleTaskComplete = (taskId: string, currentlyCompleted: boolean) => {
    updateTaskMutation.mutate({ taskId, completed: !currentlyCompleted });
  };

  if (isLoading) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <div className="animate-pulse">
          <div className="h-6 bg-slate-200 rounded mb-4"></div>
          <div className="space-y-3">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-16 bg-slate-100 rounded-lg"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!dayData) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <h3 className="text-lg font-semibold text-slate-900 mb-4">Today's Tasks - Day {currentDay}</h3>
        <div className="text-center py-8">
          <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-3">
            <i className="fas fa-calendar-times text-slate-400 text-lg"></i>
          </div>
          <p className="text-slate-600">No tasks available for today</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-slate-900">Today's Tasks - Day {currentDay}</h3>
        <span className="px-3 py-1 bg-yellow-100 text-yellow-800 text-sm font-medium rounded-full">
          {dayData.title}
        </span>
      </div>
      
      {dayData.tasks.length === 0 ? (
        <div className="text-center py-8">
          <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-3">
            <i className="fas fa-check-circle text-slate-400 text-lg"></i>
          </div>
          <p className="text-slate-600">All tasks completed for today!</p>
        </div>
      ) : (
        <div className="space-y-3">
          {dayData.tasks.map((task) => {
            const isCompleted = task.progress?.completed || false;
            return (
              <div 
                key={task.id} 
                className={`flex items-center space-x-3 p-3 rounded-lg transition-all ${
                  isCompleted ? 'bg-green-50 border border-green-200' : 'bg-slate-50'
                }`}
              >
                <div className="flex-shrink-0">
                  <button
                    className={`w-5 h-5 border-2 rounded flex items-center justify-center cursor-pointer transition-all ${
                      isCompleted 
                        ? 'border-green-500 bg-green-500' 
                        : 'border-primary hover:bg-primary hover:border-primary'
                    }`}
                    onClick={() => handleTaskComplete(task.id, isCompleted)}
                    disabled={updateTaskMutation.isPending}
                    data-testid={`task-checkbox-${task.id}`}
                  >
                    <i className={`fas fa-check text-white text-xs ${isCompleted || 'opacity-0 hover:opacity-100'}`}></i>
                  </button>
                </div>
                <div className="flex-1">
                  <p className={`text-sm font-medium ${isCompleted ? 'text-green-800 line-through' : 'text-slate-800'}`}>
                    {task.title}
                  </p>
                  <p className={`text-xs ${isCompleted ? 'text-green-600' : 'text-slate-600'}`}>
                    {task.duration}
                  </p>
                </div>
                <i className="fas fa-external-link-alt text-slate-400 text-xs"></i>
              </div>
            );
          })}
        </div>
      )}
      
      <div className="mt-4 pt-4 border-t border-slate-200">
        <button 
          className="w-full bg-primary text-white py-2 px-4 rounded-lg font-medium hover:bg-blue-600 transition-colors"
          data-testid="view-all-tasks"
        >
          View All Tasks
        </button>
      </div>
    </div>
  );
}
