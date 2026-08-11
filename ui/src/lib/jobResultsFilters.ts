export type ContactFieldKey = "phone" | "email" | "website";

export type SavedStatusFilter = "" | "saved" | "unsaved";

export interface JobResultsFilters {
  search: string;
  configId: string;
  profileId: string;
  minMatch: string;
  ordering: string;
  contactFields: ContactFieldKey[];
  savedStatus: SavedStatusFilter;
}

export const CONTACT_FIELD_OPTIONS: { key: ContactFieldKey; label: string }[] = [
  { key: "phone", label: "Teléfono" },
  { key: "email", label: "Email" },
  { key: "website", label: "Sitio web" },
];

export const SAVED_STATUS_OPTIONS = [
  { value: "", label: "Todos" },
  { value: "saved", label: "Guardados" },
  { value: "unsaved", label: "Sin guardar" },
];

export const DEFAULT_JOB_RESULTS_FILTERS: JobResultsFilters = {
  search: "",
  configId: "",
  profileId: "",
  minMatch: "",
  ordering: "-match_score",
  contactFields: [],
  savedStatus: "",
};

/** Returns a short label for the contact-fields dropdown trigger. */
export function formatContactFieldsLabel(value: ContactFieldKey[]): string {
  if (value.length === 0) return "Todos";
  if (value.length === CONTACT_FIELD_OPTIONS.length) return "Todos los campos";
  return CONTACT_FIELD_OPTIONS.filter((option) => value.includes(option.key))
    .map((option) => option.label)
    .join(", ");
}

/** Counts active filters (ordering is excluded). */
export function countActiveFilters(filters: JobResultsFilters): number {
  let count = 0;
  if (filters.search.trim()) count++;
  if (filters.configId) count++;
  if (filters.profileId) count++;
  if (filters.minMatch) count++;
  if (filters.contactFields.length > 0) count++;
  if (filters.savedStatus) count++;
  return count;
}

/** Builds query params for the job-results list API. */
export function buildJobResultsParams(
  filters: JobResultsFilters,
  page: number,
  options: { opportunitiesOnly?: boolean } = {}
): URLSearchParams {
  const params = new URLSearchParams();

  if (options.opportunitiesOnly !== undefined) {
    params.append("is_opportunity", options.opportunitiesOnly ? "true" : "false");
  }
  params.append("page", String(page));

  if (filters.search.trim()) {
    params.append("q", filters.search.trim());
  }
  if (filters.configId) {
    params.append("config_id", filters.configId);
  }
  if (filters.profileId) {
    params.append("profile_id", filters.profileId);
  }
  if (filters.minMatch) {
    params.append("min_match", filters.minMatch);
  }
  if (filters.ordering) {
    params.append("ordering", filters.ordering);
  }
  if (filters.contactFields.length > 0) {
    params.append("contact_fields", filters.contactFields.join(","));
  }
  if (filters.savedStatus === "saved") {
    params.append("is_saved", "true");
  } else if (filters.savedStatus === "unsaved") {
    params.append("is_saved", "false");
  }

  return params;
}
