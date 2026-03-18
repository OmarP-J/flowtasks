from pydantic import BaseModel
from typing import Optional, List
from enum import Enum

class TaskState(str, Enum):
    PENDIENTE = "pendiente"
    EN_PROGRESO = "en progreso"
    COMPLETADA = "completada"

# We use Pydantic for Domain Entities here for simplicity, though they could be dataclasses
class UserEntity(BaseModel):
    id: Optional[int]
    email: str
    name: str
    is_active: bool = True

class ProjectEntity(BaseModel):
    id: Optional[int]
    name: str
    description: Optional[str]
    owner_id: int

class TaskEntity(BaseModel):
    id: Optional[int]
    title: str
    description: Optional[str]
    state: TaskState
    project_id: int
    assigned_to_id: Optional[int]

class CommentEntity(BaseModel):
    id: Optional[int]
    content: str
    task_id: int
    author_id: int
