"""add profile extended fields

Revision ID: 0001_add_profile_fields
Revises: 
Create Date: 2026-06-20 00:00:00.000000
"""
from alembic import op
import sqlalchemy as sa

# revision identifiers, used by Alembic.
revision = '0001_add_profile_fields'
down_revision = None
branch_labels = None
depends_on = None


def upgrade():
    op.add_column('student_profiles', sa.Column('skills', sa.String(), nullable=True))
    op.add_column('student_profiles', sa.Column('goals', sa.String(), nullable=True))
    op.add_column('student_profiles', sa.Column('gpa', sa.String(), nullable=True))
    op.add_column('student_profiles', sa.Column('preferred_industries', sa.String(), nullable=True))
    op.add_column('student_profiles', sa.Column('learning_style', sa.String(), nullable=True))
    op.add_column('student_profiles', sa.Column('contact_email', sa.String(), nullable=True))


def downgrade():
    op.drop_column('student_profiles', 'contact_email')
    op.drop_column('student_profiles', 'learning_style')
    op.drop_column('student_profiles', 'preferred_industries')
    op.drop_column('student_profiles', 'gpa')
    op.drop_column('student_profiles', 'goals')
    op.drop_column('student_profiles', 'skills')
