// Import React helpers.
import { useCallback, useEffect, useRef, useState } from "react";
// Import form tooling.
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
// Import the API call, the schema and the texts.
import { findMachineByTag } from "../api/machines.api";
import { stationTagSchema } from "../schemas/memberStation.schema";
import { machineGuideText } from "../data/member/machineGuide";

// Own the QR tag form: validate the tag, ask the backend for the exercise and report the result; a tag from the address is looked up once without the form.
export function useStationLookup({ onFound, initialTag } = {}) {
  // Message of the last failed lookup.
  const [message, setMessage] = useState("");
  // True while a lookup request runs.
  const [busy, setBusy] = useState(false);
  // Guard against a second lookup while one is running.
  const busyRef = useRef(false);
  // The tag of the address that was looked up last, so the same tag never runs twice.
  const lastTagRef = useRef("");
  // Tell whether the component is still on screen when an answer arrives.
  const mountedRef = useRef(true);
  // Latest callback, so the lookup does not have to change when the page re-renders.
  const onFoundRef = useRef(onFound);

  // Create the form with zod validation.
  const form = useForm({
    mode: "onTouched",
    resolver: zodResolver(stationTagSchema),
    defaultValues: { tag: "" },
  });
  const { reset } = form;

  // Keep the callback reference current.
  useEffect(() => {
    onFoundRef.current = onFound;
  }, [onFound]);

  // Track whether the component is mounted; strict mode runs the setup and the cleanup twice.
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  // Ask the backend for the exercise of a tag and report the result.
  const lookup = useCallback(
    async (tag) => {
      if (busyRef.current) return;
      busyRef.current = true;
      setBusy(true);
      try {
        const machine = await findMachineByTag(tag);
        if (!mountedRef.current) return;
        setMessage("");
        onFoundRef.current?.(machine);
        reset();
      } catch (error) {
        if (!mountedRef.current || error?.name === "AbortError") return;
        // An unknown tag has its own text; every other failure gets the general one.
        setMessage(
          error?.status === 404
            ? machineGuideText.lookup.notFound
            : machineGuideText.lookup.errorMessage,
        );
      } finally {
        busyRef.current = false;
        if (mountedRef.current) setBusy(false);
      }
    },
    [reset],
  );

  // Look up the tag that came with the address once; a tag that is not valid is ignored silently.
  useEffect(() => {
    const tag = typeof initialTag === "string" ? initialTag.trim() : "";
    if (!tag || lastTagRef.current === tag) return;
    if (!stationTagSchema.safeParse({ tag }).success) return;
    lastTagRef.current = tag;
    lookup(tag);
  }, [initialTag, lookup]);

  // Validate the typed tag and look it up.
  const onSubmit = form.handleSubmit(({ tag }) => lookup(tag));

  // Expose everything the component needs.
  return { form, onSubmit, lookup, message, busy };
}
