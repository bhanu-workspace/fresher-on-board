// shared/types.ts (DB-agnostic)
export type User = { id: string; username: string; password: string; name: string; currentDay: number; progressPercentage: number; streak: number; createdAt: Date | string; };
export type InsertUser = Partial<User> & { username: string; password: string; name: string; };

export type TrainingModule = { id: string; title: string; description?: string; order?: number; orderIndex?: number; icon?: string; iconColor?: string; startDay?: number; endDay?: number; totalDays?: number; totalModules?: number; };
export type InsertTrainingModule = Partial<TrainingModule> & { title: string; };

export type TrainingDay = { id: string; moduleId: string; title: string; description?: string; dayNumber?: number; day?: number; };
export type InsertTrainingDay = Partial<TrainingDay> & { moduleId: string; title: string; };

export type Task = { id: string; trainingDayId: string; title: string; description?: string; order?: number; orderIndex?: number; duration?: string; type?: string; url?: string; };
export type InsertTask = Partial<Task> & { trainingDayId: string; title: string; };

export type UserTaskProgress = { id: string; userId: string; taskId: string; status: "not_started" | "in_progress" | "completed"; createdAt?: Date | string; updatedAt?: Date | string; };
export type InsertUserTaskProgress = Partial<UserTaskProgress> & { userId: string; taskId: string; status: UserTaskProgress["status"]; };

export type UserModuleProgress = { id: string; userId: string; moduleId: string; status: "not_started" | "in_progress" | "completed"; progress?: number; updatedAt?: Date | string; };
export type InsertUserModuleProgress = Partial<UserModuleProgress> & { userId: string; moduleId: string; status: UserModuleProgress["status"]; };

export type Resource = { id: string; trainingDayId?: string; title: string; description?: string; url?: string; isGeneral?: boolean; createdAt?: Date | string; };
export type InsertResource = Partial<Resource> & { title: string; };

export type TrainingModuleWithProgress = TrainingModule & { progress?: number; completedDays?: number; totalDays?: number; };
export type TrainingDayWithTasks = TrainingDay & { tasks: (Task & { progress?: UserTaskProgress })[]; resources: Resource[]; completedTasks: number; totalTasks: number; };
export type UserStats = { completed: number; total: number; inProgress: number; streak: number; progressPercentage: number; };

export type Video = {
    id: string;
    title: string;
    description?: string;
    duration?: string;               // "45:32"
    level?: "Beginner" | "Intermediate" | "Advanced";
    category?: string;               // "AI & ML", "Angular", etc.
    tags?: string[];
    thumbnailUrl?: string;
    source?: "youtube" | "mp4";
    videoUrl: string;                // YouTube or mp4 URL
    createdAt?: Date | string;
  };
  export type InsertVideo = Partial<Video> & { title: string; videoUrl: string };
  
  export type VideoProgress = {
    id: string;
    userId: string;
    videoId: string;
    seconds: number;                 // last watched time (in seconds)
    completed?: boolean;
    updatedAt?: Date | string;
  };
  export type UpsertVideoProgress = {
    userId: string;
    videoId: string;
    seconds: number;
    completed?: boolean;
  };
  
