// server/storage.ts (MongoDB Atlas; LAZY env read to avoid import-time crash)
import { MongoClient, Db, Collection } from "mongodb";
import { randomUUID } from "crypto";
import type {
  User, InsertUser,
  TrainingModule, InsertTrainingModule,
  TrainingDay, InsertTrainingDay,
  Task, InsertTask,
  UserTaskProgress, Resource, InsertResource,
  UserModuleProgress, InsertUserModuleProgress,
  TrainingModuleWithProgress, TrainingDayWithTasks, UserStats,
  Video,
  InsertVideo,
  VideoProgress,
  UpsertVideoProgress
} from "@shared/types";

let _client: MongoClient | null = null;
let _db: Db | null = null;

async function getDb(): Promise<Db> {
  if (_db) return _db;
  const uri = process.env.MONGODB_URI;
  const dbName = process.env.MONGODB_DB_NAME || "dynamic_replit";
  if (!uri) {
    throw new Error("MONGODB_URI is required (MongoDB Atlas SRV connection string)");
  }
  _client = new MongoClient(uri);
  await _client.connect();
  _db = _client.db(dbName);
  await Promise.all([
    _db.collection("users").createIndex({ id: 1 }, { unique: true }),
    _db.collection("trainingModules").createIndex({ id: 1 }, { unique: true }),
    _db.collection("trainingDays").createIndex({ id: 1 }, { unique: true }),
    _db.collection("tasks").createIndex({ id: 1 }, { unique: true }),
    _db.collection("resources").createIndex({ id: 1 }, { unique: true }),
  ]);
  return _db;
}

async function col<T = any>(name: string): Promise<Collection<T>> {
  const db = await getDb();
  return db.collection<T>(name);
}

function withId<T extends { id?: string }>(doc: T): T & { id: string } {
  return { id: doc.id ?? randomUUID(), ...doc } as any;
}

