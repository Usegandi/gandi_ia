from django.db import migrations, models

from apps.platform.defaults import DEFAULT_GEMINI_SETTINGS


def seed_gemini_settings(apps, schema_editor):
    PlatformConfig = apps.get_model("platform", "PlatformConfig")
    config = PlatformConfig.objects.filter(pk=1).first()
    if config is None:
        return
    if not config.gemini_settings:
        config.gemini_settings = dict(DEFAULT_GEMINI_SETTINGS)
        config.save(update_fields=["gemini_settings"])


class Migration(migrations.Migration):

    dependencies = [
        ("platform", "0004_alter_platformconfig_id"),
    ]

    operations = [
        migrations.AddField(
            model_name="platformconfig",
            name="gemini_settings",
            field=models.JSONField(blank=True, default=dict),
        ),
        migrations.RunPython(seed_gemini_settings, migrations.RunPython.noop),
    ]
