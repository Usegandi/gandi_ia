from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('profiles', '0007_jobresult_metadata'),
    ]

    operations = [
        migrations.AddField(
            model_name='professionalprofile',
            name='description',
            field=models.TextField(blank=True, default=''),
        ),
    ]
