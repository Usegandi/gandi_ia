"""
Professional diagnostics script for Sentry integration.
"""
import os
import sys
import socket
import urllib.parse
import urllib.request

# Adjust path to import django config if needed
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

def diagnose() -> None:
    print("=" * 60)
    print(" SENTRY BACKEND DIAGNOSTIC PANEL")
    print("=" * 60)

    # 1. Check DSN presence
    dsn = os.getenv("SENTRY_DSN")
    if not dsn:
        print("[FAIL] SENTRY_DSN is not defined in the environment.")
        print("       Please ensure it is set in your production .env and forwarded in docker-compose.prod.yml.")
        return

    # Mask DSN for privacy
    try:
        parsed = urllib.parse.urlparse(dsn)
        masked_user = parsed.username[:4] + "***" if parsed.username else ""
        masked_dsn = f"{parsed.scheme}://{masked_user}@{parsed.hostname}{parsed.path}"
        print(f"[OK] SENTRY_DSN loaded successfully: {masked_dsn}")
    except Exception:
        print(f"[WARN] SENTRY_DSN is loaded but could not be parsed: {dsn}")
        parsed = None

    # 2. Check environment and sample rate
    env = os.getenv("SENTRY_ENVIRONMENT", "production")
    sample_rate = os.getenv("SENTRY_TRACES_SAMPLE_RATE", "0.1")
    print(f"[INFO] SENTRY_ENVIRONMENT: {env}")
    print(f"[INFO] SENTRY_TRACES_SAMPLE_RATE: {sample_rate}")

    # 3. Check sentry-sdk installation
    try:
        import sentry_sdk
        print(f"[OK] sentry-sdk package is installed. Version: {sentry_sdk.__version__}")
    except ImportError:
        print("[FAIL] sentry-sdk package is NOT installed. Run 'pip install sentry-sdk'.")
        return

    # 4. Check network connectivity to Sentry endpoint
    if parsed and parsed.hostname:
        print(f"[INFO] Resolving DNS for Sentry host '{parsed.hostname}'...")
        try:
            ip = socket.gethostbyname(parsed.hostname)
            print(f"[OK] DNS resolved successfully: {parsed.hostname} -> {ip}")
        except socket.gaierror as err:
            print(f"[FAIL] DNS resolution failed. Your server cannot resolve {parsed.hostname}.")
            print(f"       Details: {str(err)}")
            print("       This usually means the server lacks internet access or DNS servers are misconfigured.")
            return

        print(f"[INFO] Testing TCP connection to Sentry host '{parsed.hostname}' on port 443...")
        try:
            with socket.create_connection((parsed.hostname, 443), timeout=10) as sock:
                print(f"[OK] TCP connection to {parsed.hostname}:443 established successfully.")
        except Exception as err:
            print(f"[FAIL] TCP connection failed. The server is blocked from contacting Sentry.")
            print(f"       Details: {str(err)}")
            print("       Please check your outbound firewall rules or VPC security group egress settings.")
            return

    # 5. Initialize Sentry and trigger a direct test event
    print("[INFO] Initializing Sentry SDK and capturing a test exception...")
    try:
        sentry_sdk.init(
            dsn=dsn,
            environment=env,
            traces_sample_rate=float(sample_rate),
        )
        
        # Trigger an exception and capture it
        try:
            raise ValueError("Gandi Sentry Diagnostics test exception. If you see this, Sentry backend works!")
        except Exception as exc:
            event_id = sentry_sdk.capture_exception(exc)
            
        # Flush the event to Sentry (important for short-lived scripts)
        sentry_sdk.flush(timeout=5)
        
        if event_id:
            print(f"[SUCCESS] Sentry test exception captured successfully!")
            print(f"          Event ID: {event_id}")
            print(f"          Please check your Sentry panel for Event ID: {event_id}")
        else:
            print("[FAIL] Capture was attempted but no Sentry Event ID was returned.")
    except Exception as exc:
        print(f"[FAIL] Error initializing or flushing Sentry: {str(exc)}")

    print("=" * 60)

if __name__ == "__main__":
    diagnose()
