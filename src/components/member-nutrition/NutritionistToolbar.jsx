// Import shared pieces.
import FilterToolbar from "../ui/FilterToolbar";
// Import the texts.
import { nutritionText } from "../../data/member/nutrition";

// Search and filters above the specialist directory: the specialty, the availability and the verified choice; "filters" is the state of the filter hook.
export default function NutritionistToolbar({ filters }) {
  // Read the texts of the toolbar.
  const {
    searchPlaceholder,
    searchLabel,
    specialtyName,
    anySpecialtyLabel,
    availabilityName,
    availabilityOptions,
    verifiedName,
    verifiedOptions,
  } = nutritionText.directory;

  // Render the toolbar; the specialty filter is only useful when the directory names a specialty.
  return (
    <FilterToolbar
      look="member"
      search={{
        value: filters.query,
        onChange: filters.setQuery,
        placeholder: searchPlaceholder,
        label: searchLabel,
      }}
      filters={[
        ...(filters.specialties.length > 0
          ? [
              {
                id: "specialty",
                label: specialtyName,
                value: filters.specialty,
                onChange: filters.setSpecialty,
                options: [
                  { value: "", label: anySpecialtyLabel },
                  ...filters.specialties.map((name) => ({
                    value: name,
                    label: name,
                  })),
                ],
              },
            ]
          : []),
        {
          id: "availability",
          label: availabilityName,
          value: filters.availability,
          onChange: filters.setAvailability,
          options: availabilityOptions,
        },
        {
          id: "verified",
          label: verifiedName,
          value: filters.verified,
          onChange: filters.setVerified,
          options: verifiedOptions,
        },
      ]}
    />
  );
}
