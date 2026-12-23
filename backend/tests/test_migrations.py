from pathlib import Path

from alembic import command
from alembic.config import Config
from sqlalchemy import create_engine, inspect, text


def test_alembic_chain_upgrades_a_clean_sqlite_database(monkeypatch, tmp_path: Path) -> None:
    project_root = Path(__file__).resolve().parents[2]
    backend_root = project_root / "backend"
    config = Config(str(project_root / "backend" / "alembic.ini"))
    config.set_main_option("script_location", str(backend_root / "migrations"))
    migration_db = tmp_path / "migration_verification.db"
    monkeypatch.setenv("MIGRATIONS_DATABASE_URL", f"sqlite:///{migration_db.as_posix()}")

    command.upgrade(config, "head")
    engine = create_engine(f"sqlite:///{migration_db.as_posix()}")
    with engine.connect() as connection:
        revision = connection.execute(text("SELECT version_num FROM alembic_version")).scalar_one()
    assert revision == "0008_capture_embeddings"
    tables = set(inspect(engine).get_table_names())
    assert {"life_goals", "life_projects", "life_project_tasks", "habits", "habit_check_ins", "capture_embeddings"} <= tables
    engine.dispose()
