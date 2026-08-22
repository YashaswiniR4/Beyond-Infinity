const STORAGE_KEY = "reliefmesh_pending_reports";

export function saveReportOffline(report) {
    const existingReports = getPendingReports();

    existingReports.push(report);

    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(existingReports)
    );
}

export function getPendingReports() {
    const storedReports = localStorage.getItem(STORAGE_KEY);

    return storedReports ? JSON.parse(storedReports) : [];
}

export function removeReport(reportId) {
    const reports = getPendingReports();

    const remainingReports = reports.filter(
        report => report.id !== reportId
    );

    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(remainingReports)
    );
}