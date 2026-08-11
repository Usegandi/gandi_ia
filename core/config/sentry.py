"""
Modular Sentry SDK configuration.
"""
import os
import logging

logger = logging.getLogger(__name__)

def initialize_sentry() -> None:
    """
    Safely initializes Sentry SDK for Django and Celery.
    Gracefully degrades if DSN is missing or sentry-sdk is not installed.
    """
    sentry_dsn = os.getenv('SENTRY_DSN')
    if not sentry_dsn:
        print("[Sentry] DSN is not configured. Exception tracking is disabled.")
        logger.info("Sentry DSN is not configured. Exception tracking is disabled.")
        return

    try:
        import sentry_sdk
        from sentry_sdk.integrations.django import DjangoIntegration
        from sentry_sdk.integrations.celery import CeleryIntegration
    except ImportError:
        print("[Sentry] sentry-sdk is not installed. Exception tracking is disabled.")
        logger.warning("sentry-sdk is not installed. Exception tracking is disabled.")
        return

    try:
        environment = os.getenv('SENTRY_ENVIRONMENT', 'production')
        traces_sample_rate = float(os.getenv('SENTRY_TRACES_SAMPLE_RATE', '0.1'))

        print(f"[Sentry] Initializing Sentry SDK for environment: {environment}...")
        sentry_sdk.init(
            dsn=sentry_dsn,
            environment=environment,
            integrations=[
                DjangoIntegration(),
                CeleryIntegration(),
            ],
            traces_sample_rate=traces_sample_rate,
            send_default_pii=True,  # Associate users with errors
        )
        print(f"[Sentry] SDK successfully initialized for environment: {environment}")
        logger.info(f"Sentry SDK successfully initialized for environment: {environment}")
    except Exception as exc:
        print(f"[Sentry] Error configuring Sentry SDK: {str(exc)}")
        logger.error(f"Error configuring Sentry SDK: {str(exc)}")

