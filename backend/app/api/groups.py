from fastapi import APIRouter, HTTPException

from app.integrations.mospoly.storage import load_groups

router = APIRouter(
    prefix="/groups",
    tags=["Groups"],
)

@router.get("")
def get_groups() -> list[str]:
    groups = load_groups()
    
    if groups is None:
        raise HTTPException(
            status_code=503,
            detail="Groups data is unavailable",
        )
    
    return groups
    