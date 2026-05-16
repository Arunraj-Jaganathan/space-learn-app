from __future__ import annotations

import random
from typing import Annotated

from fastapi import APIRouter, Depends, Header, HTTPException, Query, Response, status
from sqlalchemy import func, select, text
from sqlalchemy.orm import Session

from app.config import settings
from app.database import get_db
from app.models import ScienceQuestionRow
from app.schemas import (
    DIFFICULTIES,
    BattlePackOut,
    PaginationMeta,
    ScienceConfigOut,
    ScienceQuestionCreate,
    ScienceQuestionList,
    ScienceQuestionOut,
    ScienceQuestionUpdate,
)

router = APIRouter()

BATTLE_LIMITS: dict[str, int] = {"cadet": 5, "explorer": 7, "pioneer": 10}


def require_admin(x_admin_token: Annotated[str | None, Header(alias="X-Admin-Token")] = None) -> None:
    expected = settings.science_admin_token
    if not expected:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Admin token is not configured on the server.")
    if not x_admin_token or x_admin_token != expected:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid or missing admin token.")


def _normalize_difficulty(difficulty: str) -> str:
    d = difficulty.lower().strip()
    if d not in DIFFICULTIES:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"Unknown difficulty '{difficulty}'.")
    return d


def _row_to_out(row: ScienceQuestionRow) -> ScienceQuestionOut:
    return ScienceQuestionOut(
        id=row.id,
        difficulty=row.difficulty,
        question=row.question_text,
        options=list(row.options),
        answer=row.answer_index,
    )


@router.get("/health")
def science_health(db: Session = Depends(get_db)) -> dict[str, bool | str]:
    try:
        db.execute(text("SELECT 1"))
        return {"status": "ok", "database": True}
    except Exception:
        return {"status": "degraded", "database": False}


@router.get("/config", response_model=ScienceConfigOut)
def science_config(db: Session = Depends(get_db)) -> ScienceConfigOut:
    totals: dict[str, int] = {}
    for d in DIFFICULTIES:
        n = db.scalar(select(func.count()).select_from(ScienceQuestionRow).where(ScienceQuestionRow.difficulty == d)) or 0
        totals[d] = int(n)

    return ScienceConfigOut(difficulties=list(DIFFICULTIES), limits=dict(BATTLE_LIMITS), totals=totals)


@router.get("/battle-pack/{difficulty}", response_model=BattlePackOut)
def battle_pack(
    difficulty: str,
    limit: int | None = Query(default=None, ge=1, le=50),
    db: Session = Depends(get_db),
) -> BattlePackOut:
    d = _normalize_difficulty(difficulty)
    cap = limit if limit is not None else BATTLE_LIMITS[d]

    rows = db.scalars(select(ScienceQuestionRow).where(ScienceQuestionRow.difficulty == d)).all()
    if len(rows) < cap:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=f"Not enough questions for '{d}' in database (need {cap}, have {len(rows)}). Run the seed script.",
        )

    picked = random.sample(rows, k=cap)
    return BattlePackOut(
        difficulty=d,
        limit=cap,
        questions=[_row_to_out(r) for r in picked],
    )


@router.get("/questions/{difficulty}", response_model=ScienceQuestionList)
def list_questions(
    difficulty: str,
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=50, ge=1, le=200),
    db: Session = Depends(get_db),
) -> ScienceQuestionList:
    d = _normalize_difficulty(difficulty)
    total = db.scalar(select(func.count()).select_from(ScienceQuestionRow).where(ScienceQuestionRow.difficulty == d)) or 0

    rows = db.scalars(
        select(ScienceQuestionRow)
        .where(ScienceQuestionRow.difficulty == d)
        .order_by(ScienceQuestionRow.id.asc())
        .offset(skip)
        .limit(limit)
    ).all()

    return ScienceQuestionList(
        items=[_row_to_out(r) for r in rows],
        meta=PaginationMeta(skip=skip, limit=limit, total=int(total)),
    )


@router.get("/questions/{difficulty}/{question_id}", response_model=ScienceQuestionOut)
def get_question(difficulty: str, question_id: int, db: Session = Depends(get_db)) -> ScienceQuestionOut:
    d = _normalize_difficulty(difficulty)
    row = db.get(ScienceQuestionRow, question_id)
    if not row or row.difficulty != d:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Question not found.")
    return _row_to_out(row)


@router.post("/questions", response_model=ScienceQuestionOut, status_code=status.HTTP_201_CREATED)
def create_question(
    body: ScienceQuestionCreate,
    db: Session = Depends(get_db),
    _auth: None = Depends(require_admin),
) -> ScienceQuestionOut:
    d = _normalize_difficulty(body.difficulty)
    row = ScienceQuestionRow(
        difficulty=d,
        question_text=body.question,
        options=body.options,
        answer_index=body.answer,
    )
    db.add(row)
    db.commit()
    db.refresh(row)
    return _row_to_out(row)


@router.put("/questions/{question_id}", response_model=ScienceQuestionOut)
def update_question(
    question_id: int,
    body: ScienceQuestionUpdate,
    db: Session = Depends(get_db),
    _auth: None = Depends(require_admin),
) -> ScienceQuestionOut:
    row = db.get(ScienceQuestionRow, question_id)
    if not row:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Question not found.")

    if body.question is not None:
        row.question_text = body.question
    if body.options is not None:
        if len(body.options) != 4:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="options must have length 4.")
        row.options = body.options
    if body.answer is not None:
        if body.answer not in (0, 1, 2, 3):
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="answer must be 0-3.")
        row.answer_index = body.answer

    db.commit()
    db.refresh(row)
    return _row_to_out(row)


@router.delete("/questions/{question_id}", response_class=Response)
def delete_question(
    question_id: int,
    db: Session = Depends(get_db),
    _auth: None = Depends(require_admin),
) -> Response:
    row = db.get(ScienceQuestionRow, question_id)
    if not row:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Question not found.")
    db.delete(row)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
