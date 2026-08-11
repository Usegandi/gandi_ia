"""
Modular logging configuration for AWS CloudWatch.
"""
import os
import sys
from typing import Dict, Any

def configure_cloudwatch_logging(logging_config: Dict[str, Any], debug: bool) -> Dict[str, Any]:
    """
    Dynamically configures AWS CloudWatch logs via watchtower.
    Automatically enabled in production (when debug is False) and not running tests,
    leveraging the EC2 IAM Instance Profile for secure authentication.
    
    Args:
        logging_config: The existing Django LOGGING dictionary.
        debug: Boolean indicating if Django is running in DEBUG mode.
        
    Returns:
        Dict[str, Any]: The updated logging configuration dictionary.
    """
    # Automatically enable in production and not during testing
    is_testing = 'test' in sys.argv
    cw_enabled = not debug and not is_testing

    # Allow manual override via environment variable if specified
    env_override = os.getenv('CLOUDWATCH_LOGGING_ENABLED')
    if env_override == 'False':
        cw_enabled = False
    elif env_override == 'True':
        cw_enabled = True

    if not cw_enabled:
        print("[CloudWatch Logging] Disabled.")
        return logging_config

    try:
        import boto3
        import botocore.exceptions
    except ImportError:
        print("[CloudWatch Logging] Warning: boto3 or botocore is not installed. CloudWatch logging could not be configured.")
        return logging_config

    try:
        import watchtower
    except ImportError:
        print("[CloudWatch Logging] Warning: watchtower is not installed. CloudWatch logging could not be configured.")
        return logging_config

    # Hardcoded, non-sensitive CloudWatch configurations with optional environment overrides
    region_name = os.getenv('AWS_CLOUDWATCH_REGION_NAME', 'us-east-1')
    log_group_name = os.getenv('AWS_CLOUDWATCH_LOG_GROUP', '/gandi/prod/app')
    log_stream_name = os.getenv('AWS_CLOUDWATCH_LOG_STREAM', 'django-logs/{machine_name}/{process_id}/{strftime:%Y-%m-%d}')
    
    send_interval_env = os.getenv('AWS_CLOUDWATCH_SEND_INTERVAL')
    send_interval = int(send_interval_env) if send_interval_env else 5

    try:
        # Create boto3 logs client leveraging EC2 Instance Profile (IMDS)
        print(f"[CloudWatch Logging] Initializing for log group '{log_group_name}' in region '{region_name}'...")
        boto3_session = boto3.Session(region_name=region_name)
        boto3_client = boto3_session.client('logs')
        
        # Proactively test AWS Logs credentials availability by making a lightweight query.
        # This forces Boto3 to resolve dynamic IAM Instance Profile credentials (IMDS)
        # without crashing during lazy credential-loading checks or CI runs.
        boto3_client.describe_log_groups(limit=1)

        # Inject the watchtower handler
        logging_config['handlers']['cloudwatch'] = {
            'class': 'watchtower.CloudWatchLogHandler',
            'boto3_client': boto3_client,
            'log_group_name': log_group_name,
            'log_stream_name': log_stream_name,
            'formatter': 'verbose',
            'send_interval': send_interval,
            'create_log_group': True,
        }

        # Safely add the cloudwatch handler to the root logger
        if 'root' in logging_config:
            if 'handlers' not in logging_config['root']:
                logging_config['root']['handlers'] = []
            if 'cloudwatch' not in logging_config['root']['handlers']:
                logging_config['root']['handlers'].append('cloudwatch')

        # Safely add the cloudwatch handler to configured loggers
        if 'loggers' in logging_config:
            for logger_name, logger_val in logging_config['loggers'].items():
                if 'handlers' not in logger_val:
                    logger_val['handlers'] = []
                if 'cloudwatch' not in logger_val['handlers']:
                    logger_val['handlers'].append('cloudwatch')

        print(f"[CloudWatch Logging] Successfully configured for log group '{log_group_name}' (Stream: '{log_stream_name}')")

    except (botocore.exceptions.NoCredentialsError, Exception) as exc:
        # Never crash the Django boot process if logging configuration fails due to AWS API, networks, or missing credentials
        print(f"[CloudWatch Logging] AWS credentials could not be loaded: CloudWatch logging is disabled. (Detail: {str(exc)})")

    return logging_config

