import { isOnline, listenToNetworkChanges } from "./networkStatus.js";
import { getQueue, markAsSynced } from "./reportQueue.js";

const API_URL = "http://10.51.242.7:5000/reports";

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
                body: JSON.stringify({
                    type: "need",
                    item: report.need,
                    quantity: report.quantity,
                    area_name: report.location,
                    lat: report.lat ?? null,
                    lng: report.lng ?? null,
                    reported_by: report.reported_by ?? "Volunteer",
                    synced_offline: true
                })
            });

            if (!response.ok) {
                throw new Error(`Server error: ${response.status}`);
            }

            markAsSynced(report.id);

            console.log(
                `Report ${report.id} synced successfully.`
            );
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