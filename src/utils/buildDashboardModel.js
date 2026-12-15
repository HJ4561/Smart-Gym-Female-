// Number of segments of the progress strip in the streak card.
const STREAK_SEGMENTS = 5;
// Milliseconds in one calendar day, used to count whole days between two calendar dates.
const DAY_MS = 86400000;

// Convert a value into a finite number: numbers pass through, numeric text such as "85.00" is converted, anything else gives the fallback.
export function toNumber(value, fallback = 0) {
  if (typeof value === "number")
    return Number.isFinite(value) ? value : fallback;
  if (typeof value === "string" && value.trim() !== "") {
    const converted = Number(value);
    return Number.isFinite(converted) ? converted : fallback;
  }
  return fallback;
}

// Convert a value into trimmed text; anything that is not a text becomes an empty string.
function toText(value) {
  return typeof value === "string" ? value.trim() : "";
}

// Tell whether a value is a plain object (not null and not a list).
function isPlainObject(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

// Build the local calendar date (YYYY-MM-DD) of a date or a date text.
// The parts are read in the local time zone, so a late evening workout keeps the day the member lived it in.
// Returns null when the value cannot be read as a date.
export function toLocalIsoDate(value) {
  // Only date objects and texts can be read; null would otherwise become the start of 1970.
  if (!(value instanceof Date) && typeof value !== "string") return null;
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

// Build the local clock time (HH:MM) of a date or a date text; returns an empty text when the value cannot be read as a date.
export function toLocalClockTime(value) {
  if (!(value instanceof Date) && typeof value !== "string") return "";
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
}

// Read an optional whole count (exercises or sets of a workout); a missing value stays null so the interface can leave the count out.
function toOptionalCount(value) {
  if (value === null || value === undefined || value === "") return null;
  return Math.max(0, Math.floor(toNumber(value)));
}

// Count the whole calendar days between a local calendar date and today; the result is never below zero.
function countDaysAgo(isoDate, now) {
  const [year, month, day] = isoDate.split("-").map(Number);
  // Compare both dates as UTC midnights so daylight saving changes cannot add or remove an hour.
  const dateUtc = Date.UTC(year, month - 1, day);
  const todayUtc = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.max(0, Math.round((todayUtc - dateUtc) / DAY_MS));
}

// Build the numbers of the streak card from the days in a row and the goal.
export function buildStreak(days, goalDays) {
  // Use whole, non negative days and a goal that can safely be used as a divisor.
  const safeDays = Math.max(0, Math.floor(toNumber(days)));
  const goal = toNumber(goalDays);
  const safeGoal = goal > 0 ? goal : 1;
  // Share of the goal that is reached, limited to one hundred percent.
  const progressPercent = Math.min(
    100,
    Math.round((safeDays / safeGoal) * 100),
  );
  // Filled segments grow with the days, but a running streak always shows at least one.
  const proportional = Math.min(
    STREAK_SEGMENTS,
    Math.floor((safeDays / safeGoal) * STREAK_SEGMENTS),
  );
  const filledSegments = safeDays > 0 ? Math.max(1, proportional) : 0;

  return {
    days: safeDays,
    targetDays: safeGoal,
    progressPercent,
    filledSegments,
    totalSegments: STREAK_SEGMENTS,
  };
}

// Convert the recent workouts of the backend into the rows of the training log.
// Rows without a readable start date are dropped; the order of the backend (newest first) is kept.
export function buildLogs(recentWorkouts, now = new Date()) {
  if (!Array.isArray(recentWorkouts)) return [];

  return recentWorkouts.flatMap((workout, index) => {
    // A row needs a readable local start date.
    const date = toLocalIsoDate(workout?.started_at);
    if (!date) return [];

    // Only the two known statuses are named; every other value becomes "other".
    const rawStatus =
      typeof workout.status === "string"
        ? workout.status.trim().toLowerCase()
        : "";
    const status =
      rawStatus === "completed" || rawStatus === "in_progress"
        ? rawStatus
        : "other";

    return [
      {
        id: workout.id ?? `workout-${index}`,
        name: toText(workout.name) || "Workout",
        date,
        time: toLocalClockTime(workout.started_at),
        daysAgo: countDaysAgo(date, now),
        durationMinutes: toNumber(workout.duration_minutes),
        exercises: toOptionalCount(workout.total_exercises),
        sets: toOptionalCount(workout.total_sets),
        tonnageKg: toNumber(workout.total_tonnage_kg),
        status,
        // A record is flagged only when the backend says so explicitly.
        isPr: workout.is_pr === true,
      },
    ];
  });
}

// Convert the biometric summary of the last finished workout; returns null when there is none.
function buildSession(biometric) {
  if (!isPlainObject(biometric)) return null;
  // Average bar speed and effort are shown as a dash when the backend sends nothing or zero.
  const readOptional = (value) => {
    const number = toNumber(value);
    return number > 0 ? number : null;
  };

  return {
    workoutName: toText(biometric.workout_name),
    completedAt: toText(biometric.completed_at),
    calories: toNumber(biometric.calories),
    durationMinutes: toNumber(biometric.duration_minutes),
    totalSets: toNumber(biometric.total_sets),
    totalReps: toNumber(biometric.total_reps),
    tonnageKg: toNumber(biometric.tonnage_kg),
    avgVelocity: readOptional(biometric.avg_velocity),
    rpeAvg: readOptional(biometric.rpe_avg),
  };
}

// Convert the suggested next module; returns null unless the backend really suggests one.
function buildNextWorkout(nextWorkout) {
  if (nextWorkout?.has_suggestion !== true) return null;
  const moduleTitle = toText(nextWorkout.module?.title);
  if (!moduleTitle) return null;

  return {
    courseId: nextWorkout.course_id ?? null,
    courseTitle: toText(nextWorkout.course_title),
    moduleTitle,
    description: toText(nextWorkout.module?.description),
    durationMinutes: toNumber(nextWorkout.module?.duration_minutes),
  };
}

// Highest number of suggestion cards the dashboard shows.
const MAX_DIRECTIVES = 4;

// Convert the suggestion cards of the dashboard answer; cards without a title are dropped and the list is limited.
// The colour name and the icon name are kept as the backend sends them in lower case; the page decides how to draw them.
function buildDirectives(directives) {
  if (!Array.isArray(directives)) return [];
  return directives
    .flatMap((directive, index) => {
      if (!isPlainObject(directive)) return [];
      const title = toText(directive.title);
      if (!title) return [];
      return [
        {
          id: `directive-${index}`,
          tag: toText(directive.tag),
          tone: toText(directive.tag_color).toLowerCase(),
          icon: toText(directive.icon).toLowerCase(),
          title,
          body: toText(directive.body),
          footer: toText(directive.footer),
          cta: toText(directive.cta),
          link: toText(directive.link),
        },
      ];
    })
    .slice(0, MAX_DIRECTIVES);
}

// Read the name of one exercise of the workout in progress; the backend may nest it inside an exercise object.
function readExerciseName(exercise) {
  return (
    toText(exercise.name) ||
    toText(exercise.exercise?.name) ||
    toText(exercise.exercise_name)
  );
}

// Convert the workout of today when it is still in progress; returns null for every other state or when it has no id.
function buildActiveWorkout(todayWorkout) {
  if (!isPlainObject(todayWorkout)) return null;
  if (toText(todayWorkout.status).toLowerCase() !== "in_progress") return null;
  if (
    todayWorkout.id === undefined ||
    todayWorkout.id === null ||
    todayWorkout.id === ""
  )
    return null;

  // Exercises without a name are dropped; the set count comes from the sets themselves or from the total of the exercise.
  const exercises = (
    Array.isArray(todayWorkout.exercises) ? todayWorkout.exercises : []
  ).flatMap((exercise, index) => {
    if (!isPlainObject(exercise)) return [];
    const name = readExerciseName(exercise);
    if (!name) return [];
    const totalSets = Array.isArray(exercise.sets)
      ? exercise.sets.length
      : toNumber(exercise.total_sets);
    return [{ id: exercise.id ?? `exercise-${index}`, name, totalSets }];
  });

  return {
    id: todayWorkout.id,
    name: toText(todayWorkout.name) || "Workout",
    startedAt: toText(todayWorkout.started_at),
    totalSets: toNumber(todayWorkout.total_sets),
    totalExercises: toNumber(todayWorkout.total_exercises, exercises.length),
    exercises,
  };
}

// Convert the membership summary of the dashboard answer; returns null when the backend sends no readable dates.
// The percentage of the plan that is already used comes from the backend; it is calculated from the day counts only when the backend leaves it out.
function buildMembershipSummary(membership) {
  if (!isPlainObject(membership)) return null;
  const startDate = toText(membership.start_date);
  const expiryDate = toText(membership.expiry_date);
  if (!startDate && !expiryDate) return null;

  const remaining = isPlainObject(membership.time_remaining)
    ? membership.time_remaining
    : {};
  const plan = isPlainObject(membership.plan) ? membership.plan : {};
  const daysLeft = Math.max(
    0,
    toNumber(
      remaining.total_days_remaining,
      toNumber(membership.days_remaining),
    ),
  );
  const planTotalDays = Math.max(0, toNumber(remaining.plan_total_days));
  const calculatedPercent =
    planTotalDays > 0 ? ((planTotalDays - daysLeft) / planTotalDays) * 100 : 0;
  const percentUsed = Math.min(
    100,
    Math.max(
      0,
      Math.round(toNumber(remaining.percent_used, calculatedPercent)),
    ),
  );

  return {
    planName: toText(plan.display_name) || toText(plan.name),
    status: toText(membership.status),
    startDate,
    expiryDate,
    months: Math.max(0, toNumber(remaining.months)),
    days: Math.max(0, toNumber(remaining.days)),
    daysLeft,
    planTotalDays,
    percentUsed,
    expired: remaining.expired === true,
  };
}

// Build the list of workouts for the training log from the full workout list of the member, newest first.
// The list of the backend has no personal record flag, so the flag is taken from the recent workouts of the dashboard answer when the same workout appears there.
function buildLogSource(workouts, recentWorkouts) {
  if (!Array.isArray(workouts)) return recentWorkouts;
  const recordIds = new Set(
    (Array.isArray(recentWorkouts) ? recentWorkouts : [])
      .filter((workout) => isPlainObject(workout) && workout.is_pr === true)
      .map((workout) => workout.id),
  );
  const startOf = (workout) => {
    const time = isPlainObject(workout)
      ? Date.parse(workout.started_at)
      : Number.NaN;
    return Number.isNaN(time) ? Number.NEGATIVE_INFINITY : time;
  };
  return workouts
    .map((workout) =>
      isPlainObject(workout) && recordIds.has(workout.id)
        ? { ...workout, is_pr: true }
        : workout,
    )
    .sort((first, second) => startOf(second) - startOf(first));
}

// Turn the answers of the dashboard, the next-workout and the workout list endpoints into the model of the dashboard page.
// "workouts" is optional: without it the training log falls back to the recent workouts of the dashboard answer.
// The function never throws: missing, null or wrongly typed fields fall back to safe defaults.
export function buildDashboardModel(
  dashboard,
  nextWorkout,
  { goalDays, workouts } = {},
) {
  const stats = isPlainObject(dashboard?.stats) ? dashboard.stats : {};
  const recent = isPlainObject(stats.recent_30d) ? stats.recent_30d : {};
  const streak = buildStreak(stats.current_streak_days, goalDays);

  return {
    streak,
    totals: {
      workouts: toNumber(stats.total_workouts),
      workoutsLast30: toNumber(recent.workouts),
      tonnageKg: toNumber(recent.total_tonnage_kg),
      tonnageAllTimeKg: toNumber(stats.total_tonnage_all_time),
      streakDays: streak.days,
      personalRecords: toNumber(stats.total_prs),
    },
    session: buildSession(dashboard?.biometric),
    nextWorkout: buildNextWorkout(nextWorkout),
    directives: buildDirectives(dashboard?.directives),
    logs: buildLogs(buildLogSource(workouts, dashboard?.recent_workouts)),
    activeWorkout: buildActiveWorkout(dashboard?.today_workout),
    membership: buildMembershipSummary(dashboard?.membership),
  };
}
