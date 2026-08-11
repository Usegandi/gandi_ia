from django.db import migrations, models

import apps.platform.defaults


def seed_plan_credits(apps, schema_editor):
    from apps.platform.defaults import DEFAULT_PLAN_CREDITS

    PlatformConfig = apps.get_model("platform", "PlatformConfig")
    config = PlatformConfig.objects.filter(pk=1).first()
    if not config:
        return
    if config.plan_credits:
        return
    free_credits = config.default_user_credits or DEFAULT_PLAN_CREDITS["free"]
    config.plan_credits = {**DEFAULT_PLAN_CREDITS, "free": free_credits}
    config.save(update_fields=["plan_credits"])


class Migration(migrations.Migration):

    dependencies = [
        ("platform", "0001_initial"),
    ]

    operations = [
        migrations.AddField(
            model_name="platformconfig",
            name="plan_credits",
            field=models.JSONField(blank=True, default=dict),
        ),
        migrations.RunPython(seed_plan_credits, migrations.RunPython.noop),
    ]
