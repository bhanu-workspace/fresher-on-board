import "dotenv/config";
import { storage } from "./storage";

async function run() {
  await storage.createVideo({
    title: "Introduction to Neural Networks and Deep Learning",
    description: "From perceptrons to backpropagation.",
    duration: "45:32",
    level: "Beginner",
    category: "AI & ML",
    thumbnailUrl: "https://i.ytimg.com/vi/aircAruvnKk/hqdefault.jpg",
    source: "youtube",
    videoUrl: "https://www.youtube.com/watch?v=aircAruvnKk"
  });
  await storage.createVideo({
    title: "Machine Learning with Python and TensorFlow",
    description: "Build your first ML models with TensorFlow.",
    duration: "1:12:45",
    level: "Intermediate",
    category: "AI & ML",
    thumbnailUrl: "https://i.ytimg.com/vi/tPYj3fFJGjk/hqdefault.jpg",
    source: "youtube",
    videoUrl: "https://www.youtube.com/watch?v=tPYj3fFJGjk"
  });
  await storage.createVideo({
    title: "Angular 17: Complete Developer Guide",
    description: "Signals, standalone components, and more.",
    duration: "2:15:20",
    level: "Intermediate",
    category: "Angular",
    thumbnailUrl: "https://i.ytimg.com/vi/3qBXWUpoPHo/hqdefault.jpg",
    source: "youtube",
    videoUrl: "https://www.youtube.com/watch?v=3qBXWUpoPHo"
  });
  console.log("Seeded videos ✅");
}
run().catch(e => { console.error(e); process.exit(1); });
