def test_register_login(client):
    response = client.post(
        "/api/auth/register",
        json={"email": "test@user.com", "name": "Test User", "password": "password123"}
    )
    assert response.status_code == 201
    
    # Login
    response = client.post(
        "/api/auth/login",
        data={"username": "test@user.com", "password": "password123"}
    )
    assert response.status_code == 200
    token = response.json()["access_token"]
    assert token is not None
    
    return token

def test_create_project_and_task(client):
    token = test_register_login(client)
    headers = {"Authorization": f"Bearer {token}"}
    
    # create project
    response = client.post(
        "/api/projects",
        json={"name": "Test Project", "description": "Desc"},
        headers=headers
    )
    assert response.status_code == 201
    project_id = response.json()["id"]
    
    # create task
    response = client.post(
        "/api/tasks",
        json={"title": "Test Task", "description": "Task Desc", "project_id": project_id},
        headers=headers
    )
    assert response.status_code == 201
    
    # error test for unauthorized
    response = client.post("/api/projects", json={"name": "Fail"})
    assert response.status_code == 401
