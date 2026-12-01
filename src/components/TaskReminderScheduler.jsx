
import { useEffect } from "react";
import { useSelector } from "react-redux";

import { selectAllTasks } from "../features/tasks/taskSelectors";

import {
  getNotificationPermission,
  sendNotification
} from "../services/notificationService";

// Convert task date and time into a JavaScript Date
function getTaskDateTime(date, time) {
  if (!date || !time) return null;

  const [year, month, day] = date.split("-").map(Number);

  let hours;
  let minutes;

  // Support formats like 10:30 AM and 10:30
  const twelveHourFormat = time.trim().match(
    /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i
  );

  const twentyFourHourFormat = time.trim().match(
    /^(\d{1,2}):(\d{2})$/
  );

  if (twelveHourFormat) {
    hours = Number(twelveHourFormat[1]);
    minutes = Number(twelveHourFormat[2]);

    const period = twelveHourFormat[3].toUpperCase();

    if (hours < 1 || hours > 12 || minutes > 59) {
      return null;
    }

    if (period === "PM" && hours !== 12) hours += 12;
    if (period === "AM" && hours === 12) hours = 0;

  } else if (twentyFourHourFormat) {
    hours = Number(twentyFourHourFormat[1]);
    minutes = Number(twentyFourHourFormat[2]);

    if (hours > 23 || minutes > 59) return null;

  } else {
    return null;
  }

  return new Date(year, month - 1, day, hours, minutes);
}

function TaskReminderScheduler() {
  const tasks = useSelector(selectAllTasks);

  useEffect(() => {
    function checkTaskReminders() {
      if (getNotificationPermission() !== "granted") {
        return;
      }

      const now = Date.now();

      let sentReminders = [];

      try {
        sentReminders = JSON.parse(
          localStorage.getItem("studyflow_sent_reminders") || "[]"
        );

        if (!Array.isArray(sentReminders)) {
          sentReminders = [];
        }
      } catch {
        sentReminders = [];
      }

      tasks.forEach((task) => {
        if (task.completed) return;

        const dueDate = getTaskDateTime(task.date, task.time);

        if (!dueDate || Number.isNaN(dueDate.getTime())) return;

        const dueTime = dueDate.getTime();

        // Ignore tasks that are already more than one minute overdue
        if (now >= dueTime + 60 * 1000) return;

        const reminderTime = dueTime - 10 * 60 * 1000;

        const taskKey = `${task.id}-${dueTime}`;

        // Ten-minute reminder
        const beforeKey = `${taskKey}-before`;

        if (
          now >= reminderTime &&
          now < dueTime &&
          !sentReminders.includes(beforeKey)
        ) {
          const success = sendNotification(
            "Upcoming Study Task 📚",
            `"${task.title}" is scheduled in 10 minutes.`
          );

          if (success) {
            sentReminders.push(beforeKey);
          }
        }

        // Due-time reminder
        const dueKey = `${taskKey}-due`;

        if (
          now >= dueTime &&
          !sentReminders.includes(dueKey)
        ) {
          const success = sendNotification(
            "Study Task Due! ⏰",
            `"${task.title}" is scheduled now.`
          );

          if (success) {
            sentReminders.push(dueKey);
          }
        }
      });

      try {
        localStorage.setItem(
          "studyflow_sent_reminders",
          JSON.stringify(sentReminders)
        );
      } catch (error) {
        console.error("Could not save reminder history:", error);
      }
    }

    // Check immediately when the component loads
    checkTaskReminders();

    // Check every 15 seconds
    const intervalId = setInterval(
      checkTaskReminders,
      15 * 1000
    );

    return () => clearInterval(intervalId);

  }, [tasks]);

  return null;
}

export default TaskReminderScheduler;
