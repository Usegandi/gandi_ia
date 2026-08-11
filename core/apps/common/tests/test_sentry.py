"""
Tests for modular Sentry integration.
"""
import os
from unittest import mock
from django.test import SimpleTestCase
from config.sentry import initialize_sentry

class SentryIntegrationTest(SimpleTestCase):
    """
    Test suite for verifying modular Sentry configuration behavior.
    """

    def setUp(self) -> None:
        super().setUp()
        self.original_env = dict(os.environ)

    def tearDown(self) -> None:
        os.environ.clear()
        os.environ.update(self.original_env)
        super().tearDown()

    def test_sentry_disabled_by_default(self) -> None:
        """
        Verify Sentry is not initialized if SENTRY_DSN is not configured.
        """
        if 'SENTRY_DSN' in os.environ:
            del os.environ['SENTRY_DSN']

        mock_sentry_sdk = mock.MagicMock()
        with mock.patch.dict('sys.modules', {'sentry_sdk': mock_sentry_sdk}):
            initialize_sentry()
            mock_sentry_sdk.init.assert_not_called()

    def test_sentry_enabled_with_mocks(self) -> None:
        """
        Verify Sentry initializes successfully when SENTRY_DSN is set.
        """
        os.environ['SENTRY_DSN'] = 'https://mock@sentry.io/1'
        os.environ['SENTRY_ENVIRONMENT'] = 'testing'
        os.environ['SENTRY_TRACES_SAMPLE_RATE'] = '0.5'

        mock_sentry_sdk = mock.MagicMock()
        mock_django_integration = mock.MagicMock()
        mock_celery_integration = mock.MagicMock()

        # Mock packages
        mock_sys_modules = {
            'sentry_sdk': mock_sentry_sdk,
            'sentry_sdk.integrations.django': mock_django_integration,
            'sentry_sdk.integrations.celery': mock_celery_integration,
        }

        with mock.patch.dict('sys.modules', mock_sys_modules):
            initialize_sentry()
            
            # Verify init is called once
            mock_sentry_sdk.init.assert_called_once()
            
            # Verify passed kwargs
            kwargs = mock_sentry_sdk.init.call_args[1]
            self.assertEqual(kwargs['dsn'], 'https://mock@sentry.io/1')
            self.assertEqual(kwargs['environment'], 'testing')
            self.assertEqual(kwargs['traces_sample_rate'], 0.5)
            self.assertTrue(kwargs['send_default_pii'])

    def test_missing_sentry_sdk_graceful_fallback(self) -> None:
        """
        Verify Sentry initialization fails gracefully when sentry-sdk package is missing.
        """
        os.environ['SENTRY_DSN'] = 'https://mock@sentry.io/1'

        with mock.patch.dict('sys.modules', {'sentry_sdk': None}):
            try:
                initialize_sentry()
            except Exception as exc:
                self.fail(f"initialize_sentry crashed when sentry_sdk was not installed: {str(exc)}")
