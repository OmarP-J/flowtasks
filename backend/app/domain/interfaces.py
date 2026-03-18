from abc import ABC, abstractmethod
from typing import List, Optional, Any
from app.domain.entities import UserEntity, ProjectEntity, TaskEntity, CommentEntity

class IUserRepository(ABC):
    @abstractmethod
    def get_by_email(self, email: str) -> Optional[UserEntity]: pass
    
    @abstractmethod
    def get_by_id(self, user_id: int) -> Optional[UserEntity]: pass
    
    @abstractmethod
    def create(self, user_data: dict) -> UserEntity: pass
    
    @abstractmethod
    def search_by_name_or_email(self, query: str) -> List[UserEntity]: pass

class IProjectRepository(ABC):
    @abstractmethod
    def get_by_id(self, project_id: int) -> Optional[ProjectEntity]: pass
    
    @abstractmethod
    def create(self, project_data: dict) -> ProjectEntity: pass
    
    @abstractmethod
    def update(self, project_id: int, project_data: dict) -> ProjectEntity: pass
    
    @abstractmethod
    def delete(self, project_id: int) -> bool: pass
    
    @abstractmethod
    def add_member(self, project_id: int, user_id: int) -> bool: pass
    
    @abstractmethod
    def list_by_user(self, user_id: int) -> List[ProjectEntity]: pass

class ITaskRepository(ABC):
    @abstractmethod
    def get_by_id(self, task_id: int) -> Optional[TaskEntity]: pass
    
    @abstractmethod
    def create(self, task_data: dict) -> TaskEntity: pass
    
    @abstractmethod
    def update(self, task_id: int, task_data: dict) -> TaskEntity: pass
    
    @abstractmethod
    def delete(self, task_id: int) -> bool: pass
    
    @abstractmethod
    def list_by_project(self, project_id: int) -> List[TaskEntity]: pass

class ICommentRepository(ABC):
    @abstractmethod
    def get_by_id(self, comment_id: int) -> Optional[CommentEntity]: pass
    
    @abstractmethod
    def create(self, comment_data: dict) -> CommentEntity: pass
    
    @abstractmethod
    def update(self, comment_id: int, comment_data: dict) -> CommentEntity: pass
    
    @abstractmethod
    def delete(self, comment_id: int) -> bool: pass
    
    @abstractmethod
    def list_by_task(self, task_id: int) -> List[CommentEntity]: pass
