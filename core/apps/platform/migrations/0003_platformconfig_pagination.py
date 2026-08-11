from django.db import migrations, models

from apps.platform.defaults import DEFAULT_PAGINATION


def seed_pagination(apps, schema_editor):
    PlatformConfig = apps.get_model("platform", "PlatformConfig")
    config = PlatformConfig.objects.filter(pk=1).first()
    if not config or config.pagination:
        return
    config.pagination = dict(DEFAULT_PAGINATION)
    config.save(update_fields=["pagination"])


class Migration(migrations.Migration):

    dependencies = [
        ("platform", "0002_platformconfig_plan_credits"),
    ]

    operations = [
        migrations.AddField(
            model_name="platformconfig",
            name="pagination",
            field=models.JSONField(blank=True, default=dict),
        ),
        migrations.RunPython(seed_pagination, migrations.RunPython.noop),
    ]
