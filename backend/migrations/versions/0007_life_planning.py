"""Add private goals, projects, tasks, habits and daily habit check-ins."""

from alembic import op
import sqlalchemy as sa


revision = "0007_life_planning"
down_revision = "0006_tenant_rls"
branch_labels = None
depends_on = None


TENANT_TABLES = ("life_goals", "life_projects", "life_project_tasks", "habits", "habit_check_ins")


def upgrade() -> None:
    op.create_table(
        "life_goals",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("owner_id", sa.String(36), sa.ForeignKey("users.id", ondelete="CASCADE"), nullable=False),
        sa.Column("title", sa.String(160), nullable=False),
        sa.Column("description", sa.Text(), nullable=False, server_default=""),
        sa.Column("target_date", sa.Date(), nullable=True),
        sa.Column("priority", sa.Integer(), nullable=False, server_default="3"),
        sa.Column("status", sa.String(24), nullable=False, server_default="active"),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.CheckConstraint("priority >= 1 AND priority <= 5", name="ck_life_goals_priority"),
        sa.CheckConstraint("status IN ('active', 'paused', 'completed', 'archived')", name="ck_life_goals_status"),
    )
    op.create_index("ix_life_goals_owner_id", "life_goals", ["owner_id"])
    op.create_index("ix_life_goals_owner_status_target", "life_goals", ["owner_id", "status", "target_date"])

    op.create_table(
        "life_projects",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("owner_id", sa.String(36), sa.ForeignKey("users.id", ondelete="CASCADE"), nullable=False),
        sa.Column("goal_id", sa.String(36), sa.ForeignKey("life_goals.id", ondelete="SET NULL"), nullable=True),
        sa.Column("title", sa.String(160), nullable=False),
        sa.Column("description", sa.Text(), nullable=False, server_default=""),
        sa.Column("starts_on", sa.Date(), nullable=True),
        sa.Column("due_date", sa.Date(), nullable=True),
        sa.Column("status", sa.String(24), nullable=False, server_default="active"),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.CheckConstraint("status IN ('active', 'paused', 'completed', 'archived')", name="ck_life_projects_status"),
        sa.CheckConstraint("starts_on IS NULL OR due_date IS NULL OR due_date >= starts_on", name="ck_life_projects_date_range"),
    )
    op.create_index("ix_life_projects_owner_id", "life_projects", ["owner_id"])
    op.create_index("ix_life_projects_goal_id", "life_projects", ["goal_id"])
    op.create_index("ix_life_projects_owner_status_due", "life_projects", ["owner_id", "status", "due_date"])

    op.create_table(
        "life_project_tasks",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("owner_id", sa.String(36), sa.ForeignKey("users.id", ondelete="CASCADE"), nullable=False),
        sa.Column("project_id", sa.String(36), sa.ForeignKey("life_projects.id", ondelete="CASCADE"), nullable=False),
        sa.Column("title", sa.String(160), nullable=False),
        sa.Column("due_date", sa.Date(), nullable=True),
        sa.Column("status", sa.String(24), nullable=False, server_default="open"),
        sa.Column("position", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("completed_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.CheckConstraint("status IN ('open', 'done', 'archived')", name="ck_life_project_tasks_status"),
    )
    op.create_index("ix_life_project_tasks_owner_id", "life_project_tasks", ["owner_id"])
    op.create_index("ix_life_project_tasks_project_id", "life_project_tasks", ["project_id"])
    op.create_index("ix_life_project_tasks_owner_project_status", "life_project_tasks", ["owner_id", "project_id", "status"])

    op.create_table(
        "habits",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("owner_id", sa.String(36), sa.ForeignKey("users.id", ondelete="CASCADE"), nullable=False),
        sa.Column("title", sa.String(160), nullable=False),
        sa.Column("description", sa.Text(), nullable=False, server_default=""),
        sa.Column("frequency", sa.String(16), nullable=False, server_default="daily"),
        sa.Column("target_per_week", sa.Integer(), nullable=False, server_default="7"),
        sa.Column("starts_on", sa.Date(), nullable=False, server_default=sa.func.current_date()),
        sa.Column("reminder_time", sa.String(5), nullable=True),
        sa.Column("timezone", sa.String(64), nullable=False, server_default="UTC"),
        sa.Column("status", sa.String(24), nullable=False, server_default="active"),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.CheckConstraint("frequency IN ('daily', 'weekly')", name="ck_habits_frequency"),
        sa.CheckConstraint("target_per_week >= 1 AND target_per_week <= 7", name="ck_habits_target_per_week"),
        sa.CheckConstraint("status IN ('active', 'archived')", name="ck_habits_status"),
    )
    op.create_index("ix_habits_owner_id", "habits", ["owner_id"])
    op.create_index("ix_habits_owner_status", "habits", ["owner_id", "status"])

    op.create_table(
        "habit_check_ins",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("owner_id", sa.String(36), sa.ForeignKey("users.id", ondelete="CASCADE"), nullable=False),
        sa.Column("habit_id", sa.String(36), sa.ForeignKey("habits.id", ondelete="CASCADE"), nullable=False),
        sa.Column("day", sa.Date(), nullable=False),
        sa.Column("completed", sa.Boolean(), nullable=False, server_default=sa.true()),
        sa.Column("note", sa.Text(), nullable=False, server_default=""),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.UniqueConstraint("habit_id", "day", name="uq_habit_check_in_habit_day"),
    )
    op.create_index("ix_habit_check_ins_owner_id", "habit_check_ins", ["owner_id"])
    op.create_index("ix_habit_check_ins_habit_id", "habit_check_ins", ["habit_id"])
    op.create_index("ix_habit_check_ins_owner_day", "habit_check_ins", ["owner_id", "day"])

    if op.get_bind().dialect.name == "postgresql":
        for table in TENANT_TABLES:
            op.execute(f'ALTER TABLE "{table}" ENABLE ROW LEVEL SECURITY')
            op.execute(f'ALTER TABLE "{table}" FORCE ROW LEVEL SECURITY')
            op.execute(
                f'CREATE POLICY "pingo_tenant_isolation" ON "{table}" '
                "USING (owner_id::text = NULLIF(current_setting('app.user_id', true), '')) "
                "WITH CHECK (owner_id::text = NULLIF(current_setting('app.user_id', true), ''))"
            )
        op.execute("""
            DO $$
            BEGIN
              IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'pingo_api') THEN
                EXECUTE 'GRANT SELECT, INSERT, UPDATE, DELETE ON public.life_goals, public.life_projects, public.life_project_tasks, public.habits, public.habit_check_ins TO pingo_api';
              END IF;
            END;
            $$;
        """)


def downgrade() -> None:
    if op.get_bind().dialect.name == "postgresql":
        for table in TENANT_TABLES:
            op.execute(f'DROP POLICY IF EXISTS "pingo_tenant_isolation" ON "{table}"')
            op.execute(f'ALTER TABLE "{table}" NO FORCE ROW LEVEL SECURITY')
            op.execute(f'ALTER TABLE "{table}" DISABLE ROW LEVEL SECURITY')
    op.drop_table("habit_check_ins")
    op.drop_table("habits")
    op.drop_table("life_project_tasks")
    op.drop_table("life_projects")
    op.drop_table("life_goals")
