from pydantic import BaseModel, field_validator

DIFFICULTIES = ("cadet", "explorer", "pioneer")


class ScienceQuestionOut(BaseModel):
    id: int
    difficulty: str
    question: str
    options: list[str]
    answer: int


class BattlePackOut(BaseModel):
    difficulty: str
    limit: int
    questions: list[ScienceQuestionOut]


class LevelStatOut(BaseModel):
    difficulty: str
    count: int
    battle_limit_default: int


class ScienceConfigOut(BaseModel):
    difficulties: list[str]
    limits: dict[str, int]
    totals: dict[str, int]


class ScienceQuestionCreate(BaseModel):
    difficulty: str
    question: str
    options: list[str]
    answer: int

    @field_validator("difficulty")
    @classmethod
    def validate_difficulty(cls, v: str) -> str:
        if v not in DIFFICULTIES:
            raise ValueError("difficulty must be cadet, explorer, or pioneer")
        return v

    @field_validator("options")
    @classmethod
    def validate_options(cls, v: list[str]) -> list[str]:
        if len(v) != 4:
            raise ValueError("options must contain exactly four choices")
        return v

    @field_validator("answer")
    @classmethod
    def validate_answer(cls, v: int) -> int:
        if v not in (0, 1, 2, 3):
            raise ValueError("answer index must be 0-3")
        return v


class ScienceQuestionUpdate(BaseModel):
    question: str | None = None
    options: list[str] | None = None
    answer: int | None = None

    @field_validator("options")
    @classmethod
    def validate_optional_options(cls, v: list[str] | None) -> list[str] | None:
        if v is not None and len(v) != 4:
            raise ValueError("options must contain exactly four choices")
        return v

    @field_validator("answer")
    @classmethod
    def validate_optional_answer(cls, v: int | None) -> int | None:
        if v is not None and v not in (0, 1, 2, 3):
            raise ValueError("answer index must be 0-3")
        return v


class PaginationMeta(BaseModel):
    skip: int
    limit: int
    total: int


class ScienceQuestionList(BaseModel):
    items: list[ScienceQuestionOut]
    meta: PaginationMeta
