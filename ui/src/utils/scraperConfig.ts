import { ScraperConfigDraft } from "../services/scraperService";

/** Returns true when the scraper form has the minimum fields required to execute. */
export function isScraperConfigReady(config: Partial<ScraperConfigDraft>): boolean {
  if (!config.id) return false;

  const target_entity_type = config.target_entity_type || "JOBS";
  const location = (config.location || "").trim();
  const industries = (config.industries || "").trim();
  const keywordTerms = (config.keywords || "")
    .split(",")
    .map((k) => k.trim())
    .filter(Boolean);

  // All configurations require location, industries, and at least 2 keyword terms
  const baseOk = Boolean(location && industries && keywordTerms.length >= 2);
  if (!baseOk) return false;

  if (target_entity_type === "COMPANIES") {
    return true;
  }
  if (target_entity_type === "PEOPLE") {
    const role = (config.role || "").trim();
    return Boolean(role);
  }
  if (target_entity_type === "PROJECTS" || target_entity_type === "JOBS") {
    return Boolean(config.profile_id);
  }

  return true;
}
