// Import the HTTP helper, the mapper and the streak goal.
import { apiGet } from "./httpClient";
import { buildDashboardModel } from "../utils/buildDashboardModel";
import { dashboardText } from "../data/member/dashboard";

// Load everything the dashboard shows: totals, the last session snapshot, the next course module and the training log.
export async function getMemberDashboard({ signal } = {}) {
  // All requests start at the same time.
  const dashboardRequest = apiGet("/dashboard/", { signal });
  // The next module and the workout list are optional extras: a failure becomes null, but a cancelled request is passed on.
  const optional = (path) =>
    apiGet(path, { signal }).catch((error) => {
      if (error?.name === "AbortError") throw error;
      return null;
    });
  const nextWorkoutRequest = optional("/catalog/next-workout/");
  const workoutsRequest = optional("/workouts/");

  // The dashboard request is required, so its failure rejects and the page shows its error state.
  const [dashboard, nextWorkout, workouts] = await Promise.all([
    dashboardRequest,
    nextWorkoutRequest,
    workoutsRequest,
  ]);

  // Convert the answers into the model of the page; without a workout list the log uses the recent workouts of the dashboard.
  return buildDashboardModel(dashboard, nextWorkout, {
    goalDays: dashboardText.streakGoalDays,
    workouts,
  });
}
