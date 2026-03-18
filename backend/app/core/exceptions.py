from fastapi import HTTPException, status

class FlowTasksException(HTTPException):
    def __init__(self, status_code: int, detail: str):
        super().__init__(status_code=status_code, detail=detail)

class NotFoundException(FlowTasksException):
    def __init__(self, item: str):
        super().__init__(status_code=status.HTTP_404_NOT_FOUND, detail=f"{item} not found")

class UnauthorizedException(FlowTasksException):
    def __init__(self, detail: str = "Could not validate credentials"):
        super().__init__(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=detail,
        )

class ForbiddenException(FlowTasksException):
    def __init__(self, detail: str = "Not enough permissions"):
        super().__init__(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=detail,
        )
