export function isOnline() {
    return navigator.onLine;
}

export function listenToNetworkChanges(onOnline, onOffline) {
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
}