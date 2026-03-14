from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from database.connection import get_db
from database.models import HCP, Product
from schemas.interaction import HCPResponse, HCPCreate, ProductResponse

router = APIRouter(prefix="/api/hcps", tags=["HCPs"])


@router.get("", response_model=List[HCPResponse])
def list_hcps(db: Session = Depends(get_db)):
    return db.query(HCP).order_by(HCP.last_name).all()


@router.get("/{hcp_id}", response_model=HCPResponse)
def get_hcp(hcp_id: int, db: Session = Depends(get_db)):
    hcp = db.query(HCP).filter(HCP.id == hcp_id).first()
    if not hcp:
        raise HTTPException(status_code=404, detail="HCP not found")
    return hcp


@router.post("", response_model=HCPResponse, status_code=201)
def create_hcp(data: HCPCreate, db: Session = Depends(get_db)):
    hcp = HCP(**data.model_dump())
    db.add(hcp)
    db.commit()
    db.refresh(hcp)
    return hcp


products_router = APIRouter(prefix="/api/products", tags=["Products"])


@products_router.get("", response_model=List[ProductResponse])
def list_products(db: Session = Depends(get_db)):
    return db.query(Product).order_by(Product.name).all()
