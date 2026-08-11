from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('profiles', '0006_jobresult_scraper_config'),
    ]

    operations = [
        migrations.AddField(
            model_name='jobresult',
            name='metadata',
            field=models.JSONField(blank=True, default=dict),
        ),
    ]
