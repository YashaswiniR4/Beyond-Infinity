import {
    saveReportOffline,
    getPendingReports,
    removeReport
} from "./offlineStorage.js";

export function addToQueue(report) {
    saveReportOffline({
        ...report,
        syncStatus: "PENDING_SYNC"
    });
}

export function getQueue() {
    return getPendingReports();
}

export function markAsSynced(reportId) {
    removeReport(reportId);
}