export const storage = {
  // Users
  async getUser(id: string): Promise<User | undefined> {
    return (await col<User>("users")).findOne({ id }) ?? undefined;
  },
  async getUserByUsername(username: string): Promise<User | undefined> {
    return (await col<User>("users")).findOne({ username }) ?? undefined;
  },
  async createUser(input: InsertUser): Promise<User> {
    const doc: User = withId<User>({
      ...input,
      currentDay: input.currentDay ?? 1,
      progressPercentage: input.progressPercentage ?? 0,
      streak: input.streak ?? 0,
      createdAt: (input as any).createdAt ?? new Date(),
    } as any);
    await (await col<User>("users")).insertOne(doc as any);
    return doc;
  },
  async updateUser(id: string, patch: Partial<User>): Promise<void> {
    await (await col<User>("users")).updateOne({ id }, { $set: patch });
  },
  async deleteUser(id: string): Promise<void> {
    await (await col<User>("users")).deleteOne({ id });
  },

  // Modules
  async getTrainingModules(): Promise<TrainingModule[]> {
    return (await col<TrainingModule>("trainingModules")).find({}).sort({ order: 1, orderIndex: 1, title: 1 }).toArray();
  },
  async getTrainingModule(id: string): Promise<TrainingModule | undefined> {
    return (await col<TrainingModule>("trainingModules")).findOne({ id }) ?? undefined;
  },
  async createTrainingModule(input: InsertTrainingModule): Promise<TrainingModule> {
    const doc: TrainingModule = withId<TrainingModule>(input as any);
    await (await col<TrainingModule>("trainingModules")).insertOne(doc as any);
    return doc;
  },
  async updateTrainingModule(id: string, patch: Partial<TrainingModule>): Promise<void> {
    await (await col<TrainingModule>("trainingModules")).updateOne({ id }, { $set: patch });
  },
  async deleteTrainingModule(id: string): Promise<void> {
    const daysC = await col<TrainingDay>("trainingDays");
    const tasksC = await col<Task>("tasks");
    const resourcesC = await col<Resource>("resources");
    await (await col<TrainingModule>("trainingModules")).deleteOne({ id });
    const affectedDays = await daysC.find({ moduleId: id }).project<{ id: string }>({ id: 1, _id: 0 }).toArray();
    const dayIds = affectedDays.map(d => d.id);
    if (dayIds.length) {
      await daysC.deleteMany({ moduleId: id });
      await tasksC.deleteMany({ trainingDayId: { $in: dayIds } });
      await resourcesC.deleteMany({ trainingDayId: { $in: dayIds } });
    }
  },

  // Days
  async getTrainingDays(moduleId: string): Promise<TrainingDay[]> {
    return (await col<TrainingDay>("trainingDays")).find({ moduleId }).sort({ dayNumber: 1, title: 1 }).toArray();
  },
  async getTrainingDay(id: any): Promise<TrainingDay | undefined> {
    return (await col<TrainingDay>("trainingDays")).findOne({ id }) ?? undefined;
  },
  async createTrainingDay(input: InsertTrainingDay): Promise<TrainingDay> {
    const doc: TrainingDay = withId<TrainingDay>(input as any);
    await (await col<TrainingDay>("trainingDays")).insertOne(doc as any);
    return doc;
  },
  async updateTrainingDay(id: string, patch: Partial<TrainingDay>): Promise<void> {
    await (await col<TrainingDay>("trainingDays")).updateOne({ id }, { $set: patch });
  },
  async deleteTrainingDay(id: string): Promise<void> {
    await (await col<TrainingDay>("trainingDays")).deleteOne({ id });
    await (await col<Task>("tasks")).deleteMany({ trainingDayId: id });
    await (await col<Resource>("resources")).deleteMany({ trainingDayId: id });
  },

  // Tasks
  async getTasks(trainingDayId: string): Promise<Task[]> {
    return (await col<Task>("tasks")).find({ trainingDayId }).sort({ order: 1, orderIndex: 1, title: 1 }).toArray();
  },
  async createTask(input: InsertTask): Promise<Task> {
    const doc: Task = withId<Task>(input as any);
    await (await col<Task>("tasks")).insertOne(doc as any);
    return doc;
  },
  async updateTask(id: string, patch: Partial<Task>): Promise<void> {
    await (await col<Task>("tasks")).updateOne({ id }, { $set: patch });
  },
  async deleteTask(id: string): Promise<void> {
    await (await col<Task>("tasks")).deleteOne({ id });
    await (await col<UserTaskProgress>("userTaskProgress")).deleteMany({ taskId: id });
  },
  async getUserTaskProgress(userId: string, taskId: string): Promise<UserTaskProgress | undefined> {
    return (await col<UserTaskProgress>("userTaskProgress")).findOne({ userId, taskId }) ?? undefined;
  },
  async updateTaskProgress(userId: string, taskId: string, status: UserTaskProgress["status"]): Promise<void> {
    await (await col<UserTaskProgress>("userTaskProgress")).updateOne(
      { userId, taskId },
      { $set: { status, updatedAt: new Date() }, $setOnInsert: { id: randomUUID(), userId, taskId, createdAt: new Date() } },
      { upsert: true }
    );
  },

  // Resources
  async getResources(): Promise<Resource[]> {
    return (await col<Resource>("resources")).find({}).sort({ createdAt: -1 }).toArray();
  },
  async getResourcesByDay(trainingDayId: string): Promise<Resource[]> {
    return (await col<Resource>("resources")).find({ trainingDayId }).sort({ createdAt: -1 }).toArray();
  },
  async createResource(input: InsertResource): Promise<Resource> {
    const doc: Resource = withId<Resource>({ ...input, createdAt: (input as any).createdAt ?? new Date() } as any);
    await (await col<Resource>("resources")).insertOne(doc as any);
    return doc;
  },
  async updateResource(id: string, patch: Partial<Resource>): Promise<void> {
    await (await col<Resource>("resources")).updateOne({ id }, { $set: patch });
  },
  async deleteResource(id: string): Promise<void> {
    await (await col<Resource>("resources")).deleteOne({ id });
  },

  // Stats (simple)
  async getUserStats(userId: string): Promise<UserStats> {
    const daysC = await col<TrainingDay>("trainingDays");
    const tasksC = await col<Task>("tasks");
    const utpC = await col<UserTaskProgress>("userTaskProgress");
    const totalDays = await daysC.countDocuments();
    const totalTasks = await tasksC.countDocuments();
    const completedTasks = await utpC.countDocuments({ userId, status: "completed" as any });
    return {
      completed: 0,
      total: totalDays,
      inProgress: Math.max(0, totalTasks - completedTasks),
      streak: 0,
      progressPercentage: totalTasks ? Math.round((completedTasks / totalTasks) * 100) : 0,
    };
  },

  // --- Videos ---
  async getVideos(filter: Partial<Video> = {}): Promise<Video[]> {
    const c = await col<Video>("videos");
    return c.find(filter as any).sort({ createdAt: -1 }).toArray();
  },
  async getVideo(id: string): Promise<Video | undefined> {
    const c = await col<Video>("videos");
    const doc = await c.findOne({ id });
    return doc ?? undefined;
  },
  async createVideo(input: InsertVideo): Promise<Video> {
    const c = await col<Video>("videos");
    const doc: Video = withId<Video>({ createdAt: new Date(), source: "youtube", ...input } as any);
    await c.insertOne(doc as any);
    return doc;
  },
  async updateVideo(id: string, patch: Partial<Video>): Promise<void> {
    const c = await col<Video>("videos");
    await c.updateOne({ id }, { $set: patch });
  },
  async deleteVideo(id: string): Promise<void> {
    const c = await col<Video>("videos");
    await c.deleteOne({ id });
  },
  
  // --- Video Progress ---
  async getVideoProgress(userId: string, videoId: string): Promise<VideoProgress | undefined> {
    const c = await col<VideoProgress>("videoProgress");
    const doc = await c.findOne({ userId, videoId });
    return doc ?? undefined;
  },
  async upsertVideoProgress(input: UpsertVideoProgress): Promise<void> {
    const c = await col<VideoProgress>("videoProgress");
    await c.updateOne(
      { userId: input.userId, videoId: input.videoId },
      {
        $set: { seconds: input.seconds, completed: !!input.completed, updatedAt: new Date() },
        $setOnInsert: { id: randomUUID(), userId: input.userId, videoId: input.videoId }
      },
      { upsert: true }
    );
  },

  // Get ALL training days (across modules)
async getAllTrainingDays(): Promise<TrainingDay[]> {
  const c = await col<TrainingDay>("trainingDays");
  return c.find({}).sort({ dayNumber: 1 }).toArray();
},

// Batch: tasks by many trainingDayIds
async getTasksByDayIds(dayIds: string[]): Promise<Task[]> {
  if (!dayIds.length) return [];
  const c = await col<Task>("tasks");
  return c.find({ trainingDayId: { $in: dayIds } as any }).toArray();
},

// Batch: a user's progress for many taskIds
async getUserTaskProgressByTaskIds(userId: string, taskIds: string[]): Promise<UserTaskProgress[]> {
  if (!taskIds.length) return [];
  const c = await col<UserTaskProgress>("userTaskProgress");
  return c.find({ userId, taskId: { $in: taskIds } as any }).toArray();
},

/** Compute calendar status for each day for a given user. */
async getCalendarForUser(userId: string) {
  const user = await this.getUser(userId);
  if (!user) throw new Error("User not found");

  const days = await this.getAllTrainingDays(); // [{id, dayNumber, moduleId, ...}]
  const dayIds = days.map(d => d.id);

  const allTasks = await this.getTasksByDayIds(dayIds); // tasks across all days
  const tasksByDay = new Map<string, Task[]>();
  for (const t of allTasks) {
    const list = tasksByDay.get(t.trainingDayId) || [];
    list.push(t);
    tasksByDay.set(t.trainingDayId, list);
  }
  const allTaskIds = allTasks.map(t => t.id);

  const progress = await this.getUserTaskProgressByTaskIds(userId, allTaskIds);
  const progByTask = new Map(progress.map(p => [p.taskId, p]));

  type DayStatus = "completed" | "in_progress" | "upcoming" | "no_tasks";

  const calendar = days.map(d => {
    const tasks = tasksByDay.get(d.id) || [];
    if (!tasks.length) {
      return {
        dayNumber: d.dayNumber,
        trainingDayId: d.id,
        moduleId: d.moduleId,
        totalTasks: 0,
        completedTasks: 0,
        startedTasks: 0,
        status: "no_tasks" as DayStatus,
      };
    }

    let completed = 0, started = 0;
    for (const t of tasks) {
      const p = progByTask.get(t.id);
      if (!p) continue;
      if (p.status === "completed") completed++;
      else if (p.status === "in_progress" || p.status === "started") started++;
    }

    let status: DayStatus = "upcoming";
    if (completed === tasks.length && tasks.length > 0) status = "completed";
    else if (completed > 0 || started > 0) status = "in_progress";
    else status = "upcoming";

    return {
      dayNumber: d.dayNumber,
      trainingDayId: d.id,
      moduleId: d.moduleId,
      totalTasks: tasks.length,
      completedTasks: completed,
      startedTasks: started,
      status,
    };
  });

  // simple summary numbers
  const completedDays = calendar.filter(c => c.status === "completed").length;
  const inProgressDays = calendar.filter(c => c.status === "in_progress").length;
  const upcomingDays = calendar.filter(c => c.status === "upcoming" || c.status === "no_tasks").length;

  return {
    user: { id: user.id, name: user.name, currentDay: user.currentDay },
    summary: {
      completedDays,
      inProgressDays,
      upcomingDays,
      totalDays: calendar.length,
    },
    days: calendar.sort((a, b) => a.dayNumber - b.dayNumber),
  };
},

/** Convenience: tasks/resources for a single day */
async getTodayDetails(trainingDayId: string) {
  const tasks = await this.getTasks(trainingDayId);
  const resources = await this.getResourcesByDay(trainingDayId);
  return { tasks, resources };
},

// batch helpers (add if you don't have them yet)
async getTrainingDaysByModuleIds(moduleIds: string[]): Promise<TrainingDay[]> {
  if (!moduleIds.length) return [];
  const c = await col<TrainingDay>("trainingDays");
  return c.find({ moduleId: { $in: moduleIds } as any }).toArray();
},


// main function
async getTrainingModulesWithProgress(userId: string): Promise<TrainingModuleWithProgress[]> {
  const modules = await this.getTrainingModules(); // existing list of modules
  if (!modules.length) return [];

  // Load days for all modules in one shot
  const moduleIds = modules.map(m => m.id);
  const days = await this.getTrainingDaysByModuleIds(moduleIds);

  // Map days -> module
  const daysByModule = new Map<string, TrainingDay[]>();
  for (const d of days) {
    const arr = daysByModule.get(d.moduleId!) || [];
    arr.push(d);
    daysByModule.set(d.moduleId!, arr);
  }

  // Load tasks for all days
  const dayIds = days.map(d => d.id);
  const tasks = await this.getTasksByDayIds(dayIds);
  const tasksByDay = new Map<string, Task[]>();
  for (const t of tasks) {
    const arr = tasksByDay.get(t.trainingDayId) || [];
    arr.push(t);
    tasksByDay.set(t.trainingDayId, arr);
  }

  // Progress for this user
  const taskIds = tasks.map(t => t.id);
  const progress = await this.getUserTaskProgressByTaskIds(userId, taskIds);
  const progressByTask = new Map(progress.map(p => [p.taskId, p]));

  // Build response per module
  const result: TrainingModuleWithProgress[] = modules.map((m) => {
    const mDays = (daysByModule.get(m.id) || []).sort((a,b) => a.dayNumber - b.dayNumber);
    const mTasks = mDays.flatMap(d => tasksByDay.get(d.id) || []);
    const totalTasks = mTasks.length;
    const completed = mTasks.filter(t => progressByTask.get(t.id)?.status === "completed").length;
    const inProgress = mTasks.filter(t => {
      const p = progressByTask.get(t.id);
      return p && p.status !== "completed";
    }).length;

    const progressPercentage = totalTasks ? Math.round((completed / totalTasks) * 100) : 0;
    const status =
      completed === totalTasks && totalTasks > 0
        ? "completed"
        : completed > 0 || inProgress > 0
        ? "in_progress"
        : "not_started";

    return {
      ...m,
      // keep your existing fields (title, description, icon, iconColor, startDay, endDay, totalModules, etc.)
      progressPercentage,
      progress: {
        completedModules: completed, // aligns with your UI that reads module.progress?.completedModules
        status, // "completed" | "in_progress" | "not_started"
      },
    } as unknown as TrainingModuleWithProgress;
  });

  return result;
},

// Find a training day by number (supports 'day' or 'dayNumber' fields)
async getTrainingDayByNumber(n: number) {
  const c = await col<any>("trainingDays");
  let doc = await c.findOne({ day: n });
  if (!doc) doc = await c.findOne({ dayNumber: n });
  return doc ?? null;
},

// Create 1..30 day docs if missing (no-op if they exist)
async ensureThirtyTrainingDays() {
  const c = await col<any>("trainingDays");
  const count = await c.countDocuments({});
  if (count >= 30) return; // already there

  const docs = Array.from({ length: 30 }).map((_, i) => {
    const day = i + 1;
    return {
      id: randomUUID(),
      day,                 // keep 'day'
      dayNumber: day,      // also store 'dayNumber'
      title: `Day ${day}`,
      description: `Training activities for Day ${day}`,
      moduleId: null,
      createdAt: new Date(),
    };
  });
  await c.insertMany(docs as any);
}


};


