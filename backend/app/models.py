from typing import Optional
from datetime import date, datetime
from sqlmodel import SQLModel, Field, Relationship


class Product(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    name: str
    price: float
    quantity: int = 0
    alert_threshold: Optional[int] = None
    expiry_date: Optional[date] = None


class Sale(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    date: datetime = Field(default_factory=datetime.utcnow)
    total: float
    payment_method: str


class SaleItem(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    sale_id: int = Field(foreign_key="sale.id")
    product_id: int = Field(foreign_key="product.id")
    quantity: int
    price: float


class Flow(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    date: date
    estimated_count: int
    peak_hour: Optional[str] = None
