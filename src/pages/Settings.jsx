
import { useState } from "react";

import {
  isNotificationSupported,
  getNotificationPermission,
  requestNotificationPermission,
  sendNotification
} from "../services/notificationService";

function Settings() {
  const [permission, setPermission] = useState(
    getNotificationPermission()
  );

  const [message, setMessage] = useState("");

  const [remindersEnabled, setRemindersEnabled] = useState(() => {
    return localStorage.getItem("studyflow_reminders_enabled") !== "false";
  });

  const [reminderMinutes, setReminderMinutes] = useState(() => {
    return Number(
      localStorage.getItem("studyflow_reminder_minutes") || 10
    );
  });

  const supported = isNotificationSupported();

  async function handleEnableNotifications() {
    const result = await requestNotificationPermission();

    setPermission(result);

    if (result === "granted") {
      setMessage("Notifications enabled successfully!");
    } else if (result === "denied") {
      setMessage("Notifications are blocked in browser settings.");
    } else {
      setMessage("Notification permission was not granted.");
    }
  }

  function handleTestNotification() {
    const success = sendNotification(
      "StudyFlow 📚",
      "Your notification system is working!"
    );

    setMessage(
      success
        ? "Test notification sent!"
        : "Please enable notifications first."
    );
  }

  function handleReminderToggle(value) {
    setRemindersEnabled(value);

    localStorage.setItem(
      "studyflow_reminders_enabled",
      String(value)
    );
  }

  function handleReminderTime(value) {
    const minutes = Number(value);

    setReminderMinutes(minutes);

    localStorage.setItem(
      "studyflow_reminder_minutes",
      String(minutes)
    );
  }

  return (
    <div className="settings-page">
      <div className="settings-header">
        <h1>Settings</h1>
        <p>Manage your application preferences.</p>
      </div>

      <div className="settings-card">
        <h2>Notification Settings</h2>

        <p>
          Manage your study reminders and browser notifications.
        </p>

        <div className="notification-status">
          <span>Permission status:</span>

          <strong>
            {!supported
              ? "Unsupported"
              : permission === "granted"
              ? "Enabled"
              : permission === "denied"
              ? "Blocked"
              : "Not enabled"}
          </strong>
        </div>

        <div className="notification-actions">
          <button
            type="button"
            onClick={handleEnableNotifications}
            disabled={!supported || permission === "granted"}
          >
            Enable Notifications
          </button>

          <button
            type="button"
            onClick={handleTestNotification}
            disabled={!supported || permission !== "granted"}
          >
            Send Test Notification
          </button>
        </div>

        <hr />

        <h3>Task Reminders</h3>

        <label className="reminder-toggle">
          <input
            type="checkbox"
            checked={remindersEnabled}
            onChange={(e) =>
              handleReminderToggle(e.target.checked)
            }
          />

          Enable automatic task reminders
        </label>

        <div className="reminder-time">
          <label htmlFor="reminderMinutes">
            Remind me before a task:
          </label>

          <select
            id="reminderMinutes"
            value={reminderMinutes}
            onChange={(e) =>
              handleReminderTime(e.target.value)
            }
          >
            <option value={5}>5 minutes</option>
            <option value={10}>10 minutes</option>
            <option value={15}>15 minutes</option>
          </select>
        </div>

        {message && (
          <p className="notification-message" role="status">
            {message}
          </p>
        )}
      </div>
    </div>
  );
}

export default Settings;
