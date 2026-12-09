"""
python manage.py create_staff

Creates three dev accounts in DEBUG mode only:
  - superuser   (email from SUPERUSER_EMAIL  / SUPERUSER_PASSWORD)
  - staff user  (email from STAFF_EMAIL      / STAFF_PASSWORD)
  - normal user (email from NORMAL_USER_EMAIL / NORMAL_USER_PASSWORD)

Passwords are read from env vars. If an env var is missing a random
secure password is generated and printed once. Never hardcodes credentials.
"""
import os
import secrets
import string

from django.conf import settings
from django.contrib.auth.models import Permission, Group
from django.contrib.contenttypes.models import ContentType
from django.core.management.base import BaseCommand, CommandError


def _random_password(length=20):
    alphabet = string.ascii_letters + string.digits + "!@#$%^&*"
    return "".join(secrets.choice(alphabet) for _ in range(length))


def _get_or_generate(env_var):
    val = os.environ.get(env_var, "")
    if val:
        return val, False
    generated = _random_password()
    return generated, True


STAFF_GROUP_NAME = "Staff"

# (app_label, model_name, codename_suffix)
STAFF_PERMISSIONS = [
    # Can view + change all waste reports (triage, status cycling)
    ("waste",       "wastereport",          "view"),
    ("waste",       "wastereport",          "change"),
    # Can view all consumption and usage records (read-only monitoring)
    ("consumption", "consumptionreading",   "view"),
    ("usage",       "usagedailyentry",      "view"),
    # Can view buildings
    ("accounts",    "building",             "view"),
    # Can view user list (but not change passwords or escalate privileges)
    ("accounts",    "user",                 "view"),
]


def _ensure_staff_group():
    """Create (or update) the Staff group with the correct permissions."""
    group, created = Group.objects.get_or_create(name=STAFF_GROUP_NAME)
    perms = []
    for app_label, model_name, action in STAFF_PERMISSIONS:
        try:
            ct = ContentType.objects.get(app_label=app_label, model=model_name)
            perm = Permission.objects.get(content_type=ct, codename=f"{action}_{model_name}")
            perms.append(perm)
        except (ContentType.DoesNotExist, Permission.DoesNotExist):
            pass  # model not yet migrated — skip silently
    group.permissions.set(perms)
    return group, created


class Command(BaseCommand):
    help = "Create dev accounts (superuser, staff, normal user). DEBUG only."

    def handle(self, *args, **options):
        if not settings.DEBUG:
            raise CommandError(
                "create_staff only runs when DEBUG=True. "
                "Never create dev accounts in production."
            )

        from apps.accounts.models import Building, User

        # Ensure Staff group exists before we assign the staff user to it
        group, group_created = _ensure_staff_group()
        self.stdout.write(
            f"  Staff group: {'created' if group_created else 'updated'} "
            f"({group.permissions.count()} permissions)"
        )

        building = Building.objects.first()

        # --- Superuser ---
        su_email = os.environ.get("SUPERUSER_EMAIL", "superuser@ecotrack.io")
        su_pass, su_generated = _get_or_generate("SUPERUSER_PASSWORD")
        su, su_created = User.objects.get_or_create(
            email=su_email,
            defaults={
                "full_name": "EcoTrack Superuser",
                "is_staff": True,
                "is_superuser": True,
                "building": building,
            },
        )
        if su_created:
            su.set_password(su_pass)
            su.save()
        status_str = "created" if su_created else "exists"
        self.stdout.write(f"\n  [superuser] {su_email}  ({status_str})")
        if su_created and su_generated:
            self.stdout.write(self.style.WARNING(f"             password: {su_pass}"))

        # --- Staff user ---
        staff_email = os.environ.get("STAFF_EMAIL", "staff@ecotrack.io")
        staff_pass, staff_generated = _get_or_generate("STAFF_PASSWORD")
        staff_user, staff_created = User.objects.get_or_create(
            email=staff_email,
            defaults={
                "full_name": "EcoTrack Staff",
                "is_staff": True,
                "is_superuser": False,
                "building": building,
            },
        )
        if staff_created:
            staff_user.set_password(staff_pass)
            staff_user.save()
        # Always ensure they're in the Staff group
        staff_user.groups.add(group)
        status_str = "created" if staff_created else "exists"
        self.stdout.write(f"\n  [staff]     {staff_email}  ({status_str})")
        if staff_created and staff_generated:
            self.stdout.write(self.style.WARNING(f"             password: {staff_pass}"))

        # --- Normal user ---
        normal_email = os.environ.get("NORMAL_USER_EMAIL", "user@ecotrack.io")
        normal_pass, normal_generated = _get_or_generate("NORMAL_USER_PASSWORD")
        normal_user, normal_created = User.objects.get_or_create(
            email=normal_email,
            defaults={
                "full_name": "EcoTrack User",
                "is_staff": False,
                "is_superuser": False,
                "building": building,
                "unit_number": "B-01",
            },
        )
        if normal_created:
            normal_user.set_password(normal_pass)
            normal_user.save()
        status_str = "created" if normal_created else "exists"
        self.stdout.write(f"\n  [user]      {normal_email}  ({status_str})")
        if normal_created and normal_generated:
            self.stdout.write(self.style.WARNING(f"             password: {normal_pass}"))

        self.stdout.write(self.style.SUCCESS(
            "\n[DONE] Dev accounts ready.\n"
            "  Admin panel: http://localhost:8000/admin/\n"
            "  API login:   POST /api/auth/login/"
        ))
