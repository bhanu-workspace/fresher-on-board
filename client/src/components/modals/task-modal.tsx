import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { TrainingDayWithTasks, Task, UserTaskProgress } from "@shared/types";

interface TaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  userId: string;
}

export default function TaskModal({ isOpen, onClose, userId }: TaskModalProps) {
  const [activeTab, setActiveTab] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: days, isLoading } = useQuery<TrainingDayWithTasks[]>({
    queryKey: ['/api/training-days', userId],
    enabled: isOpen,
  });

  const updateTaskMutation = useMutation({
    mutationFn: async ({ taskId, completed }: { taskId: string; completed: boolean }) => {
      return apiRequest('POST', '/api/task-progress', { userId, taskId, completed });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/training-days'] });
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

  const handleTaskToggle = (taskId: string, currentlyCompleted: boolean) => {
    updateTaskMutation.mutate({ taskId, completed: !currentlyCompleted });
  };

  const getAllTasks = () => {
    if (!days) return [];
    
    const allTasks: Array<Task & { 
      progress?: UserTaskProgress; 
      day: number; 
      dayTitle: string; 
      dayId: string;
    }> = [];
    
    days.forEach(day => {
      day.tasks.forEach(task => {
        allTasks.push({
          ...task,
          day: day.day,
          dayTitle: day.title,
          dayId: day.id
        });
      });
    });
    
    return allTasks;
  };

  const getFilteredTasks = () => {
    const allTasks = getAllTasks();
    
    let filtered = allTasks;

    // Filter by tab
    if (activeTab === "completed") {
      filtered = filtered.filter(task => task.progress?.completed);
    } else if (activeTab === "pending") {
      filtered = filtered.filter(task => !task.progress?.completed);
    } else if (activeTab === "current") {
      filtered = filtered.filter(task => task.day <= 8 && !task.progress?.completed);
    }

    // Filter by search query
    if (searchQuery) {
      filtered = filtered.filter(task => 
        task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        task.dayTitle.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    return filtered.sort((a, b) => a.day - b.day);
  };

  const getTaskStats = () => {
    const allTasks = getAllTasks();
    const completed = allTasks.filter(task => task.progress?.completed).length;
    const total = allTasks.length;
    const pending = total - completed;
    const progressPercentage = total > 0 ? Math.round((completed / total) * 100) : 0;

    return { completed, total, pending, progressPercentage };
  };

  const getTaskTypeIcon = (type: string) => {
    switch (type) {
      case 'video': return 'fas fa-play';
      case 'reading': return 'fas fa-book';
      case 'exercise': return 'fas fa-dumbbell';
      case 'quiz': return 'fas fa-question-circle';
      default: return 'fas fa-tasks';
    }
  };

  const getTaskTypeColor = (type: string) => {
    switch (type) {
      case 'video': return 'text-green-600 bg-green-100';
      case 'reading': return 'text-blue-600 bg-blue-100';
      case 'exercise': return 'text-purple-600 bg-purple-100';
      case 'quiz': return 'text-orange-600 bg-orange-100';
      default: return 'text-slate-600 bg-slate-100';
    }
  };

  const stats = getTaskStats();
  const filteredTasks = getFilteredTasks();

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden flex flex-col" data-testid="task-modal">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold text-slate-900">
            Task Management
          </DialogTitle>
        </DialogHeader>

        {/* Stats Overview */}
        <div className="grid grid-cols-4 gap-4 mb-6">
          <div className="bg-slate-50 p-4 rounded-lg text-center">
            <div className="text-2xl font-bold text-slate-900">{stats.total}</div>
            <div className="text-sm text-slate-600">Total Tasks</div>
          </div>
          <div className="bg-green-50 p-4 rounded-lg text-center">
            <div className="text-2xl font-bold text-green-700">{stats.completed}</div>
            <div className="text-sm text-green-600">Completed</div>
          </div>
          <div className="bg-yellow-50 p-4 rounded-lg text-center">
            <div className="text-2xl font-bold text-yellow-700">{stats.pending}</div>
            <div className="text-sm text-yellow-600">Pending</div>
          </div>
          <div className="bg-blue-50 p-4 rounded-lg text-center">
            <div className="text-2xl font-bold text-blue-700">{stats.progressPercentage}%</div>
            <div className="text-sm text-blue-600">Progress</div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mb-6">
          <div className="flex justify-between text-sm mb-2">
            <span className="text-slate-600">Overall Task Progress</span>
            <span className="font-medium text-slate-900">{stats.progressPercentage}%</span>
          </div>
          <Progress value={stats.progressPercentage} className="h-3" />
        </div>

        {/* Search */}
        <div className="mb-4">
          <div className="relative">
            <i className="fas fa-search absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400"></i>
            <Input
              type="text"
              placeholder="Search tasks..."
              className="pl-10"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              data-testid="task-search"
            />
          </div>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col overflow-hidden">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="all" data-testid="tab-all">
              All Tasks ({stats.total})
            </TabsTrigger>
            <TabsTrigger value="current" data-testid="tab-current">
              Current ({getAllTasks().filter(t => t.day <= 8 && !t.progress?.completed).length})
            </TabsTrigger>
            <TabsTrigger value="completed" data-testid="tab-completed">
              Completed ({stats.completed})
            </TabsTrigger>
            <TabsTrigger value="pending" data-testid="tab-pending">
              Pending ({stats.pending})
            </TabsTrigger>
          </TabsList>

          <div className="flex-1 overflow-y-auto mt-4">
            <TabsContent value={activeTab} className="mt-0">
              {isLoading ? (
                <div className="space-y-3">
                  {[...Array(5)].map((_, i) => (
                    <div key={i} className="animate-pulse border border-slate-200 rounded-lg p-4">
                      <div className="flex items-center space-x-3">
                        <div className="w-5 h-5 bg-slate-200 rounded"></div>
                        <div className="flex-1">
                          <div className="h-4 bg-slate-200 rounded mb-2"></div>
                          <div className="h-3 bg-slate-200 rounded w-1/2"></div>
                        </div>
                        <div className="w-16 h-6 bg-slate-200 rounded"></div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : filteredTasks.length === 0 ? (
                <div className="text-center py-12">
                  <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <i className="fas fa-tasks text-slate-400 text-xl"></i>
                  </div>
                  <h3 className="text-lg font-medium text-slate-900 mb-2">No tasks found</h3>
                  <p className="text-slate-600">
                    {searchQuery 
                      ? "Try adjusting your search criteria" 
                      : "No tasks match the current filter"}
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredTasks.map((task) => {
                    const isCompleted = task.progress?.completed || false;
                    const typeColor = getTaskTypeColor(task.type);
                    
                    return (
                      <div 
                        key={task.id}
                        className={`border rounded-lg p-4 transition-all hover:shadow-sm ${
                          isCompleted 
                            ? 'border-green-200 bg-green-50' 
                            : 'border-slate-200 bg-white hover:border-slate-300'
                        }`}
                      >
                        <div className="flex items-center space-x-4">
                          <button
                            className={`w-5 h-5 border-2 rounded flex items-center justify-center cursor-pointer transition-all ${
                              isCompleted 
                                ? 'border-green-500 bg-green-500' 
                                : 'border-slate-300 hover:border-primary hover:bg-primary'
                            }`}
                            onClick={() => handleTaskToggle(task.id, isCompleted)}
                            disabled={updateTaskMutation.isPending}
                            data-testid={`task-toggle-${task.id}`}
                          >
                            <i className={`fas fa-check text-white text-xs ${
                              isCompleted || 'opacity-0 hover:opacity-100'
                            }`}></i>
                          </button>
                          
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center space-x-3 mb-2">
                              <h4 className={`font-medium truncate ${
                                isCompleted ? 'text-green-800 line-through' : 'text-slate-900'
                              }`}>
                                {task.title}
                              </h4>
                              <Badge variant="secondary" className={`text-xs ${typeColor}`}>
                                <i className={`${getTaskTypeIcon(task.type)} mr-1`}></i>
                                {task.type}
                              </Badge>
                            </div>
                            
                            <div className="flex items-center space-x-4 text-sm text-slate-600">
                              <span className="flex items-center space-x-1">
                                <i className="fas fa-calendar text-xs"></i>
                                <span>Day {task.day}: {task.dayTitle}</span>
                              </span>
                              <span className="flex items-center space-x-1">
                                <i className="fas fa-clock text-xs"></i>
                                <span>{task.duration}</span>
                              </span>
                            </div>
                          </div>
                          
                          <div className="flex items-center space-x-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-slate-600 hover:text-slate-900"
                              data-testid={`task-open-${task.id}`}
                            >
                              <i className="fas fa-external-link-alt text-xs"></i>
                            </Button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </TabsContent>
          </div>
        </Tabs>

        <Separator />

        <div className="flex justify-between items-center">
          <div className="text-sm text-slate-600">
            Showing {filteredTasks.length} of {stats.total} tasks
          </div>
          <div className="flex space-x-3">
            <Button variant="outline" onClick={onClose} data-testid="close-task-modal">
              Close
            </Button>
            <Button 
              className="bg-primary text-white hover:bg-blue-600"
              disabled={stats.pending === 0}
              data-testid="complete-all-current"
            >
              Mark All Current Complete
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
