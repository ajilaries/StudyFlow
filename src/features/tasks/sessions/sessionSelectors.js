
import { createSelector } from "@reduxjs/toolkit";

// Get all completed study sessions from Redux
export const selectAllSessions = (state) =>
  state.sessions.sessions;

// Calculate total study time
export const selectTotalStudyTime = createSelector(
  [selectAllSessions],
  (sessions) => {
    return sessions.reduce(
      (total, session) => total + session.durationMs,
      0
    );
  }
);

// Calculate daily study time for the current week
export const selectDailyStudyTime = createSelector(
  [selectAllSessions],
  (sessions) => {
    const today = new Date();
    const weekStart = getStartOfWeek(today);

    return Array.from({ length: 7 }, (_, index) => {
      const date = new Date(weekStart);

      date.setDate(weekStart.getDate() + index);

      const nextDate = new Date(date);
      nextDate.setDate(nextDate.getDate() + 1);

      const durationMs = sessions.reduce(
        (total, session) => {
          const completedDate = new Date(session.completedAt);

          if (
            completedDate >= date &&
            completedDate < nextDate
          ) {
            return total + session.durationMs;
          }

          return total;
        },
        0
      );

      return {
        date: date.toISOString().split("T")[0],
        day: date.toLocaleDateString("en-US", {
          weekday: "short"
        }),
        durationMs
      };
    });
  }
);

// Calculate the beginning of the current week (Monday)
function getStartOfWeek(date) {
  const start = new Date(date);

  const day = start.getDay();
  const difference = day === 0 ? -6 : 1 - day;

  start.setDate(start.getDate() + difference);
  start.setHours(0, 0, 0, 0);

  return start;
}

// Calculate this week's study time
export const selectWeeklyStudyTime = createSelector(
  [selectAllSessions],
  (sessions) => {
    const now = new Date();

    const weekStart = getStartOfWeek(now);
    const nextWeekStart = new Date(weekStart);

    nextWeekStart.setDate(nextWeekStart.getDate() + 7);

    return sessions.reduce((total, session) => {
      const completedDate = new Date(session.completedAt);

      if (
        completedDate >= weekStart &&
        completedDate < nextWeekStart
      ) {
        return total + session.durationMs;
      }

      return total;
    }, 0);
  }
);

// Convert milliseconds into readable study time
export function formatStudyTime(milliseconds) {
  const totalMinutes = Math.floor(milliseconds / 60000);

  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  if (hours === 0) {
    return `${minutes}m`;
  }

  if (minutes === 0) {
    return `${hours}h`;
  }

  return `${hours}h ${minutes}m`;
}
