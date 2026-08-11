from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('scrapers', '0021_delete_scraperresult'),
    ]

    operations = [
        migrations.AddField(
            model_name='scraperconfig',
            name='min_match_score',
            field=models.FloatField(
                default=55.0,
                help_text='Absolute minimum match score (1-100) required to save a lead',
            ),
        ),
    ]
