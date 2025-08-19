import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  name: text("name").notNull(),
  currentDay: integer("current_day").notNull().default(1),
  progressPercentage: integer("progress_percentage").notNull().default(0),
  streak: integer("streak").notNull().default(0),
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
});

export const trainingModules = pgTable("training_modules", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  description: text("description").notNull(),
  totalDays: integer("total_days").notNull(),
  totalModules: integer("total_modules").notNull(),
  icon: text("icon").notNull(),
  iconColor: text("icon_color").notNull(),
  startDay: integer("start_day"),
  endDay: integer("end_day"),
  orderIndex: integer("order_index").notNull(),
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
});

export const userModuleProgress = pgTable("user_module_progress", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  moduleId: varchar("module_id").references(() => trainingModules.id).notNull(),
  completedModules: integer("completed_modules").notNull().default(0),
  status: text("status").notNull().default("upcoming"), // upcoming, in_progress, completed
  startedAt: timestamp("started_at"),
  completedAt: timestamp("completed_at"),
});

export const trainingDays = pgTable("training_days", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  day: integer("day").notNull(),
  title: text("title").notNull(),
  description: text("description"),
  moduleId: varchar("module_id").references(() => trainingModules.id),
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
});

export const tasks = pgTable("tasks", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  dayId: varchar("day_id").references(() => trainingDays.id).notNull(),
  title: text("title").notNull(),
  duration: text("duration").notNull(),
  type: text("type").notNull(), // video, reading, exercise, quiz
  url: text("url"),
  orderIndex: integer("order_index").notNull(),
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
});

export const userTaskProgress = pgTable("user_task_progress", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  taskId: varchar("task_id").references(() => tasks.id).notNull(),
  completed: boolean("completed").notNull().default(false),
  completedAt: timestamp("completed_at"),
});

export const resources = pgTable("resources", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  description: text("description").notNull(),
  type: text("type").notNull(), // book, video, article, tool
  url: text("url"),
  fileSize: text("file_size"),
  icon: text("icon").notNull(),
  iconColor: text("icon_color").notNull(),
  dayId: varchar("day_id").references(() => trainingDays.id),
  isGeneral: boolean("is_general").notNull().default(false),
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
});

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
});

export const insertTrainingModuleSchema = createInsertSchema(trainingModules).omit({
  id: true,
  createdAt: true,
});

export const insertUserModuleProgressSchema = createInsertSchema(userModuleProgress).omit({
  id: true,
});

export const insertTrainingDaySchema = createInsertSchema(trainingDays).omit({
  id: true,
  createdAt: true,
});

export const insertTaskSchema = createInsertSchema(tasks).omit({
  id: true,
  createdAt: true,
});

export const insertUserTaskProgressSchema = createInsertSchema(userTaskProgress).omit({
  id: true,
});

export const insertResourceSchema = createInsertSchema(resources).omit({
  id: true,
  createdAt: true,
});

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

export type TrainingModule = typeof trainingModules.$inferSelect;
export type InsertTrainingModule = z.infer<typeof insertTrainingModuleSchema>;

export type UserModuleProgress = typeof userModuleProgress.$inferSelect;
export type InsertUserModuleProgress = z.infer<typeof insertUserModuleProgressSchema>;

export type TrainingDay = typeof trainingDays.$inferSelect;
export type InsertTrainingDay = z.infer<typeof insertTrainingDaySchema>;

export type Task = typeof tasks.$inferSelect;
export type InsertTask = z.infer<typeof insertTaskSchema>;

export type UserTaskProgress = typeof userTaskProgress.$inferSelect;
export type InsertUserTaskProgress = z.infer<typeof insertUserTaskProgressSchema>;

export type Resource = typeof resources.$inferSelect;
export type InsertResource = z.infer<typeof insertResourceSchema>;

// Combined types for API responses
export type TrainingModuleWithProgress = TrainingModule & {
  progress?: UserModuleProgress;
  progressPercentage: number;
};

export type TrainingDayWithTasks = TrainingDay & {
  tasks: (Task & { progress?: UserTaskProgress })[];
  resources: Resource[];
  completedTasks: number;
  totalTasks: number;
};

export type UserStats = {
  completed: number;
  total: number;
  inProgress: number;
  streak: number;
  progressPercentage: number;
};
