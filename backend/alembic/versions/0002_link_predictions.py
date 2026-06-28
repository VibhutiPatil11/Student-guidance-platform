from alembic import op
import sqlalchemy as sa

revision = "0002_link_predictions"
down_revision = "0001_add_profile_fields"

branch_labels = None
depends_on = None


def upgrade():

    op.add_column(
        "career_predictions",
        sa.Column(
            "assessment_attempt_id",
            sa.Integer(),
            nullable=True
        )
    )

    op.add_column(
        "career_predictions",
        sa.Column(
            "mental_health_log_id",
            sa.Integer(),
            nullable=True
        )
    )

    op.alter_column(
        "career_predictions",
        "confidence",
        type_=sa.Float()
    )

    op.create_foreign_key(
        "fk_prediction_assessment",
        "career_predictions",
        "assessment_attempts",
        ["assessment_attempt_id"],
        ["id"]
    )

    op.create_foreign_key(
        "fk_prediction_mental",
        "career_predictions",
        "mental_health_logs",
        ["mental_health_log_id"],
        ["id"]
    )


def downgrade():

    op.drop_constraint(
        "fk_prediction_assessment",
        "career_predictions",
        type_="foreignkey"
    )

    op.drop_constraint(
        "fk_prediction_mental",
        "career_predictions",
        type_="foreignkey"
    )

    op.drop_column(
        "career_predictions",
        "assessment_attempt_id"
    )

    op.drop_column(
        "career_predictions",
        "mental_health_log_id"
    )