"""
Tests for modular AWS CloudWatch logging configuration.
"""
import os
from unittest import mock
from django.test import SimpleTestCase
from config.logging import configure_cloudwatch_logging

class CloudWatchLoggingTest(SimpleTestCase):
    """
    Test suite for verifying modular CloudWatch logging configuration behavior.
    """

    def setUp(self) -> None:
        super().setUp()
        self.original_env = dict(os.environ)

    def tearDown(self) -> None:
        os.environ.clear()
        os.environ.update(self.original_env)
        super().tearDown()

    def get_test_logging_config(self) -> dict:
        """
        Helper to return a fresh sample logging configuration.
        """
        return {
            'version': 1,
            'handlers': {
                'console': {
                    'class': 'logging.StreamHandler',
                }
            },
            'root': {
                'handlers': ['console'],
                'level': 'INFO',
            },
            'loggers': {
                'django': {
                    'handlers': ['console'],
                }
            }
        }

    def test_cloudwatch_disabled_by_default(self) -> None:
        """
        Verify that CloudWatch logging remains disabled by default.
        """
        if 'CLOUDWATCH_LOGGING_ENABLED' in os.environ:
            del os.environ['CLOUDWATCH_LOGGING_ENABLED']
            
        base_config = self.get_test_logging_config()
        updated_config = configure_cloudwatch_logging(base_config, debug=False)
        
        self.assertNotIn('cloudwatch', updated_config['handlers'])
        self.assertNotIn('cloudwatch', updated_config['root']['handlers'])

    def test_cloudwatch_enabled_with_mocks(self) -> None:
        """
        Verify that CloudWatch logging inserts appropriate handlers when enabled.
        """
        os.environ['CLOUDWATCH_LOGGING_ENABLED'] = 'True'
        os.environ['AWS_CLOUDWATCH_ACCESS_KEY_ID'] = 'mock-key'
        os.environ['AWS_CLOUDWATCH_SECRET_ACCESS_KEY'] = 'mock-secret'
        os.environ['AWS_CLOUDWATCH_REGION_NAME'] = 'us-west-2'
        os.environ['AWS_CLOUDWATCH_LOG_GROUP'] = 'test-group'
        os.environ['AWS_CLOUDWATCH_LOG_STREAM'] = 'test-stream'

        mock_boto3 = mock.MagicMock()
        mock_watchtower = mock.MagicMock()

        # Mock imports
        with mock.patch.dict('sys.modules', {'boto3': mock_boto3, 'watchtower': mock_watchtower}):
            base_config = self.get_test_logging_config()
            updated_config = configure_cloudwatch_logging(base_config, debug=False)

            self.assertIn('cloudwatch', updated_config['handlers'])
            cw_handler = updated_config['handlers']['cloudwatch']
            self.assertEqual(cw_handler['class'], 'watchtower.CloudWatchLogHandler')
            self.assertEqual(cw_handler['log_group_name'], 'test-group')
            self.assertEqual(cw_handler['log_stream_name'], 'test-stream')
            
            # Verify handler is appended to root
            self.assertIn('cloudwatch', updated_config['root']['handlers'])
            # Verify handler is appended to other loggers
            self.assertIn('cloudwatch', updated_config['loggers']['django']['handlers'])

    def test_missing_dependencies_graceful_fallback(self) -> None:
        """
        Verify that the application does not crash if dependencies are missing.
        """
        os.environ['CLOUDWATCH_LOGGING_ENABLED'] = 'True'

        # Force ImportError for boto3
        with mock.patch.dict('sys.modules', {'boto3': None}):
            base_config = self.get_test_logging_config()
            updated_config = configure_cloudwatch_logging(base_config, debug=False)
            
            # Should fallback gracefully without modifying configuration or crashing
            self.assertNotIn('cloudwatch', updated_config['handlers'])
