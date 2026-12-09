"""
python manage.py audit_routes

Lists all registered API URLs and compares them against the endpoints
documented in docs/BACKEND_PLAN.md, flagging any mismatches.
"""
from django.core.management.base import BaseCommand
from django.urls import get_resolver, URLPattern, URLResolver


EXPECTED_ENDPOINTS = [
    ("POST",   "/api/auth/register/"),
    ("POST",   "/api/auth/login/"),
    ("POST",   "/api/auth/token/refresh/"),
    ("POST",   "/api/auth/logout/"),
    ("GET",    "/api/auth/me/"),
    ("PATCH",  "/api/auth/me/"),
    ("POST",   "/api/auth/change-password/"),
    ("GET",    "/api/buildings/"),
    ("GET",    "/api/buildings/<code>/"),
    ("GET",    "/api/waste-reports/"),
    ("POST",   "/api/waste-reports/"),
    ("GET",    "/api/waste-reports/<pk>/"),
    ("DELETE", "/api/waste-reports/<pk>/"),
    ("PATCH",  "/api/waste-reports/<pk>/status/"),
    ("GET",    "/api/consumption/"),
    ("POST",   "/api/consumption/"),
    ("GET",    "/api/consumption/summary/"),
    ("GET",    "/api/consumption/<pk>/"),
    ("GET",    "/api/savings/goal/"),
    ("PUT",    "/api/savings/goal/"),
    ("GET",    "/api/savings/history/"),
    ("GET",    "/api/usage/"),
    ("POST",   "/api/usage/"),
    ("PATCH",  "/api/usage/<pk>/"),
    ("GET",    "/api/dashboard/"),
    ("GET",    "/api/schema/"),
    ("GET",    "/api/docs/"),
]


def collect_urls(resolver, prefix=""):
    urls = []
    for pattern in resolver.url_patterns:
        if isinstance(pattern, URLResolver):
            urls.extend(collect_urls(pattern, prefix + str(pattern.pattern)))
        elif isinstance(pattern, URLPattern):
            full = "/" + (prefix + str(pattern.pattern)).lstrip("/")
            urls.append((full, pattern.name or ""))
    return urls


class Command(BaseCommand):
    help = "Audit registered URLs against BACKEND_PLAN.md endpoints"

    def handle(self, *args, **options):
        resolver = get_resolver()
        registered = collect_urls(resolver)

        self.stdout.write("\n=== Registered URL patterns ===")
        api_urls = [(p, n) for p, n in sorted(registered) if p.startswith("/api/")]
        for path, name in api_urls:
            self.stdout.write(f"  {path:<60} [{name}]")

        self.stdout.write("\n=== Checking expected endpoints ===")

        import re

        def _strip_types(p):
            """<str:code> -> <code>, <uuid:pk> -> <pk>"""
            return re.sub(r"<\w+:(\w+)>", r"<\1>", p)

        reg_paths = {_strip_types(p.rstrip("/")) for p, _ in registered}

        ok, missing = 0, []
        for method, path in EXPECTED_ENDPOINTS:
            norm = _strip_types(path.rstrip("/"))
            if norm in reg_paths:
                self.stdout.write(self.style.SUCCESS(f"  [OK] {method:<8} {path}"))
                ok += 1
            else:
                self.stdout.write(self.style.ERROR(f"  [X] {method:<8} {path}  <- MISSING"))
                missing.append((method, path))

        self.stdout.write(f"\n{ok}/{len(EXPECTED_ENDPOINTS)} expected endpoints registered.")
        if missing:
            self.stdout.write(self.style.WARNING(f"\n{len(missing)} missing:"))
            for m, p in missing:
                self.stdout.write(self.style.WARNING(f"  {m} {p}"))
        else:
            self.stdout.write(self.style.SUCCESS("All expected endpoints are registered."))
