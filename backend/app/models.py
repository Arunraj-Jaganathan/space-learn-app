from sqlalchemy import JSON, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base


class ScienceQuestionRow(Base):
    __tablename__ = "science_questions"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    difficulty: Mapped[str] = mapped_column(String(32), index=True, nullable=False)
    question_text: Mapped[str] = mapped_column(Text, nullable=False)
    options: Mapped[list] = mapped_column(JSON, nullable=False)
    answer_index: Mapped[int] = mapped_column(Integer, nullable=False)
