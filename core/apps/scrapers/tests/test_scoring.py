from django.test import SimpleTestCase
from apps.scrapers.services.scoring_service import (
    calculate_lead_score,
    compute_effective_score_threshold,
)

class ScoringServiceTests(SimpleTestCase):
    """
    Unit tests for checking the multi-factorial mathematical scoring logic.
    """

    def test_calculate_perfect_score(self):
        """
        Verify that a perfect match returns 100.0.
        """
        score = calculate_lead_score(
            role_match_coefficient=1.0,
            keyword_intent_density=1.0,
            detected_industry_affinity=1.0,
            company_area_affinity=1.0,
            location_proximity=1.0
        )
        self.assertEqual(score, 100.0)

    def test_calculate_zero_multiplier_score(self):
        """
        Verify that role_match_coefficient of 0.0 results in 0.0 total score.
        """
        score = calculate_lead_score(
            role_match_coefficient=0.0,
            keyword_intent_density=1.0,
            detected_industry_affinity=1.0,
            company_area_affinity=1.0,
            location_proximity=1.0
        )
        self.assertEqual(score, 0.0)

    def test_calculate_weighted_partial_score(self):
        """
        Verify mathematical correctness of weighted parameters:
        Formula: (40 * K + 25 * I + 20 * A + 15 * U) * MR
        Inputs: K=0.5, I=0.8, A=0.6, U=0.2, MR=1.0
        Expected: (40*0.5 + 25*0.8 + 20*0.6 + 15*0.2) * 1.0 = (20 + 20 + 12 + 3) * 1.0 = 55.0
        """
        score = calculate_lead_score(
            role_match_coefficient=1.0,
            keyword_intent_density=0.5,
            detected_industry_affinity=0.8,
            company_area_affinity=0.6,
            location_proximity=0.2
        )
        self.assertEqual(score, 55.0)

    def test_calculate_partial_role_multiplier(self):
        """
        Verify that MR = 0.5 cuts the final score in half.
        Expected: 55.0 * 0.5 = 27.5
        """
        score = calculate_lead_score(
            role_match_coefficient=0.5,
            keyword_intent_density=0.5,
            detected_industry_affinity=0.8,
            company_area_affinity=0.6,
            location_proximity=0.2
        )
        self.assertEqual(score, 27.5)

    def test_bound_checks_max_min(self):
        """
        Verify that the output remains strictly between 1.0 and 100.0 when multiplier > 0.
        """
        # Extremely low values but multiplier is positive
        score_low = calculate_lead_score(
            role_match_coefficient=0.5,
            keyword_intent_density=0.01,
            detected_industry_affinity=0.01,
            company_area_affinity=0.01,
            location_proximity=0.01
        )
        self.assertGreaterEqual(score_low, 1.0)

        # High values check
        score_high = calculate_lead_score(
            role_match_coefficient=1.0,
            keyword_intent_density=1.5,  # Exceeding normal limits
            detected_industry_affinity=1.5,
            company_area_affinity=1.5,
            location_proximity=1.5
        )
        self.assertEqual(score_high, 100.0)

    def test_compute_effective_score_threshold_single_result_uses_min_floor(self):
        threshold = compute_effective_score_threshold(
            scores=[42.0],
            percentile_cutoff=90,
            min_match_score=55.0,
        )
        self.assertEqual(threshold, 55.0)

    def test_compute_effective_score_threshold_batch_uses_higher_of_percentile_and_min(self):
        threshold = compute_effective_score_threshold(
            scores=[40.0, 50.0, 60.0, 70.0, 80.0],
            percentile_cutoff=90,
            min_match_score=55.0,
        )
        self.assertEqual(threshold, 76.0)

    def test_compute_effective_score_threshold_min_floor_wins_over_low_percentile(self):
        threshold = compute_effective_score_threshold(
            scores=[30.0, 40.0, 50.0],
            percentile_cutoff=50,
            min_match_score=55.0,
        )
        self.assertEqual(threshold, 55.0)
