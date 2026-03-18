import pytest
from unittest.mock import MagicMock
from app.api.routers import search_users, register
from app.api.schemas import UserCreate
from app.domain.entities import UserEntity
from app.core.exceptions import HTTPException

def test_search_users_mocked():
    mock_repo = MagicMock()
    mock_repo.search_by_name_or_email.return_value = [UserEntity(id=1, email="test@test.com", name="Test")]
    
    mock_user = UserEntity(id=2, email="admin@test.com", name="Admin")
    
    result = search_users(query="test", repo=mock_repo, current_user=mock_user)
    assert len(result) == 1
    assert result[0].email == "test@test.com"

def test_search_users_short_query():
    mock_repo = MagicMock()
    mock_user = UserEntity(id=2, email="admin@test.com", name="Admin")
    
    with pytest.raises(HTTPException) as excinfo:
        search_users(query="te", repo=mock_repo, current_user=mock_user)
    assert excinfo.value.status_code == 400

def test_register_mocked():
    mock_repo = MagicMock()
    mock_repo.get_by_email.return_value = None
    mock_repo.create.return_value = UserEntity(id=1, email="new@test.com", name="New User")
    
    user_in = UserCreate(email="new@test.com", name="New User", password="password123")
    result = register(user_in=user_in, repo=mock_repo)
    
    assert result.id == 1
    assert result.email == "new@test.com"
