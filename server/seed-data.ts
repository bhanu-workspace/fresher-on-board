// server/seed-data.ts
import "dotenv/config";
import { storage } from "./storage";
import type { InsertTrainingModule } from "@shared/types";

function pickModuleIdByDay(
  dayNumber: number,
  modules: Record<string, { id: string; start?: number; end?: number }>
): string {
  // Priority for specific tracks, fallback to soft-skills
  if (dayNumber >= 4 && dayNumber <= 7 && modules.ai) return modules.ai.id;          // AI & ML 4-7
  if (dayNumber >= 12 && dayNumber <= 17 && modules.angular) return modules.angular.id; // Angular 12-17
  if (dayNumber >= 18 && dayNumber <= 22 && modules.js) return modules.js.id;          // JS 18-22
  return modules.soft.id; // Soft Skills covers everything else
}

async function run() {
  console.log("Starting Mongo seed…");

  // 1) Create demo user
  const user = await storage.createUser({
    username: "sarah.johnson",
    password: "hashed_password",
    name: "Sarah Johnson",
    currentDay: 8,
    progressPercentage: 73,
    streak: 7,
  });
  console.log("✅ User:", user.id);

  // 2) Create modules (Mongo version)
  const moduleData: InsertTrainingModule[] = [
    {
      title: "AI & Machine Learning",
      description: "4 days • 12 modules",
      totalDays: 4,
      totalModules: 12,
      icon: "fas fa-brain",
      iconColor: "text-blue-600",
      startDay: 4,
      endDay: 7,
      orderIndex: 1,
      order: 1,
    },
    {
      title: "Angular Framework",
      description: "6 days • 18 modules",
      totalDays: 6,
      totalModules: 18,
      icon: "fab fa-angular",
      iconColor: "text-red-600",
      startDay: 12,
      endDay: 17,
      orderIndex: 2,
      order: 2,
    },
    {
      title: "JavaScript Mastery",
      description: "5 days • 15 modules",
      totalDays: 5,
      totalModules: 15,
      icon: "fab fa-js-square",
      iconColor: "text-yellow-600",
      startDay: 18,
      endDay: 22,
      orderIndex: 3,
      order: 3,
    },
    {
      title: "Soft Skills",
      description: "15 days • 25 modules",
      totalDays: 15,
      totalModules: 25,
      icon: "fas fa-handshake",
      iconColor: "text-green-600",
      startDay: 1,
      endDay: 30,
      orderIndex: 4,
      order: 4,
    },
  ];

  const createdModules = await Promise.all(
    moduleData.map((m) => storage.createTrainingModule(m))
  );
  const modulesByTitle = Object.fromEntries(createdModules.map((m) => [m.title, m]));
  const moduleRefs = {
    ai: modulesByTitle["AI & Machine Learning"],
    angular: modulesByTitle["Angular Framework"],
    js: modulesByTitle["JavaScript Mastery"],
    soft: modulesByTitle["Soft Skills"],
  };
  console.log("✅ Modules:", createdModules.length);

  // 3) Create 30 days and assign to modules based on dayNumber ranges
  const titleForDay = (d: number) => {
    switch (d) {
      case 1: return "Company Introduction";
      case 2: return "Team Setup & Tools";
      case 3: return "Development Environment";
      case 4: return "AI Basics";
      case 5: return "ML Fundamentals";
      case 6: return "Python for AI";
      case 7: return "Data Science Fundamentals";
      case 8: return "Deep Learning Fundamentals";
      case 12: return "Angular Introduction";
      case 23: return "Team Dynamics";
      case 29: return "Final Project";
      case 30: return "Assessment & Graduation";
      default: return `Day ${d}`;
    }
  };

  const dayDocs = [];
  for (let dayNumber = 1; dayNumber <= 30; dayNumber++) {
    const moduleId = pickModuleIdByDay(dayNumber, moduleRefs);
    dayDocs.push(
      storage.createTrainingDay({
        moduleId,
        dayNumber,
        title: titleForDay(dayNumber),
        description: `Training activities for Day ${dayNumber}`,
      })
    );
  }
  const createdDays = await Promise.all(dayDocs);
  console.log("✅ Days:", createdDays.length);

  // 4) Tasks + resources for Day 8
  const day8 = createdDays.find((d) => d.dayNumber === 8);
  if (day8) {
    const tasks = await Promise.all([
      storage.createTask({
        trainingDayId: day8.id,
        title: "Introduction to Neural Networks",
        description: "Video overview of perceptrons, MLPs, and backprop",
        duration: "45 min",
        type: "video",
        url: "#",
        orderIndex: 1,
        order: 1,
      }),
      storage.createTask({
        trainingDayId: day8.id,
        title: "Deep Learning Chapter 1-4",
        description: "Reading assignment",
        duration: "30 min",
        type: "reading",
        url: "#",
        orderIndex: 2,
        order: 2,
      }),
    ]);
    console.log("✅ Tasks (Day 8):", tasks.length);

    const resources = await Promise.all([
      storage.createResource({
        trainingDayId: day8.id,
        title: "Deep Learning Handbook",
        description: "Comprehensive training guide • 2.4 MB",
        url: "#",
        isGeneral: false,
      }),
      storage.createResource({
        trainingDayId: day8.id,
        title: "Neural Networks Video",
        description: "Interactive tutorial • 25 min",
        url: "#",
        isGeneral: false,
      }),
    ]);
    console.log("✅ Resources (Day 8):", resources.length);
  } else {
    console.warn("⚠️ Day 8 not found; skipping tasks/resources");
  }

  console.log("\n🎉 Seed complete. Demo userId:", user.id);
}

run().catch((e) => {
  console.error("❌ Seed error:", e);
  process.exit(1);
});
