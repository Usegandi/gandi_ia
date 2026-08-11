from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('scrapers', '0023_scrapingresult_web_fields'),
    ]

    operations = [
        migrations.AddField(
            model_name='scrapingjob',
            name='credits_spent',
            field=models.PositiveIntegerField(
                default=0,
                help_text='Créditos consumidos al guardar leads calificados',
            ),
        ),
    ]
