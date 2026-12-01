export function isNotificationSupported(){
    return "Notification" in window;
}


// Get current notification permission
export function getNotificationPermission() {
  if (!isNotificationSupported()) {
    return "unsupported";
  }

  return Notification.permission;
}

// Request notification permission
export async function requestNotificationPermission() {
  if (!isNotificationSupported()) {
    return "unsupported";
  }

  const permission = await Notification.requestPermission();

  return permission;
}
// Send a browser notification
export function sendNotification(title, message) {
  if (!isNotificationSupported()) {
    return false;
  }

  if (Notification.permission !== "granted") {
    return false;
  }

  new Notification(title, {
    body: message,
    icon: "/vite.svg"
  });

  return true;
}