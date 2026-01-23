from pydantic import BaseModel, Field
from typing import Optional, List

class Credits(BaseModel):
    directors: List[str]
    cast: List[str]
    writers: List[str]

class Movie(BaseModel):
    title: str
    score: Optional[int] = None
    date_watched: Optional[str] = None
    added_date: Optional[str] = None
    keywords: Optional[List[str]] = None
    description: Optional[str] = None
    credits: Optional[Credits] = None

class AISuggestion(BaseModel):
    skip: bool = False

class MovieUpdate(BaseModel):
    title: str
    new_score: Optional[int] = None
    new_list: Optional[str] = None

class PreferencesUpdate(BaseModel):
    genres: List[str]
    keywords: List[str]
    comments: Optional[str] = None
    more_like_titles: List[str] = Field(default_factory=list)
    less_like_titles: List[str] = Field(default_factory=list)
    hidden_genres: List[str] = Field(default_factory=list)
    hidden_directors: List[str] = Field(default_factory=list)
    hidden_actors: List[str] = Field(default_factory=list)
    surprise_level: int = 50
    avoid_repeat_genre: bool = False
