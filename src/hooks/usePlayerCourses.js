// Import React helpers.
import { useEffect, useState } from "react";
// Import the API call.
import { getPlayerCourses } from "../api/coursePlayer.api";

// Load the courses of the member for the course switcher of the player.
// The list is loaded again whenever the refresh key changes (the course in the player), and the previous list stays on screen meanwhile so the switcher does not flicker.
// The switcher is an extra: when the request fails the list stays as it was and the player itself is not affected.
export function usePlayerCourses(refreshKey) {
  // Courses of the member, newest answer first.
  const [courses, setCourses] = useState([]);

  // Request the courses and ignore the answer of a request that was cancelled.
  useEffect(() => {
    const controller = new AbortController();
    getPlayerCourses({ signal: controller.signal })
      .then((list) => setCourses(list))
      .catch(() => {});
    return () => controller.abort();
  }, [refreshKey]);

  return courses;
}
