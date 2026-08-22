import { isOnline, listenToNetworkChanges } from "./networkStatus.js";
import { getQueue, markAsSynced } from "./reportQueue.js";

const API_URL = "http://localhost:5000/api/reports";

export async function syncPendingReports() {
    if (!isOnline()) {
        console.log("Offline. Waiting for connection...");
        return;
    }

    const pendingReports = getQueue();

    if (pendingReports.length === 0) {
        console.log("No reports to sync.");
        return;
    }

    for (const report of pendingReports) {
        try {
            const response = await fetch(API_URL, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(report)
            });

            if (!response.ok) {
                throw new Error(`Server error: ${response.status}`);
            }

            markAsSynced(report.id);

            console.log(`Report ${report.id} synced successfully.`);
        } catch (error) {
            console.error(
                `Failed to sync report ${report.id}:`,
                error.message
            );
        }
    }
}

listenToNetworkChanges(
    () => {
        console.log("Internet connection restored.");
        syncPendingReports();
    },
    () => {
        console.log("Internet connection lost.");
    }
);