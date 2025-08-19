import "dotenv/config";
import { storage } from "./storage";

async function run() {
  await storage.ensureThirtyTrainingDays();
  console.log("30 training days ensured ✅");
}
run().catch(e => { console.error(e); process.exit(1); });
