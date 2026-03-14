from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime


# ---------- HCP Schemas ----------
class HCPBase(BaseModel):
    first_name: str
    last_name: str
    specialty: str
    organization: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    address: Optional[str] = None


class HCPCreate(HCPBase):
    pass


class HCPResponse(HCPBase):
    id: int
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True


# ---------- Interaction Schemas ----------
class InteractionBase(BaseModel):
    hcp_id: int
    rep_name: str = "Field Rep"
    interaction_type: str = Field(..., description="call, visit, email, or conference")
    interaction_date: Optional[datetime] = None
    notes_raw: Optional[str] = None
    products_discussed: Optional[List[str]] = []
    follow_up_date: Optional[datetime] = None


class InteractionCreate(InteractionBase):
    pass


class InteractionUpdate(BaseModel):
    rep_name: Optional[str] = None
    interaction_type: Optional[str] = None
    interaction_date: Optional[datetime] = None
    notes_raw: Optional[str] = None
    products_discussed: Optional[List[str]] = None
    follow_up_date: Optional[datetime] = None
    follow_up_actions: Optional[List[str]] = None


class InteractionResponse(BaseModel):
    id: int
    hcp_id: int
    rep_name: str
    interaction_type: str
    interaction_date: Optional[datetime] = None
    notes_raw: Optional[str] = None
    notes_summary: Optional[str] = None
    sentiment_score: Optional[float] = None
    sentiment_label: Optional[str] = None
    key_topics: Optional[List[str]] = []
    products_discussed: Optional[List[str]] = []
    follow_up_actions: Optional[List[str]] = []
    follow_up_date: Optional[datetime] = None
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None
    hcp: Optional[HCPResponse] = None

    class Config:
        from_attributes = True


class InteractionEditResponse(BaseModel):
    id: int
    interaction_id: int
    field_changed: str
    old_value: Optional[str] = None
    new_value: Optional[str] = None
    edited_at: Optional[datetime] = None

    class Config:
        from_attributes = True


# ---------- Chat Schemas ----------
class ChatRequest(BaseModel):
    message: str
    hcp_id: Optional[int] = None
    interaction_id: Optional[int] = None


class ChatResponse(BaseModel):
    response: str
    tool_calls: Optional[List[dict]] = []
    interaction_data: Optional[dict] = None


# ---------- Product Schemas ----------
class ProductResponse(BaseModel):
    id: int
    name: str
    category: Optional[str] = None
    description: Optional[str] = None

    class Config:
        from_attributes = True
