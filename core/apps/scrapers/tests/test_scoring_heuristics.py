from django.test import SimpleTestCase

from apps.scrapers.services.scoring_heuristics import (
    compute_company_area_affinity,
    compute_location_proximity,
    resolve_lead_location,
)


class ScoringHeuristicsTests(SimpleTestCase):
    def test_company_area_match_is_case_insensitive(self):
        affinity = compute_company_area_affinity(
            config_area="Tech",
            searchable_text="tech company hiring python developers",
        )
        self.assertEqual(affinity, 0.5)

    def test_company_area_no_match(self):
        affinity = compute_company_area_affinity(
            config_area="Ventas",
            searchable_text="tech company hiring python developers",
        )
        self.assertEqual(affinity, 0.0)

    def test_company_area_empty_config(self):
        self.assertEqual(
            compute_company_area_affinity(config_area="", searchable_text="tech role"),
            0.0,
        )

    def test_location_from_explicit_field(self):
        proximity, label = resolve_lead_location(
            config_location="CABA",
            lead_location="Av Corrientes, CABA",
            searchable_text="",
        )
        self.assertEqual(proximity, 0.5)
        self.assertEqual(label, "Av Corrientes, CABA")

    def test_location_inferred_from_snippet(self):
        proximity, label = resolve_lead_location(
            config_location="España",
            lead_location="",
            searchable_text="Remote React developer based in Spain for a startup.",
        )
        self.assertEqual(proximity, 0.0)
        self.assertEqual(label, "")

    def test_location_inferred_with_accent_normalization(self):
        proximity, label = resolve_lead_location(
            config_location="España",
            lead_location="",
            searchable_text="Buscamos desarrollador en españa con experiencia.",
        )
        self.assertEqual(proximity, 0.5)
        self.assertEqual(label, "España")

    def test_remote_location_match(self):
        proximity, label = resolve_lead_location(
            config_location="Remoto",
            lead_location="",
            searchable_text="100% remote React developer opportunity.",
        )
        self.assertEqual(proximity, 0.5)
        self.assertEqual(label, "Remoto")

    def test_location_does_not_match_unrelated_snippet(self):
        proximity = compute_location_proximity(
            config_location="Buenos Aires",
            lead_location="",
            searchable_text="Senior developer role in Berlin, Germany.",
        )
        self.assertEqual(proximity, 0.0)

    def test_location_empty_config_never_inflates(self):
        proximity = compute_location_proximity(
            config_location="",
            lead_location="",
            searchable_text="Developer in Madrid",
        )
        self.assertEqual(proximity, 0.0)
