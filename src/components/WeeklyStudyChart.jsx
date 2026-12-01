
import { useSelector } from "react-redux";
import { selectDailyStudyTime } from "../features/tasks/sessions/sessionSelectors";

function WeeklyStudyChart() {
  const dailyStudy = useSelector(selectDailyStudyTime);

  const maxStudyTime = Math.max(
    ...dailyStudy.map((day) => day.durationMs),
    60 * 60 * 1000
  );

  const today = new Date().toDateString();

  function formatHours(milliseconds) {
    const hours = milliseconds / (60 * 60 * 1000);
    return hours === 0 ? "0h" : `${hours.toFixed(1)}h`;
  }

  return (
    <div className="weekly-chart-card">
      <div className="weekly-chart-header">
        <div>
          <h2>Weekly Study Activity</h2>
          <p>Your daily study breakdown</p>
        </div>
      </div>

      <div className="weekly-chart">
        {dailyStudy.map((day) => {
          const percentage =
            (day.durationMs / maxStudyTime) * 100;

          const isToday =
            new Date(day.date + "T00:00:00").toDateString() === today;

          return (
            <div className="chart-column" key={day.date}>
              <span className="chart-hours">
                {formatHours(day.durationMs)}
              </span>

              <div className="chart-bar-container">
                <div
                  className={`chart-bar ${isToday ? "today-bar" : ""}`}
                  style={{ height: `${percentage}%` }}
                />
              </div>

              <span className={isToday ? "today-label" : "chart-day"}>
                {day.day}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default WeeklyStudyChart;
