import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Get user profile
  app.get("/api/user/:id", async (req, res) => {
    try {
      const user = await storage.getUser(req.params.id);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      res.json(user);
    } catch (error) {
      res.status(500).json({ message: "Failed to get user" });
    }
  });

  // Update user progress
  app.patch("/api/user/:id", async (req, res) => {
    try {
      const updates = req.body;
      const user = await storage.updateUser(req.params.id, updates);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      res.json(user);
    } catch (error) {
      res.status(500).json({ message: "Failed to update user" });
    }
  });

  // Get training modules with progress
  app.get("/api/training-modules/:userId", async (req, res) => {
    try {
      const modules = await storage.getTrainingModulesWithProgress(req.params.userId);
      res.json(modules);
    } catch (error) {
      res.status(500).json({ message: "Failed to get training modules" });
    }
  });

  // Get training days with progress
  app.get("/api/training-days/:userId", async (req, res) => {
    try {
      const days = await storage.getTrainingDaysWithProgress(req.params.userId);
      res.json(days);
    } catch (error) {
      res.status(500).json({ message: "Failed to get training days" });
    }
  });

  // Get specific training day
  app.get("/api/training-day/:day", async (req, res) => {
    try {
      const dayNumber = parseInt(req.params.day);
      const day = await storage.getTrainingDay(dayNumber);
      if (!day) {
        return res.status(404).json({ message: "Training day not found" });
      }
      res.json(day);
    } catch (error) {
      res.status(500).json({ message: "Failed to get training day" });
    }
  });

  // Update task progress
  app.post("/api/task-progress", async (req, res) => {
    try {
      const { userId, taskId, completed } = req.body;
      
      if (!userId || !taskId || typeof completed !== "boolean") {
        return res.status(400).json({ message: "Missing required fields" });
      }

      const progress = await storage.updateTaskProgress(userId, taskId, completed);
      res.json(progress);
    } catch (error) {
      res.status(500).json({ message: "Failed to update task progress" });
    }
  });

  // Get user stats
  app.get("/api/user-stats/:userId", async (req, res) => {
    try {
      const stats = await storage.getUserStats(req.params.userId);
      res.json(stats);
    } catch (error) {
      res.status(500).json({ message: "Failed to get user stats" });
    }
  });

  // Get resources for a day
  app.get("/api/resources/:dayId", async (req, res) => {
    try {
      const resources = await storage.getResourcesByDay(req.params.dayId);
      res.json(resources);
    } catch (error) {
      res.status(500).json({ message: "Failed to get resources" });
    }
  });

  // Get current day tasks with progress
  app.get("/api/current-day-tasks/:userId/:day", async (req, res) => {
    try {
      const userId = req.params.userId;
      const dayNumber = parseInt(req.params.day);
      
      const day = await storage.getTrainingDay(dayNumber);
      if (!day) {
        return res.status(404).json({ message: "Training day not found" });
      }

      const tasksWithProgress = day.tasks.map(async (task) => {
        const progress = await storage.getUserTaskProgress(userId, task.id);
        return { ...task, progress };
      });

      const resolvedTasks = await Promise.all(tasksWithProgress);
      
      res.json({
        day: day,
        tasks: resolvedTasks,
        resources: day.resources
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to get current day tasks" });
    }
  });

  // Search resources
  app.get("/api/search", async (req, res) => {
    try {
      const query = req.query.q as string;
      if (!query) {
        return res.json([]);
      }

      const resources = await storage.getResources();
      const filtered = resources.filter(resource =>
        resource.title.toLowerCase().includes(query.toLowerCase()) ||
        resource.description.toLowerCase().includes(query.toLowerCase())
      );

      res.json(filtered);
    } catch (error) {
      res.status(500).json({ message: "Failed to search resources" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
