"""Populate MySQL science_questions from bundled curriculum content."""

from __future__ import annotations

import argparse
import sys

from sqlalchemy import delete
from sqlalchemy.exc import OperationalError

from app.database import Base, SessionLocal, engine
from app.models import ScienceQuestionRow
from app.question_content import build_all_question_dicts


def ensure_mysql_database(*, echo: bool = True) -> None:
    """Create DATABASE from the URL if it does not exist (MySQL only)."""

    import re

    import pymysql
    from sqlalchemy.engine.url import make_url

    from app.config import settings

    raw = settings.science_database_url
    if not raw.startswith("mysql+pymysql"):
        return

    url = make_url(raw)
    dbname = url.database
    if not dbname:
        return
    if not re.fullmatch(r"[A-Za-z0-9_]+", dbname):
        raise ValueError(f"Unsafe or unsupported database name in SCIENCE_DATABASE_URL: {dbname!r}")

    conn = pymysql.connect(
        host=url.host or "127.0.0.1",
        port=int(url.port or 3306),
        user=url.username or "root",
        password=url.password or "",
        charset="utf8mb4",
    )
    try:
        with conn.cursor() as cur:
            cur.execute(f"CREATE DATABASE IF NOT EXISTS `{dbname}` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci")
        conn.commit()
        if echo:
            print(f"MySQL database ready: {dbname}")
    finally:
        conn.close()


def run_seed(*, force: bool = False, echo: bool = True) -> int:
    ensure_mysql_database(echo=echo)
    Base.metadata.create_all(bind=engine)
    payloads = build_all_question_dicts()

    db = SessionLocal()
    try:
        if force:
            db.execute(delete(ScienceQuestionRow))
            db.commit()
            if echo:
                print("Cleared science_questions table (force mode).")

        existing = db.query(ScienceQuestionRow).count()
        if existing > 0 and not force:
            if echo:
                print(f"Database already holds {existing} rows. Use --force to replace.")
            return 0

        for payload in payloads:
            db.add(
                ScienceQuestionRow(
                    difficulty=str(payload["difficulty"]),
                    question_text=str(payload["question"]),
                    options=list(payload["options"]),  # type: ignore[arg-type]
                    answer_index=int(payload["answer"]),
                )
            )

        db.commit()
        if echo:
            print(f"Inserted {len(payloads)} rows into science_questions.")
        return len(payloads)
    except Exception:
        db.rollback()
        raise
    finally:
        db.close()


def main() -> None:
    parser = argparse.ArgumentParser(description="Seed science questions table.")
    parser.add_argument("--force", action="store_true", help="Delete existing rows then reseed.")
    args = parser.parse_args()
    run_seed(force=args.force)


def _explain_unknown_database(exc: OperationalError) -> None:
    orig = exc.orig
    errno = getattr(orig, "args", [None])[0]
    if errno != 1049:
        return
    print(
        "\nMySQL reports the database name in SCIENCE_DATABASE_URL does not exist (1049).\n"
        "Create it manually or re-run seed (it tries CREATE DATABASE IF NOT EXISTS for mysql+pymysql URLs).\n",
        file=sys.stderr,
    )


def _explain_mysql_auth_failure(exc: OperationalError) -> None:
    orig = exc.orig
    errno = getattr(orig, "args", [None])[0]
    if errno != 1045:
        return
    print(
        "\nMySQL refused the login (1045 Access denied).\n\n"
        "Fix `SCIENCE_DATABASE_URL` in backend/.env so user and password match your server, e.g.:\n"
        "  mysql+pymysql://USER:PASSWORD@127.0.0.1:3306/DATABASE?charset=utf8mb4\n\n"
        "- Create the DATABASE in MySQL if it does not exist yet.\n"
        "- Passwords with @, :, / or spaces must be URL-encoded (e.g. use Python: urllib.parse.quote_plus).\n"
        "- If you use XAMPP/WAMP with root and no password, try: mysql+pymysql://root@127.0.0.1:3306/cosmo_learn?charset=utf8mb4\n",
        file=sys.stderr,
    )


if __name__ == "__main__":
    try:
        main()
    except OperationalError as exc:
        _explain_mysql_auth_failure(exc)
        _explain_unknown_database(exc)
        errno = getattr(exc.orig, "args", [None])[0]
        if errno in (1045, 1049):
            raise SystemExit(1) from exc
        raise
