"""Add private Ollama semantic embeddings for saved captures."""

from alembic import op
import sqlalchemy as sa


revision = "0008_capture_embeddings"
down_revision = "0007_life_planning"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "capture_embeddings",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("owner_id", sa.String(36), sa.ForeignKey("users.id", ondelete="CASCADE"), nullable=False),
        sa.Column("capture_id", sa.String(36), sa.ForeignKey("captures.id", ondelete="CASCADE"), nullable=False),
        sa.Column("content_hash", sa.String(64), nullable=False),
        sa.Column("model", sa.String(120), nullable=False),
        sa.Column("vector", sa.JSON(), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.UniqueConstraint("capture_id", name="uq_capture_embeddings_capture"),
    )
    op.create_index("ix_capture_embeddings_owner_id", "capture_embeddings", ["owner_id"])
    op.create_index("ix_capture_embeddings_capture_id", "capture_embeddings", ["capture_id"])

    if op.get_bind().dialect.name == "postgresql":
        op.execute('ALTER TABLE "capture_embeddings" ENABLE ROW LEVEL SECURITY')
        op.execute('ALTER TABLE "capture_embeddings" FORCE ROW LEVEL SECURITY')
        op.execute(
            'CREATE POLICY "pingo_tenant_isolation" ON "capture_embeddings" '
            "USING (owner_id::text = NULLIF(current_setting('app.user_id', true), '')) "
            "WITH CHECK (owner_id::text = NULLIF(current_setting('app.user_id', true), ''))"
        )
        op.execute("""
            DO $$
            BEGIN
              IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'pingo_api') THEN
                EXECUTE 'GRANT SELECT, INSERT, UPDATE, DELETE ON public.capture_embeddings TO pingo_api';
              END IF;
            END;
            $$;
        """)


def downgrade() -> None:
    if op.get_bind().dialect.name == "postgresql":
        op.execute('DROP POLICY IF EXISTS "pingo_tenant_isolation" ON "capture_embeddings"')
        op.execute('ALTER TABLE "capture_embeddings" NO FORCE ROW LEVEL SECURITY')
        op.execute('ALTER TABLE "capture_embeddings" DISABLE ROW LEVEL SECURITY')
    op.drop_table("capture_embeddings")
