import re
import unicodedata

REMOTE_TERMS = frozenset({
    "remoto", "remote", "teletrabajo", "work from home", "wfh",
    "home office", "anywhere", "worldwide", "distributed",
})

_TERM_SPLIT_RE = re.compile(r"[,;/|]+")


def _normalize(text: str) -> str:
    """Lowercase, strip accents and collapse whitespace for fuzzy matching."""
    if not text:
        return ""
    folded = unicodedata.normalize("NFKD", text)
    ascii_text = "".join(ch for ch in folded if not unicodedata.combining(ch))
    return " ".join(ascii_text.lower().split())


def _config_terms(value: str) -> list[str]:
    """Splits multi-value config fields into normalized non-empty terms."""
    if not value:
        return []
    return [
        term for part in _TERM_SPLIT_RE.split(value)
        if (term := _normalize(part))
    ]


def _term_in_text(term: str, haystack: str) -> bool:
    if not term or not haystack:
        return False
    if len(term) <= 3:
        return bool(re.search(rf"\b{re.escape(term)}\b", haystack))
    return term in haystack


def _is_remote_term(term: str) -> bool:
    return term in REMOTE_TERMS or "remot" in term


def _remote_match(haystack: str) -> bool:
    return any(_term_in_text(term, haystack) for term in REMOTE_TERMS)


def _match_config_location(config_location: str, haystack: str) -> tuple[float, str]:
    """Returns proximity and the original config label that matched."""
    if not haystack or not config_location.strip():
        return 0.0, ""

    for raw_part in _TERM_SPLIT_RE.split(config_location):
        part = raw_part.strip()
        if not part:
            continue
        term = _normalize(part)
        if _is_remote_term(term):
            if _remote_match(haystack):
                return 0.5, part
            continue
        if _term_in_text(term, haystack):
            return 0.5, part

    return 0.0, ""


def compute_company_area_affinity(*, config_area: str, searchable_text: str) -> float:
    """Returns 0.5 when any configured area term appears in the lead text."""
    haystack = _normalize(searchable_text)
    if not haystack or not config_area.strip():
        return 0.0
    return 0.5 if any(_term_in_text(term, haystack) for term in _config_terms(config_area)) else 0.0


def resolve_lead_location(
    *,
    config_location: str,
    lead_location: str,
    searchable_text: str,
) -> tuple[float, str]:
    """Returns proximity score (0.0|0.5) and the best location label for the lead."""
    explicit = (lead_location or "").strip()
    if explicit:
        proximity, _ = _match_config_location(config_location, _normalize(explicit))
        return proximity, explicit

    proximity, label = _match_config_location(config_location, _normalize(searchable_text))
    return proximity, label


def compute_location_proximity(
    *,
    config_location: str,
    lead_location: str,
    searchable_text: str,
) -> float:
    """Returns 0.5 when the configured location matches the lead location or snippet."""
    proximity, _ = resolve_lead_location(
        config_location=config_location,
        lead_location=lead_location,
        searchable_text=searchable_text,
    )
    return proximity
