// server/routes.dynamic.ts
import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { z } from "zod";
import type {
  Task,
  TrainingDay,
  TrainingModule,
  UserTaskProgress,
} from "@shared/types";

const idParam = z.object({ id: z.string().min(1) });

export async function registerDynamicRoutes(app: Express): Promise<Server> {
  // ------------------------------------------------------------------
  // Health & debug
  // ------------------------------------------------------------------
  app.get("/api/health", (_req, res) => res.json({ ok: true }));

  // Debug: list registered routes (remove in prod)
  app.get("/__routes", (_req, res) => {
    // @ts-ignore
    const stack = app._router?.stack || [];
    const routes = stack
      .filter((l: any) => l.route)
      .map((l: any) => ({
        method: Object.keys(l.route.methods)[0]?.toUpperCase(),
        path: l.route.path,
      }));
    res.json(routes);
  });

  // ------------------------------------------------------------------
  // Users
  // ------------------------------------------------------------------
  app.get("/api/user/:id", async (req, res) => {
    try {
      const { id } = idParam.parse(req.params);
      const user = await storage.getUser(id);
      if (!user) return res.status(404).json({ message: "User not found" });
      res.json(user);
    } catch (e) {
      console.error("GET /api/user/:id error:", e);
      res.status(500).json({ message: "Failed to load user" });
    }
  });

  app.get("/api/user-stats/:id", async (req, res) => {
    try {
      const { id } = idParam.parse(req.params);
      const stats = await storage.getUserStats(id);
      res.json(stats);
    } catch (e) {
      console.error("GET /api/user-stats/:id error:", e);
      res.status(500).json({ message: "Failed to load user stats" });
    }
  });

  // Optional convenience endpoints (for seeding/dev)
  app.post("/api/users", async (req, res) => {
    try {
      const { username, password, name } = req.body || {};
      if (!username || !password || !name) {
        return res
          .status(400)
          .json({ message: "username, password, name are required" });
      }
      const user = await storage.createUser({
        username,
        password,
        name,
        currentDay: 1,
        progressPercentage: 0,
        streak: 0,
      });
      res.json(user);
    } catch (e) {
      console.error("POST /api/users error:", e);
      res.status(500).json({ message: "Failed to create user" });
    }
  });

  app.get("/api/users", async (_req, res) => {
    try {
      // Only returns if your storage exposes getAllUsers; otherwise 501
      const maybe = (storage as any).getAllUsers;
      if (!maybe) return res.status(501).json({ message: "Not implemented" });
      const users = await maybe.call(storage);
      res.json(users);
    } catch (e) {
      console.error("GET /api/users error:", e);
      res.status(500).json({ message: "Failed to list users" });
    }
  });

  // ------------------------------------------------------------------
  // Training Modules
  // ------------------------------------------------------------------
  app.get("/api/modules", async (_req, res) => {
    try {
      res.json(await storage.getTrainingModules());
    } catch (e) {
      console.error("GET /api/modules error:", e);
      res.status(500).json({ message: "Failed to list modules" });
    }
  });

  app.post("/api/modules", async (req, res) => {
    try {
      res.json(await storage.createTrainingModule(req.body));
    } catch (e) {
      console.error("POST /api/modules error:", e);
      res.status(400).json({ message: "Failed to create module" });
    }
  });

  app.get("/api/modules/:id", async (req, res) => {
    try {
      const { id } = idParam.parse(req.params);
      const doc = await storage.getTrainingModule(id);
      if (!doc) return res.status(404).json({ message: "Not found" });
      res.json(doc);
    } catch (e) {
      console.error("GET /api/modules/:id error:", e);
      res.status(400).json({ message: "Bad request" });
    }
  });

  app.patch("/api/modules/:id", async (req, res) => {
    try {
      const { id } = idParam.parse(req.params);
      await storage.updateTrainingModule(id, req.body);
      res.json({ ok: true });
    } catch (e) {
      console.error("PATCH /api/modules/:id error:", e);
      res.status(400).json({ message: "Failed to update module" });
    }
  });

  app.delete("/api/modules/:id", async (req, res) => {
    try {
      const { id } = idParam.parse(req.params);
      await storage.deleteTrainingModule(id);
      res.json({ ok: true });
    } catch (e) {
      console.error("DELETE /api/modules/:id error:", e);
      res.status(400).json({ message: "Failed to delete module" });
    }
  });

  // Days under a module
  app.get("/api/modules/:id/days", async (req, res) => {
    try {
      const { id } = idParam.parse(req.params);
      res.json(await storage.getTrainingDays(id));
    } catch (e) {
      console.error("GET /api/modules/:id/days error:", e);
      res.status(400).json({ message: "Failed to list days" });
    }
  });

  // ------------------------------------------------------------------
  // Training Days
  // ------------------------------------------------------------------
  app.post("/api/days", async (req, res) => {
    try {
      res.json(await storage.createTrainingDay(req.body));
    } catch (e) {
      console.error("POST /api/days error:", e);
      res.status(400).json({ message: "Failed to create day" });
    }
  });

  app.get("/api/days/:id", async (req, res) => {
    try {
      const { id } = idParam.parse(req.params);
      const d = await storage.getTrainingDay(id);
      if (!d) return res.status(404).json({ message: "Not found" });
      res.json(d);
    } catch (e) {
      console.error("GET /api/days/:id error:", e);
      res.status(400).json({ message: "Failed to get day" });
    }
  });

  app.patch("/api/days/:id", async (req, res) => {
    try {
      const { id } = idParam.parse(req.params);
      await storage.updateTrainingDay(id, req.body);
      res.json({ ok: true });
    } catch (e) {
      console.error("PATCH /api/days/:id error:", e);
      res.status(400).json({ message: "Failed to update day" });
    }
  });

  app.delete("/api/days/:id", async (req, res) => {
    try {
      const { id } = idParam.parse(req.params);
      await storage.deleteTrainingDay(id);
      res.json({ ok: true });
    } catch (e) {
      console.error("DELETE /api/days/:id error:", e);
      res.status(400).json({ message: "Failed to delete day" });
    }
  });

  // ------------------------------------------------------------------
  // Tasks
  // ------------------------------------------------------------------
  app.get("/api/days/:id/tasks", async (req, res) => {
    try {
      const { id } = idParam.parse(req.params);
      res.json(await storage.getTasks(id));
    } catch (e) {
      console.error("GET /api/days/:id/tasks error:", e);
      res.status(400).json({ message: "Failed to list tasks" });
    }
  });

  app.post("/api/tasks", async (req, res) => {
    try {
      res.json(await storage.createTask(req.body));
    } catch (e) {
      console.error("POST /api/tasks error:", e);
      res.status(400).json({ message: "Failed to create task" });
    }
  });

  app.patch("/api/tasks/:id", async (req, res) => {
    try {
      const { id } = idParam.parse(req.params);
      await storage.updateTask(id, req.body);
      res.json({ ok: true });
    } catch (e) {
      console.error("PATCH /api/tasks/:id error:", e);
      res.status(400).json({ message: "Failed to update task" });
    }
  });

  app.delete("/api/tasks/:id", async (req, res) => {
    try {
      const { id } = idParam.parse(req.params);
      await storage.deleteTask(id);
      res.json({ ok: true });
    } catch (e) {
      console.error("DELETE /api/tasks/:id error:", e);
      res.status(400).json({ message: "Failed to delete task" });
    }
  });

  // ------------------------------------------------------------------
  // Resources
  // ------------------------------------------------------------------
  app.get("/api/days/:id/resources", async (req, res) => {
    try {
      const { id } = idParam.parse(req.params);
      res.json(await storage.getResourcesByDay(id));
    } catch (e) {
      console.error("GET /api/days/:id/resources error:", e);
      res.status(400).json({ message: "Failed to list resources" });
    }
  });

  app.post("/api/resources", async (req, res) => {
    try {
      res.json(await storage.createResource(req.body));
    } catch (e) {
      console.error("POST /api/resources error:", e);
      res.status(400).json({ message: "Failed to create resource" });
    }
  });

  app.patch("/api/resources/:id", async (req, res) => {
    try {
      const { id } = idParam.parse(req.params);
      await storage.updateResource(id, req.body);
      res.json({ ok: true });
    } catch (e) {
      console.error("PATCH /api/resources/:id error:", e);
      res.status(400).json({ message: "Failed to update resource" });
    }
  });

  app.delete("/api/resources/:id", async (req, res) => {
    try {
      const { id } = idParam.parse(req.params);
      await storage.deleteResource(id);
      res.json({ ok: true });
    } catch (e) {
      console.error("DELETE /api/resources/:id error:", e);
      res.status(400).json({ message: "Failed to delete resource" });
    }
  });

  // Search (e.g., /api/resources?q=handbook)
  app.get("/api/resources", async (req, res) => {
    try {
      const q = (req.query.q as string) || "";
      if (!q) return res.json([]);
      res.json(await storage.searchResources(q));
    } catch (e) {
      console.error("GET /api/resources?q error:", e);
      res.status(500).json({ message: "Search failed" });
    }
  });

  // ------------------------------------------------------------------
  // Extra: simple stats & modules-with-progress (used by dashboards)
  // ------------------------------------------------------------------
  app.get("/api/stats", async (req, res) => {
    try {
      const userId = (req.query.userId as string) || "";
      if (!userId) return res.status(400).json({ message: "userId required" });
      const stats = await storage.getUserStats(userId);
      res.json(stats);
    } catch (e) {
      console.error("GET /api/stats error:", e);
      res.status(500).json({ message: "Failed to load stats" });
    }
  });

  app.get("/api/modules/with-progress", async (req, res) => {
    try {
      const userId = (req.query.userId as string) || "";
      if (!userId) return res.status(400).json({ message: "userId required" });

      const modules = await storage.getTrainingModules();

      // Load days and tasks grouped
      const daysByModule: Record<string, TrainingDay[]> = {};
      const tasksByDay: Record<string, Task[]> = {};

      for (const m of modules) {
        const days = await storage.getTrainingDays(m.id);
        daysByModule[m.id] = days;
        for (const d of days) {
          tasksByDay[d.id] = await storage.getTasks(d.id);
        }
      }

      // User task progress (query per task since we kept storage minimal)
      const progressMap = new Map<string, UserTaskProgress>();
      for (const dayId in tasksByDay) {
        for (const t of tasksByDay[dayId]) {
          const p = await storage.getUserTaskProgress(userId, t.id);
          if (p) progressMap.set(t.id, p);
        }
      }

      const data = modules.map((m: TrainingModule) => {
        const days = daysByModule[m.id] || [];
        const tasks = days.flatMap((d) => tasksByDay[d.id] || []);
        const totalTasks = tasks.length;
        const completed = tasks.filter(
          (t) => progressMap.get(t.id)?.status === "completed"
        ).length;
        const progress = totalTasks ? Math.round((completed / totalTasks) * 100) : 0;

        return {
          ...m,
          totalDays: days.length,
          totalTasks,
          completedTasks: completed,
          progress,
        };
      });

      res.json(data);
    } catch (e) {
      console.error("GET /api/modules/with-progress error:", e);
      res.status(500).json({ message: "Failed to load modules with progress" });
    }
  });

  // --- Videos ---
app.get("/api/videos", async (req, res) => {
  try {
    const filter: any = {};
    const q = (req.query.q as string) || "";
    const category = (req.query.category as string) || "";
    const level = (req.query.level as string) || "";

    if (category) filter.category = category;
    if (level) filter.level = level;

    const list = await storage.getVideos(filter);
    const data = q
      ? list.filter(v =>
          [v.title, v.description, ...(v.tags || [])]
            .filter(Boolean)
            .some(s => String(s).toLowerCase().includes(q.toLowerCase()))
        )
      : list;

    res.json(data);
  } catch (e) {
    console.error("GET /api/videos error:", e);
    res.status(500).json({ message: "Failed to list videos" });
  }
});

app.post("/api/videos", async (req, res) => {
  try { res.json(await storage.createVideo(req.body)); }
  catch (e) { console.error("POST /api/videos error:", e); res.status(400).json({ message: "Failed to create video" }); }
});

app.get("/api/videos/:id", async (req, res) => {
  try {
    const { id } = idParam.parse(req.params);
    const v = await storage.getVideo(id);
    if (!v) return res.status(404).json({ message: "Not found" });
    res.json(v);
  } catch (e) {
    console.error("GET /api/videos/:id error:", e);
    res.status(400).json({ message: "Failed to get video" });
  }
});

app.patch("/api/videos/:id", async (req, res) => {
  try { const { id } = idParam.parse(req.params); await storage.updateVideo(id, req.body); res.json({ ok: true }); }
  catch (e) { console.error("PATCH /api/videos/:id error:", e); res.status(400).json({ message: "Failed to update video" }); }
});

app.delete("/api/videos/:id", async (req, res) => {
  try { const { id } = idParam.parse(req.params); await storage.deleteVideo(id); res.json({ ok: true }); }
  catch (e) { console.error("DELETE /api/videos/:id error:", e); res.status(400).json({ message: "Failed to delete video" }); }
});

// --- Video progress ---
app.get("/api/video-progress", async (req, res) => {
  try {
    const userId = String(req.query.userId || "");
    const videoId = String(req.query.videoId || "");
    if (!userId || !videoId) return res.status(400).json({ message: "userId and videoId required" });
    const p = await storage.getVideoProgress(userId, videoId);
    res.json(p || null);
  } catch (e) {
    console.error("GET /api/video-progress error:", e);
    res.status(500).json({ message: "Failed to get progress" });
  }
});

app.post("/api/video-progress", async (req, res) => {
  try {
    const { userId, videoId, seconds, completed } = req.body || {};
    if (!userId || !videoId || typeof seconds !== "number")
      return res.status(400).json({ message: "userId, videoId, seconds required" });

    await storage.upsertVideoProgress({ userId, videoId, seconds, completed: !!completed });
    res.json({ ok: true });
  } catch (e) {
    console.error("POST /api/video-progress error:", e);
    res.status(400).json({ message: "Failed to save progress" });
  }
});

// Calendar overview for a user
app.get("/api/calendar/:userId", async (req, res) => {
  try {
    const userId = req.params.userId;
    const data = await storage.getCalendarForUser(userId);
    res.json(data);
  } catch (e) {
    console.error("GET /api/calendar/:userId error:", e);
    res.status(500).json({ message: "Failed to build calendar" });
  }
});

// Calendar summary (banner counters)
app.get("/api/calendar/summary/:userId", async (req, res) => {
  try {
    const userId = req.params.userId;
    const { summary, user } = await storage.getCalendarForUser(userId);
    res.json({ summary, user });
  } catch (e) {
    console.error("GET /api/calendar/summary/:userId error:", e);
    res.status(500).json({ message: "Failed to load summary" });
  }
});

// Today's details (tasks/resources for one day)
app.get("/api/calendar/day/:trainingDayId", async (req, res) => {
  try {
    const { trainingDayId } = req.params;
    const data = await storage.getTodayDetails(trainingDayId);
    res.json(data);
  } catch (e) {
    console.error("GET /api/calendar/day/:trainingDayId error:", e);
    res.status(500).json({ message: "Failed to load day details" });
  }
});

// --- Training modules WITH per-user progress ---
app.get("/api/training-modules/:userId", async (req, res) => {
  try {
    const { userId } = req.params;
    const data = await storage.getTrainingModulesWithProgress(userId);
    res.json(data);
  } catch (e) {
    console.error("GET /api/training-modules/:userId error:", e);
    res.status(500).json({ message: "Failed to load training modules" });
  }
});

// Current day: tasks + resources for a user/dayNumber
app.get("/api/current-day-tasks/:userId/:dayNumber", async (req, res) => {
  try {
    const userId = String(req.params.userId);
    const dayNumber = Number(req.params.dayNumber);

    if (!userId || !Number.isFinite(dayNumber) || dayNumber < 1) {
      return res.status(400).json({ message: "Invalid userId or dayNumber" });
    }

    // make sure we at least have 1..30 day docs
    if ((storage as any).ensureThirtyTrainingDays) {
      await (storage as any).ensureThirtyTrainingDays();
    }

    const dayDoc =
      (storage as any).getTrainingDayByNumber
        ? await (storage as any).getTrainingDayByNumber(dayNumber)
        : null;

    if (!dayDoc) {
      // return an empty but valid shape so the UI doesn't break
      return res.json({
        userId,
        dayNumber,
        trainingDayId: null,
        title: `Day ${dayNumber}`,
        tasks: [],
        resources: [],
      });
    }

    // Your existing helpers likely expect the day id
    const dayId = dayDoc.id || dayDoc._id?.toString?.() || "";

    const tasks = await storage.getTasks(dayId);                // existing method
    const resources = await storage.getResourcesByDay(dayId);   // existing method

    res.json({
      userId,
      dayNumber,
      trainingDayId: dayId,
      title: dayDoc.title || `Day ${dayNumber}`,
      tasks,
      resources,
    });
  } catch (e) {
    console.error("GET /api/current-day-tasks/:userId/:dayNumber error:", e);
    res.status(500).json({ message: "Failed to load current day tasks" });
  }
});


  // ------------------------------------------------------------------
  // Done
  // ------------------------------------------------------------------
  const httpServer = createServer(app);
  return httpServer;
}
