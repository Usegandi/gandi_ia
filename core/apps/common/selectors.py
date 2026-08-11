from typing import Type, TypeVar, Generic, Optional, Any
import os
import socket
import urllib.parse
from django.db.models import QuerySet
from apps.common.models import BaseModel

T = TypeVar('T', bound=BaseModel)

class BaseSelector(Generic[T]):
    model: Type[T]

    def get_queryset(self) -> QuerySet[T]:
        return self.model.objects.filter(is_active=True)

    def get_by_id(self, pk: Any) -> Optional[T]:
        return self.get_queryset().filter(pk=pk).first()

    def list_all(self) -> QuerySet[T]:
        return self.get_queryset().all()


class SentryDiagnosticsSelector:
    """
    Selector for analyzing and compiling diagnostics about Sentry configurations.
    """
    def get_diagnostics(self) -> dict:
        dsn = os.getenv("SENTRY_DSN")
        if not dsn:
            return {
                "sentry_configured": False,
                "masked_dsn": None,
                "environment": None,
                "sdk_version": None,
                "dns_resolved": False,
                "connection_success": False,
                "error": "SENTRY_DSN is not defined in the environment."
            }

        masked_dsn = None
        dns_resolved = False
        connection_success = False
        error_message = None
        sdk_version = None

        try:
            import sentry_sdk
            sdk_version = sentry_sdk.__version__
            
            # Resilient check supporting both sentry-sdk 2.x and 1.x signatures safely
            if hasattr(sentry_sdk, "get_client"):
                client = sentry_sdk.get_client()
                sentry_configured = client is not None and (not hasattr(client, "is_active") or client.is_active())
            else:
                sentry_configured = (
                    hasattr(sentry_sdk, "Hub") and
                    sentry_sdk.Hub.current is not None and
                    sentry_sdk.Hub.current.client is not None
                )
        except ImportError:
            sentry_configured = False
        except Exception as exc:
            sentry_configured = False
            error_message = f"Error checking Sentry configuration: {str(exc)}"

        try:
            parsed = urllib.parse.urlparse(dsn)
            masked_user = parsed.username[:4] + "***" if parsed.username else ""
            masked_dsn = f"{parsed.scheme}://{masked_user}@{parsed.hostname}{parsed.path}"
            
            # Resolve DNS defensively
            if parsed.hostname:
                try:
                    socket.gethostbyname(parsed.hostname)
                    dns_resolved = True
                    
                    # Check socket connection
                    try:
                        with socket.create_connection((parsed.hostname, 443), timeout=3) as sock:
                            connection_success = True
                    except Exception as conn_err:
                        error_message = f"TCP Connection failed to Sentry host {parsed.hostname} on port 443: {str(conn_err)}"
                except socket.gaierror as dns_err:
                    error_message = f"DNS Resolution failed for Sentry host {parsed.hostname}: {str(dns_err)}"
            else:
                error_message = "Invalid DSN: missing hostname."
        except Exception as exc:
            error_message = f"Error parsing DSN: {str(exc)}"

        return {
            "sentry_configured": sentry_configured,
            "masked_dsn": masked_dsn,
            "environment": os.getenv("SENTRY_ENVIRONMENT", "production"),
            "sdk_version": sdk_version,
            "dns_resolved": dns_resolved,
            "connection_success": connection_success,
            "error": error_message
        }
