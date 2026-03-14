from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session, joinedload
from typing import List, Optional
from database.connection import get_db
from database.models import Interaction, HCP
from schemas.interaction import InteractionResponse, InteractionCreate, InteractionUpdate
from agent.tools.log_interaction import _simple_sentiment

router = APIRouter(prefix="/api/interactions", tags=["Interactions"])


@router.get("", response_model=List[InteractionResponse])
def list_interactions(
    hcp_id: Optional[int] = Query(None),
    limit: int = Query(50, ge=1, le=200),
    db: Session = Depends(get_db),
):
    query = db.query(Interaction).options(joinedload(Interaction.hcp))
    if hcp_id:
        query = query.filter(Interaction.hcp_id == hcp_id)
    return query.order_by(Interaction.interaction_date.desc()).limit(limit).all()


@router.get("/{interaction_id}", response_model=InteractionResponse)
def get_interaction(interaction_id: int, db: Session = Depends(get_db)):
    interaction = (
        db.query(Interaction)
        .options(joinedload(Interaction.hcp))
        .filter(Interaction.id == interaction_id)
        .first()
    )
    if not interaction:
        raise HTTPException(status_code=404, detail="Interaction not found")
    return interaction


@router.post("", response_model=InteractionResponse, status_code=201)
def create_interaction(data: InteractionCreate, db: Session = Depends(get_db)):
    hcp = db.query(HCP).filter(HCP.id == data.hcp_id).first()
    if not hcp:
        raise HTTPException(status_code=404, detail="HCP not found")

    interaction = Interaction(**data.model_dump())

    # Auto-compute sentiment from notes at save time
    if interaction.notes_raw:
        sentiment_label, sentiment_score = _simple_sentiment(interaction.notes_raw)
        interaction.sentiment_label = sentiment_label
        interaction.sentiment_score = sentiment_score
        interaction.notes_summary = interaction.notes_raw[:200] + ("..." if len(interaction.notes_raw) > 200 else "")

    db.add(interaction)
    db.commit()
    db.refresh(interaction)
    return db.query(Interaction).options(joinedload(Interaction.hcp)).filter(Interaction.id == interaction.id).first()


@router.put("/{interaction_id}", response_model=InteractionResponse)
def update_interaction(interaction_id: int, data: InteractionUpdate, db: Session = Depends(get_db)):
    interaction = db.query(Interaction).filter(Interaction.id == interaction_id).first()
    if not interaction:
        raise HTTPException(status_code=404, detail="Interaction not found")

    update_data = data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(interaction, field, value)

    db.commit()
    db.refresh(interaction)
    return db.query(Interaction).options(joinedload(Interaction.hcp)).filter(Interaction.id == interaction.id).first()


@router.delete("/{interaction_id}", status_code=204)
def delete_interaction(interaction_id: int, db: Session = Depends(get_db)):
    interaction = db.query(Interaction).filter(Interaction.id == interaction_id).first()
    if not interaction:
        raise HTTPException(status_code=404, detail="Interaction not found")
    db.delete(interaction)
    db.commit()
