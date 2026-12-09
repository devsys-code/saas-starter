from django.db import migrations


class Migration(migrations.Migration):
    dependencies = [
        ("tsk", "0002_task_price"),
    ]

    operations = [
        migrations.RunSQL(
            sql="""
            UPDATE "task"
            SET "price" = (((ABS(hashtext("id"::text)::bigint) % 10) + 1) * 10.00)
            WHERE "price" = 0;
            """,
            reverse_sql=migrations.RunSQL.noop,
        ),
    ]
