from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from typing import List
from datetime import timedelta
from app.api.schemas import (UserCreate, UserResponse, ProjectCreate, ProjectResponse, 
                             TaskCreate, TaskResponse, TaskUpdate, CommentCreate, CommentResponse, Token)
from app.api.dependencies import (get_user_repository, get_project_repository, get_task_repository, 
                                  get_comment_repository, get_current_user)
from app.infrastructure.db.repositories import (UserRepository, ProjectRepository, TaskRepository, CommentRepository)
from app.core.security import verify_password, create_access_token
from app.core.exceptions import ForbiddenException, NotFoundException, UnauthorizedException
from app.domain.entities import UserEntity

router = APIRouter()

# --- Auth & Users ---
@router.post("/auth/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
def register(user_in: UserCreate, repo: UserRepository = Depends(get_user_repository)):
    if repo.get_by_email(user_in.email):
        raise HTTPException(status_code=400, detail="Email already registered")
    user = repo.create({"email": user_in.email, "name": user_in.name, "password": user_in.password})
    return user

@router.post("/auth/login", response_model=Token)
def login(form_data: OAuth2PasswordRequestForm = Depends(), repo: UserRepository = Depends(get_user_repository)):
    user = repo.get_model_by_email(form_data.username)
    if not user or not verify_password(form_data.password, user.hashed_password):
        raise UnauthorizedException("Incorrect email or password")
    
    access_token = create_access_token(data={"sub": user.email})
    return {"access_token": access_token, "token_type": "bearer"}

@router.get("/users/search", response_model=List[UserResponse])
def search_users(query: str, repo: UserRepository = Depends(get_user_repository), current_user: UserEntity = Depends(get_current_user)):
    if len(query) < 3:
        raise HTTPException(status_code=400, detail="Query must be at least 3 characters")
    users = repo.search_by_name_or_email(query)
    return users

# --- Projects ---
@router.post("/projects", response_model=ProjectResponse, status_code=status.HTTP_201_CREATED)
def create_project(project_in: ProjectCreate, repo: ProjectRepository = Depends(get_project_repository), current_user: UserEntity = Depends(get_current_user)):
    return repo.create({"name": project_in.name, "description": project_in.description, "owner_id": current_user.id})

@router.get("/projects", response_model=List[ProjectResponse])
def list_projects(repo: ProjectRepository = Depends(get_project_repository), current_user: UserEntity = Depends(get_current_user)):
    return repo.list_by_user(current_user.id)

@router.delete("/projects/{project_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_project(project_id: int, repo: ProjectRepository = Depends(get_project_repository), current_user: UserEntity = Depends(get_current_user)):
    project = repo.get_by_id(project_id)
    if not project:
        raise NotFoundException("Project")
    if project.owner_id != current_user.id:
        raise ForbiddenException("Only owner can delete project")
    repo.delete(project_id)

# --- Tasks ---
@router.post("/tasks", response_model=TaskResponse, status_code=status.HTTP_201_CREATED)
def create_task(task_in: TaskCreate, repo: TaskRepository = Depends(get_task_repository), current_user: UserEntity = Depends(get_current_user)):
    return repo.create({"title": task_in.title, "description": task_in.description, "project_id": task_in.project_id, "assigned_to_id": task_in.assigned_to_id})

@router.put("/tasks/{task_id}", response_model=TaskResponse)
def update_task(task_id: int, task_in: TaskUpdate, repo: TaskRepository = Depends(get_task_repository), proj_repo: ProjectRepository = Depends(get_project_repository), current_user: UserEntity = Depends(get_current_user)):
    task = repo.get_by_id(task_id)
    if not task: raise NotFoundException("Task")
    
    project = proj_repo.get_by_id(task.project_id)
    if project.owner_id != current_user.id and task.assigned_to_id != current_user.id:
        raise ForbiddenException("Not allowed to edit task")
        
    update_data = task_in.model_dump(exclude_unset=True)
    return repo.update(task_id, update_data)

@router.delete("/tasks/{task_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_task(task_id: int, repo: TaskRepository = Depends(get_task_repository), proj_repo: ProjectRepository = Depends(get_project_repository), current_user: UserEntity = Depends(get_current_user)):
    task = repo.get_by_id(task_id)
    if not task: raise NotFoundException("Task")
    
    project = proj_repo.get_by_id(task.project_id)
    if project.owner_id != current_user.id and task.assigned_to_id != current_user.id:
        raise ForbiddenException("Not allowed to delete task")
        
    repo.delete(task_id)

# --- Comments ---
@router.post("/comments", response_model=CommentResponse, status_code=status.HTTP_201_CREATED)
def create_comment(comment_in: CommentCreate, repo: CommentRepository = Depends(get_comment_repository), current_user: UserEntity = Depends(get_current_user)):
    return repo.create({"content": comment_in.content, "task_id": comment_in.task_id, "author_id": current_user.id})
