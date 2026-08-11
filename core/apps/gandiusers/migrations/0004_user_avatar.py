from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ("gandiusers", "0003_user_credits"),
    ]

    operations = [
        migrations.AddField(
            model_name="user",
            name="avatar",
            field=models.ImageField(blank=True, null=True, upload_to="avatars/"),
        ),
    ]
