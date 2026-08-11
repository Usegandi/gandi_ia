from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('scrapers', '0022_scraperconfig_min_match_score'),
    ]

    operations = [
        migrations.AddField(
            model_name='scrapingresult',
            name='company',
            field=models.CharField(blank=True, max_length=255),
        ),
        migrations.AddField(
            model_name='scrapingresult',
            name='description',
            field=models.TextField(blank=True),
        ),
        migrations.AddField(
            model_name='scrapingresult',
            name='location',
            field=models.CharField(blank=True, max_length=255),
        ),
        migrations.AddField(
            model_name='scrapingresult',
            name='snippet',
            field=models.TextField(blank=True),
        ),
        migrations.AddField(
            model_name='scrapingresult',
            name='source_url',
            field=models.URLField(blank=True, max_length=500),
        ),
        migrations.AddField(
            model_name='scrapingresult',
            name='title',
            field=models.CharField(blank=True, max_length=255),
        ),
    ]
