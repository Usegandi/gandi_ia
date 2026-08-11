from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('scrapers', '0025_externalservicecall'),
    ]

    operations = [
        migrations.AddField(
            model_name='scrapingjob',
            name='optimized_queries',
            field=models.JSONField(blank=True, default=list, help_text='Lista de consultas optimizadas ejecutadas en Google'),
        ),
    ]
