from jose import JWTError, jwt
from fastapi import Depends
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session
from app.infrastructure.db.session import get_db
from app.infrastructure.db.repositories import UserRepository, ProjectRepository, TaskRepository, CommentRepository
from app.core.config import settings
from app.core.exceptions import UnauthorizedException
from app.domain.entities import UserEntity

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/auth/login")

def get_user_repository(db: Session = Depends(get_db)) -> UserRepository:
    return UserRepository(db)

def get_project_repository(db: Session = Depends(get_db)) -> ProjectRepository:
    return ProjectRepository(db)

def get_task_repository(db: Session = Depends(get_db)) -> TaskRepository:
    return TaskRepository(db)

def get_comment_repository(db: Session = Depends(get_db)) -> CommentRepository:
    return CommentRepository(db)

def get_current_user(token: str = Depends(oauth2_scheme), user_repo: UserRepository = Depends(get_user_repository)) -> UserEntity:
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=["HS256"])
        email: str = payload.get("sub")
        if email is None:
            raise UnauthorizedException()
    except JWTError:
        raise UnauthorizedException()
        
    user = user_repo.get_by_email(email=email)
    if user is None:
        raise UnauthorizedException()
    return user
