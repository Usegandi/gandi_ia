from django.db import migrations


class Migration(migrations.Migration):

    dependencies = [
        ("scrapers", "0020_alter_scraperconfig_keywords"),
    ]

    operations = [
        migrations.DeleteModel(name="ScraperResult"),
    ]
