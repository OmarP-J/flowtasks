from sqlalchemy.orm import Session
from sqlalchemy import or_
from typing import List, Optional
from app.domain.entities import UserEntity, ProjectEntity, TaskEntity, CommentEntity
from app.domain.interfaces import (IUserRepository, IProjectRepository, ITaskRepository, ICommentRepository)
from app.infrastructure.db.models.all_models import User, Project, Task, Comment
from app.core.security import get_password_hash

class UserRepository(IUserRepository):
    def __init__(self, db: Session):
        self.db = db
        
    def _to_entity(self, model: User) -> Optional[UserEntity]:
        if not model: return None
        return UserEntity(id=model.id, email=model.email, name=model.name, is_active=model.is_active)

    def get_by_email(self, email: str) -> Optional[UserEntity]:
        user = self.db.query(User).filter(User.email == email).first()
        if user:
            # We return model here sometimes for auth, let's return entity for interface
            return self._to_entity(user)
        return None
        
    def get_model_by_email(self, email: str) -> Optional[User]:
        return self.db.query(User).filter(User.email == email).first()

    def get_by_id(self, user_id: int) -> Optional[UserEntity]:
        return self._to_entity(self.db.query(User).filter(User.id == user_id).first())

    def create(self, user_data: dict) -> UserEntity:
        hashed_password = get_password_hash(user_data["password"])
        db_user = User(email=user_data["email"], name=user_data["name"], hashed_password=hashed_password)
        self.db.add(db_user)
        self.db.commit()
        self.db.refresh(db_user)
        return self._to_entity(db_user)

    def search_by_name_or_email(self, query: str) -> List[UserEntity]:
        users = self.db.query(User).filter(
            or_(User.name.ilike(f"%{query}%"), User.email.ilike(f"%{query}%"))
        ).all()
        return [self._to_entity(u) for u in users]

class ProjectRepository(IProjectRepository):
    def __init__(self, db: Session):
        self.db = db

    def _to_entity(self, model: Project) -> Optional[ProjectEntity]:
        if not model: return None
        return ProjectEntity(id=model.id, name=model.name, description=model.description, owner_id=model.owner_id)

    def get_by_id(self, project_id: int) -> Optional[ProjectEntity]:
        return self._to_entity(self.db.query(Project).filter(Project.id == project_id).first())
        
    def get_model_by_id(self, project_id: int) -> Optional[Project]:
        return self.db.query(Project).filter(Project.id == project_id).first()

    def create(self, dict_data: dict) -> ProjectEntity:
        obj = Project(**dict_data)
        self.db.add(obj)
        self.db.commit()
        self.db.refresh(obj)
        return self._to_entity(obj)

    def update(self, project_id: int, dict_data: dict) -> ProjectEntity:
        obj = self.db.query(Project).filter(Project.id == project_id).first()
        for k, v in dict_data.items():
            setattr(obj, k, v)
        self.db.commit()
        self.db.refresh(obj)
        return self._to_entity(obj)

    def delete(self, project_id: int) -> bool:
        obj = self.db.query(Project).filter(Project.id == project_id).first()
        if obj:
            self.db.delete(obj)
            self.db.commit()
            return True
        return False

    def add_member(self, project_id: int, user_id: int) -> bool:
        project = self.db.query(Project).filter(Project.id == project_id).first()
        user = self.db.query(User).filter(User.id == user_id).first()
        if project and user:
            project.members.append(user)
            self.db.commit()
            return True
        return False

    def list_by_user(self, user_id: int) -> List[ProjectEntity]:
        # get projects where user is owner or member
        owned = self.db.query(Project).filter(Project.owner_id == user_id).all()
        # simplified: only owned for this example
        return [self._to_entity(p) for p in owned]

class TaskRepository(ITaskRepository):
    def __init__(self, db: Session):
        self.db = db

    def _to_entity(self, model: Task) -> Optional[TaskEntity]:
        if not model: return None
        return TaskEntity(**{k: getattr(model, k) for k in TaskEntity.model_fields.keys() if hasattr(model, k)})

    def get_by_id(self, task_id: int) -> Optional[TaskEntity]:
        return self._to_entity(self.db.query(Task).filter(Task.id == task_id).first())

    def create(self, dict_data: dict) -> TaskEntity:
        obj = Task(**dict_data)
        self.db.add(obj)
        self.db.commit()
        self.db.refresh(obj)
        return self._to_entity(obj)

    def update(self, task_id: int, dict_data: dict) -> TaskEntity:
        obj = self.db.query(Task).filter(Task.id == task_id).first()
        for k, v in dict_data.items():
            setattr(obj, k, v)
        self.db.commit()
        self.db.refresh(obj)
        return self._to_entity(obj)

    def delete(self, task_id: int) -> bool:
        obj = self.db.query(Task).filter(Task.id == task_id).first()
        if obj:
            self.db.delete(obj)
            self.db.commit()
            return True
        return False

    def list_by_project(self, project_id: int) -> List[TaskEntity]:
        tasks = self.db.query(Task).filter(Task.project_id == project_id).all()
        return [self._to_entity(t) for t in tasks]

class CommentRepository(ICommentRepository):
    def __init__(self, db: Session):
        self.db = db

    def _to_entity(self, model: Comment) -> Optional[CommentEntity]:
        if not model: return None
        return CommentEntity(id=model.id, content=model.content, task_id=model.task_id, author_id=model.author_id)

    def get_by_id(self, comment_id: int) -> Optional[CommentEntity]:
        return self._to_entity(self.db.query(Comment).filter(Comment.id == comment_id).first())

    def create(self, dict_data: dict) -> CommentEntity:
        obj = Comment(**dict_data)
        self.db.add(obj)
        self.db.commit()
        self.db.refresh(obj)
        return self._to_entity(obj)

    def update(self, comment_id: int, dict_data: dict) -> CommentEntity:
        obj = self.db.query(Comment).filter(Comment.id == comment_id).first()
        for k, v in dict_data.items():
            setattr(obj, k, v)
        self.db.commit()
        self.db.refresh(obj)
        return self._to_entity(obj)

    def delete(self, comment_id: int) -> bool:
        obj = self.db.query(Comment).filter(Comment.id == comment_id).first()
        if obj:
            self.db.delete(obj)
            self.db.commit()
            return True
        return False

    def list_by_task(self, task_id: int) -> List[CommentEntity]:
        comments = self.db.query(Comment).filter(Comment.task_id == task_id).all()
        return [self._to_entity(c) for c in comments]
