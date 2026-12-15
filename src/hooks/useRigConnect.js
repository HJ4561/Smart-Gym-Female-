// Import the React helper, form tooling and the router helper.
import { useCallback } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate } from "react-router-dom";
// Import the schema and the route constants.
import { stationTagSchema } from "../schemas/memberStation.schema";
import { MEMBER_ROUTES } from "../constants/routes";

// Own the machine tag form of the dashboard scanner and the opening of the machine guide for a typed or scanned tag.
export function useRigConnect() {
  // Router function used to open the machine guide.
  const navigate = useNavigate();

  // Create the form with zod validation.
  const form = useForm({
    mode: "onTouched",
    resolver: zodResolver(stationTagSchema),
    defaultValues: { tag: "" },
  });

  // Open the machine guide of a tag; the tag is written in capitals.
  const openGuide = useCallback(
    (tag) => {
      navigate(
        `${MEMBER_ROUTES.MACHINE_GUIDE}?qr=${encodeURIComponent(tag.toUpperCase())}`,
      );
    },
    [navigate],
  );

  // Open the machine guide with the typed tag once it is valid, then empty the field.
  const onSubmit = form.handleSubmit(({ tag }) => {
    openGuide(tag);
    form.reset();
  });

  // Expose everything the component needs.
  return { form, onSubmit, openGuide };
}
