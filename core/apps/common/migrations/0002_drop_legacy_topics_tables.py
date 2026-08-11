from django.db import migrations


def drop_legacy_topics_tables(apps, schema_editor):
    """Removes tables left by the deleted apps.topics app."""
    connection = schema_editor.connection
    tables = ("topics_jobresult", "topics_topic_users", "topics_topic")
    existing = set(connection.introspection.table_names())
    qn = schema_editor.quote_name

    for table in tables:
        if table in existing:
            schema_editor.execute(f"DROP TABLE IF EXISTS {qn(table)}")

    with connection.cursor() as cursor:
        cursor.execute("DELETE FROM django_migrations WHERE app = %s", ["topics"])


class Migration(migrations.Migration):

    dependencies = [
        ("common", "0001_initial"),
    ]

    operations = [
        migrations.RunPython(drop_legacy_topics_tables, migrations.RunPython.noop),
    ]
