
from pydantic import BaseModel, ConfigDict
from typing import Optional


class ProductCreate(BaseModel):
    name: str
    description: Optional[str] = None
    price: float
    category: str
    image_url: Optional[str] = None
    is_available: bool = True


class ProductResponse(ProductCreate):
    id: int

    model_config = ConfigDict(from_attributes=True)
