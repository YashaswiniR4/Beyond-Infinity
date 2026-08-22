import { addToQueue, getQueue } from "./reportQueue.js";
import { syncPendingReports } from "./syncManager.js";

const testReport = {
    id: crypto.randomUUID(),
    location: "Area A",
    need: "food",
    quantity: 50,
    people_affected: 100,
    urgency: "high",
    createdAt: new Date().toISOString()
};

addToQueue(testReport);

console.log("Report added to offline queue:");
console.log(getQueue());

syncPendingReports();