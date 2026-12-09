"""
python manage.py seed_demo

Loads realistic demo data matching the frontend mock data so every page renders
with content. Safe to run multiple times (idempotent via get_or_create).
"""
import decimal
from django.core.management.base import BaseCommand


class Command(BaseCommand):
    help = "Seed demo data for EcoTrack (idempotent)"

    def handle(self, *args, **options):
        from apps.accounts.models import Building, User
        from apps.waste.models import WasteReport
        from apps.consumption.models import ConsumptionReading
        from apps.usage.models import UsageDailyEntry
        from apps.savings.models import SavingsGoal, MonthlySavingsSummary

        self.stdout.write("Seeding buildings...")
        buildings_data = [
            ("NT-420", "North Tower", "420 Harrison St"),
            ("SA-118", "South Annex", "118 South Ave"),
            ("HC-085", "Harbor Center", "85 Harbor Blvd"),
            ("CB-290", "Cedar Block", "290 Cedar Lane"),
        ]
        buildings = {}
        for code, name, address in buildings_data:
            b, _ = Building.objects.get_or_create(
                code=code, defaults={"name": name, "address": address}
            )
            buildings[code] = b
        self.stdout.write(self.style.SUCCESS(f"  {len(buildings)} buildings ready"))

        self.stdout.write("Seeding demo user...")
        user, created = User.objects.get_or_create(
            email="operator@ecotrack.io",
            defaults={
                "full_name": "Maya Chen",
                "phone": "+1 (415) 555-0194",
                "building": buildings["NT-420"],
                "unit_number": "A-04",
            },
        )
        if created:
            user.set_password("ecotrack-2026")
            user.save()
        self.stdout.write(
            self.style.SUCCESS(
                f"  User: {user.email} ({'created' if created else 'exists'})"
            )
        )

        self.stdout.write("Seeding waste reports...")
        THUMB_PLASTIC = (
            "https://lh3.googleusercontent.com/aida/ALJJyrBkrDODfgfJPPMIwhIBKUVX7sDFkGv"
            "Crf2Y8qFbHslbT6UgbuJbd81b5_22YAR9UeN1rr2GB90ayxA5FcHRJbvK_J-2NeJXJL2x7hGu"
            "7mX9kQ3C8mMu04Sqn7PRaLHM2HnIyd-QsGtAq_p5vFRzUVrjr8nKUBovRpksmSPp2lfjsg0nK"
            "xw-bfqEPpZEmBTi7b68Oqw1xOTNnArGenoi2hyUuEQ7bn5uPD_9YqP07eZ-pWysUa4D7HMqFv"
            "CSb8M"
        )
        THUMB_EWASTE = (
            "https://lh3.googleusercontent.com/aida/ALJJyrBD2rAdJFDfRJA9jY4FUAuJbbAZgRCc"
            "Ee2r6-oQMiTEkcabwgEzQb4xChWMmZOfjzNzlgltx1Ogl8wvyJOvHeEvn1Edk2H2pfVYpLXLC4"
            "VBzGfWTNP3NED8iidhn_-mrYC3U-yp3EZKA2lE9I2e8vHLXOyu7Flq7n_uBHPStQs44a5Bolo"
            "E_OpVYW04cCijAuefEqGRYzhbCsc9XCZAgO91bnE0SArmRgxXjXDXVUTN6B57622UhgY4byVyYQ"
        )

        waste_reports = [
            {
                "title": "Loading Dock B · Plastic",
                "waste_type": "plastic",
                "waste_type_label": "Plastic",
                "description": "Two full commercial bins of sorted HDPE and PET containers ready for dock pickup.",
                "address": "420 Harrison St · Loading Dock B",
                "building_name": "North Tower",
                "coordinates": "37.786° N, 122.393° W",
                "zone_label": "DOCK B",
                "status": "Reported",
                "thumbnail_url": THUMB_PLASTIC,
            },
            {
                "title": "Server Room 2F · E-Waste",
                "waste_type": "e-waste",
                "waste_type_label": "E-Waste",
                "description": "Decommissioned UPS batteries and Cat6 cable spools boxed for certified e-waste hauler.",
                "address": "420 Harrison St · Floor 2",
                "building_name": "North Tower",
                "coordinates": "37.786° N, 122.393° W",
                "zone_label": "FLOOR 2",
                "status": "Assigned",
                "thumbnail_url": THUMB_EWASTE,
            },
            {
                "title": "Floor 4 Pantry · Wet",
                "waste_type": "wet",
                "waste_type_label": "Wet",
                "description": "Compostable organics and coffee grounds bin weighed at 18.4 kg prior to haul.",
                "address": "420 Harrison St · Floor 4",
                "building_name": "North Tower",
                "coordinates": "37.786° N, 122.393° W",
                "zone_label": "FLOOR 4",
                "status": "Collected",
                "thumbnail_url": THUMB_PLASTIC,
            },
        ]
        for wr_data in waste_reports:
            WasteReport.objects.get_or_create(
                user=user, title=wr_data["title"], defaults=wr_data
            )
        self.stdout.write(self.style.SUCCESS("  Waste reports seeded"))

        self.stdout.write("Seeding consumption readings...")
        water_readings = [
            ("2026-12-08", "14280", "410",    "L",   "-5.7%", "Sub-meter W-01 · Lobby"),
            ("2026-12-07", "13870", "435",    "L",   "+1.2%", "Evening check"),
            ("2026-12-06", "13435", "430",    "L",   "-3.4%", "Weekend load"),
            ("2026-12-05", "13005", "445",    "L",   "-3.3%", "Regular draw"),
            ("2026-12-04", "12560", "460",    "L",   "-6.1%", "Routine meter log"),
            ("2026-12-03", "12100", "490",    "L",   "-3.9%", "Filter backwash"),
            ("2026-12-02", "11610", "510",    "L",   "+2.4%", "Peak weekday"),
        ]
        elec_readings = [
            ("2026-12-08", "1840.0",  "58.4", "kWh", "-4.1%", "Electricity Meter M-02 · North Wing"),
            ("2026-12-07", "1781.6",  "59.2", "kWh", "-3.6%", "Weekend optimization"),
            ("2026-12-06", "1722.4",  "61.4", "kWh", "-2.8%", "Lighting schedule"),
            ("2026-12-05", "1661.0",  "63.2", "kWh", "-4.2%", "HVAC setback"),
            ("2026-12-04", "1597.8",  "66.0", "kWh", "-5.7%", "Standard weekday"),
            ("2026-12-03", "1531.8",  "70.0", "kWh", "+4.5%", "Peak chillers"),
            ("2026-12-02", "1461.8",  "67.0", "kWh", "-1.8%", "Baseline meter"),
        ]
        for iso_date, rv, uv, unit, chg, note in water_readings:
            ConsumptionReading.objects.get_or_create(
                user=user, mode="water", iso_date=iso_date,
                defaults={
                    "reading_value": decimal.Decimal(rv),
                    "usage_value": decimal.Decimal(uv),
                    "unit": unit, "change_pct": chg, "note": note,
                },
            )
        for iso_date, rv, uv, unit, chg, note in elec_readings:
            ConsumptionReading.objects.get_or_create(
                user=user, mode="electricity", iso_date=iso_date,
                defaults={
                    "reading_value": decimal.Decimal(rv),
                    "usage_value": decimal.Decimal(uv),
                    "unit": unit, "change_pct": chg, "note": note,
                },
            )
        self.stdout.write(self.style.SUCCESS("  Consumption readings seeded"))

        self.stdout.write("Seeding daily usage entries...")
        water_usage = [
            ("2026-12-08", "3420", "380",  "Standard weekday"),
            ("2026-12-07", "3040", "392",  "Weekend low load"),
            ("2026-12-06", "2648", "406",  "Laundry cycle"),
            ("2026-12-05", "2242", "432",  "Dishwasher & prep"),
            ("2026-12-04", "1810", "418",  "Normal occupancy"),
            ("2026-12-03", "1392", "455",  "Guest visit"),
            ("2026-12-02", "937",  "485",  "Peak morning draw"),
            ("2026-12-01", "452",  "452",  "Month start"),
            ("2026-11-30", "3654", "420",  "Month close"),
            ("2026-11-29", "3234", "445",  "Weekend cleaning"),
            ("2026-11-28", "2789", "460",  "Standard occupancy"),
            ("2026-11-27", "2329", "472",  "Evening laundry"),
            ("2026-11-26", "1857", "448",  "Routine usage"),
            ("2026-11-25", "1409", "492",  "Building flush test"),
            ("2026-11-24", "917",  "465",  "Normal flow"),
            ("2026-11-23", "452",  "452",  "Baseline"),
            ("2026-10-31", "3890", "465",  "Month close"),
            ("2026-10-30", "3425", "480",  "Standard weekday"),
            ("2026-10-29", "2945", "495",  "Filter rinse"),
            ("2026-10-28", "2450", "470",  "Routine usage"),
            ("2026-10-27", "1980", "510",  "Peak load"),
            ("2026-10-26", "1470", "488",  "Laundry cycle"),
            ("2026-10-25", "982",  "492",  "Weekend load"),
            ("2026-10-24", "490",  "490",  "Baseline"),
        ]
        elec_usage = [
            ("2026-12-08", "186.4", "19.6", "Off-peak HVAC"),
            ("2026-12-07", "166.8", "21.4", "Weekend low load"),
            ("2026-12-06", "145.4", "22.8", "Laundry dryer"),
            ("2026-12-05", "122.6", "24.0", "Workstation day"),
            ("2026-12-04", "98.6",  "23.1", "Standard load"),
            ("2026-12-03", "75.5",  "25.4", "Evening heating"),
            ("2026-12-02", "50.1",  "28.1", "Peak evening draw"),
            ("2026-12-01", "22.0",  "22.0", "Month start"),
            ("2026-11-30", "194.4", "23.2", "Month close"),
            ("2026-11-29", "171.2", "24.8", "Weekend HVAC"),
            ("2026-11-28", "146.4", "25.6", "Normal load"),
            ("2026-11-27", "120.8", "24.2", "Routine usage"),
            ("2026-11-26", "96.6",  "26.0", "Peak cooking"),
            ("2026-11-25", "70.6",  "24.4", "Standard weekday"),
            ("2026-11-24", "46.2",  "23.4", "Off-peak cycle"),
            ("2026-11-23", "22.8",  "22.8", "Baseline"),
            ("2026-10-31", "205.0", "24.5", "Month close"),
            ("2026-10-30", "180.5", "25.8", "Workstation day"),
            ("2026-10-29", "154.7", "26.4", "HVAC cooling"),
            ("2026-10-28", "128.3", "25.0", "Routine usage"),
            ("2026-10-27", "103.3", "27.1", "Peak afternoon"),
            ("2026-10-26", "76.2",  "26.2", "Dryer cycle"),
            ("2026-10-25", "50.0",  "25.0", "Weekend load"),
            ("2026-10-24", "25.0",  "25.0", "Baseline"),
        ]
        for iso_date, mr, du, note in water_usage:
            UsageDailyEntry.objects.get_or_create(
                user=user, mode="water", entry_date=iso_date,
                defaults={
                    "meter_reading": decimal.Decimal(mr),
                    "daily_usage": decimal.Decimal(du),
                    "note": note,
                },
            )
        for iso_date, mr, du, note in elec_usage:
            UsageDailyEntry.objects.get_or_create(
                user=user, mode="electricity", entry_date=iso_date,
                defaults={
                    "meter_reading": decimal.Decimal(mr),
                    "daily_usage": decimal.Decimal(du),
                    "note": note,
                },
            )
        self.stdout.write(self.style.SUCCESS("  Daily usage entries seeded"))

        self.stdout.write("Seeding savings goal and history...")
        SavingsGoal.objects.get_or_create(
            user=user,
            defaults={
                "target_dollars": 1600,
                "current_saved_dollars": 1190,
                "total_water_saved_l": 18450,
                "total_electricity_saved_kwh": 2640,
            },
        )
        monthly_history = [
            (2026, 12, 3820, 540, 245, "+11.4%"),
            (2026, 11, 3410, 490, 220, "+7.3%"),
            (2026, 10, 3180, 455, 205, "+6.2%"),
            (2026,  9, 2940, 420, 193, "+4.9%"),
        ]
        for year, month, ws, es, cs, chg in monthly_history:
            MonthlySavingsSummary.objects.get_or_create(
                user=user, year=year, month=month,
                defaults={
                    "water_saved_l": ws,
                    "electricity_saved_kwh": es,
                    "cost_saved_usd": cs,
                    "change_pct": chg,
                },
            )
        self.stdout.write(self.style.SUCCESS("  Savings goal and history seeded"))

        self.stdout.write(
            self.style.SUCCESS(
                "\n[DONE] Demo seed complete.\n"
                "  Login: operator@ecotrack.io / ecotrack-2026\n"
                "  API:   http://localhost:8000/api/\n"
                "  Docs:  http://localhost:8000/api/docs/"
            )
        )
