from rest_framework import serializers

from apps.platform.defaults import DEFAULT_SCRAPER_DEFAULTS, GEMINI_SETTINGS_KEYS, PAGINATION_KEYS, PLAN_CREDIT_KEYS


class PlatformConfigPublicSerializer(serializers.Serializer):
    site_name = serializers.CharField()
    assistant_name = serializers.CharField()
    site_tagline = serializers.CharField()
    logo_url = serializers.CharField(allow_null=True)
    chat_opening_message = serializers.CharField()
    scraper_defaults = serializers.DictField()
    ui_texts = serializers.DictField()
    default_user_credits = serializers.IntegerField()
    plan_credits = serializers.DictField()
    pagination = serializers.DictField()
    updated_at = serializers.CharField(allow_null=True)


class PlatformConfigAdminSerializer(serializers.Serializer):
    site_name = serializers.CharField(max_length=64, required=False)
    assistant_name = serializers.CharField(max_length=64, required=False)
    site_tagline = serializers.CharField(max_length=255, required=False, allow_blank=True)
    chat_opening_message = serializers.CharField(required=False)
    scraper_defaults = serializers.DictField(required=False)
    ui_texts = serializers.DictField(required=False)
    plan_credits = serializers.DictField(required=False)
    pagination = serializers.DictField(required=False)
    gemini_settings = serializers.DictField(required=False)
    default_user_credits = serializers.IntegerField(required=False, min_value=0)
    remove_logo = serializers.BooleanField(required=False, default=False)

    def validate_pagination(self, value):
        from apps.platform.defaults import DEFAULT_PAGINATION

        merged = {**DEFAULT_PAGINATION, **value}
        unknown = set(value.keys()) - set(PAGINATION_KEYS)
        if unknown:
            raise serializers.ValidationError(f"Unknown pagination keys: {', '.join(sorted(unknown))}")
        for key in PAGINATION_KEYS:
            size = int(merged[key])
            if not 1 <= size <= 100:
                raise serializers.ValidationError(f"{key} must be between 1 and 100")
        return {key: int(merged[key]) for key in PAGINATION_KEYS}

    def validate_gemini_settings(self, value):
        from apps.platform.defaults import DEFAULT_GEMINI_SETTINGS

        merged = {**DEFAULT_GEMINI_SETTINGS, **value}
        unknown = set(value.keys()) - set(GEMINI_SETTINGS_KEYS)
        if unknown:
            raise serializers.ValidationError(f"Unknown gemini settings: {', '.join(sorted(unknown))}")
        timeout_retries = int(merged["retry_max_on_timeout"])
        unavailable_retries = int(merged["retry_max_on_503"])
        delay = float(merged["retry_delay_seconds"])
        if not 0 <= timeout_retries <= 10:
            raise serializers.ValidationError("retry_max_on_timeout must be between 0 and 10")
        if not 0 <= unavailable_retries <= 10:
            raise serializers.ValidationError("retry_max_on_503 must be between 0 and 10")
        if not 0 <= delay <= 60:
            raise serializers.ValidationError("retry_delay_seconds must be between 0 and 60")
        return {
            "retry_max_on_timeout": timeout_retries,
            "retry_max_on_503": unavailable_retries,
            "retry_delay_seconds": delay,
        }

    def validate_plan_credits(self, value):
        from apps.platform.defaults import DEFAULT_PLAN_CREDITS

        merged = {**DEFAULT_PLAN_CREDITS, **value}
        unknown = set(value.keys()) - set(PLAN_CREDIT_KEYS)
        if unknown:
            raise serializers.ValidationError(f"Unknown plans: {', '.join(sorted(unknown))}")
        for key in PLAN_CREDIT_KEYS:
            if int(merged[key]) < 0:
                raise serializers.ValidationError(f"{key} credits must be >= 0")
        return {key: int(merged[key]) for key in PLAN_CREDIT_KEYS}

    def validate_scraper_defaults(self, value):
        allowed = set(DEFAULT_SCRAPER_DEFAULTS.keys())
        unknown = set(value.keys()) - allowed
        if unknown:
            raise serializers.ValidationError(f"Unknown scraper defaults: {', '.join(sorted(unknown))}")
        if "match_level" in value and not 1 <= int(value["match_level"]) <= 100:
            raise serializers.ValidationError("match_level must be between 1 and 100")
        if "min_match_score" in value and not 1 <= float(value["min_match_score"]) <= 100:
            raise serializers.ValidationError("min_match_score must be between 1 and 100")
        if "limit" in value and int(value["limit"]) < 1:
            raise serializers.ValidationError("limit must be at least 1")
        if "queries_to_search" in value and not 1 <= int(value["queries_to_search"]) <= 10:
            raise serializers.ValidationError("queries_to_search must be between 1 and 10")
        return value
