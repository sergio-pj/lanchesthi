from fastapi import FastAPI, HTTPException
from typing import List, Optional
from datetime import date, datetime
from sqlmodel import Session, select

from .database import engine, create_db_and_tables
from .models import Product, Sale, SaleItem, Flow

app = FastAPI(title="Lanchonete - Backend MVP")


@app.on_event("startup")
def on_startup():
    create_db_and_tables()


@app.post("/products/", response_model=Product)
def create_product(product: Product):
    with Session(engine) as session:
        session.add(product)
        session.commit()
        session.refresh(product)
        return product


@app.get("/products/", response_model=List[Product])
def list_products():
    with Session(engine) as session:
        products = session.exec(select(Product)).all()
        return products


@app.get("/products/{product_id}", response_model=Product)
def get_product(product_id: int):
    with Session(engine) as session:
        product = session.get(Product, product_id)
        if not product:
            raise HTTPException(status_code=404, detail="Product not found")
        return product


@app.put("/products/{product_id}", response_model=Product)
def update_product(product_id: int, updated: Product):
    with Session(engine) as session:
        product = session.get(Product, product_id)
        if not product:
            raise HTTPException(status_code=404, detail="Product not found")
        product.name = updated.name
        product.price = updated.price
        product.quantity = updated.quantity
        product.alert_threshold = updated.alert_threshold
        product.expiry_date = updated.expiry_date
        session.add(product)
        session.commit()
        session.refresh(product)
        return product


@app.delete("/products/{product_id}")
def delete_product(product_id: int):
    with Session(engine) as session:
        product = session.get(Product, product_id)
        if not product:
            raise HTTPException(status_code=404, detail="Product not found")
        session.delete(product)
        session.commit()
        return {"ok": True}


class SaleCreateItem(SQLModel):
    product_id: int
    quantity: int


class SaleCreate(SQLModel):
    items: List[SaleCreateItem]
    payment_method: str


@app.post("/sales/")
def create_sale(payload: SaleCreate):
    with Session(engine) as session:
        total = 0.0
        sale = Sale(total=0.0, payment_method=payload.payment_method)
        session.add(sale)
        session.commit()
        session.refresh(sale)

        for it in payload.items:
            product = session.get(Product, it.product_id)
            if not product:
                raise HTTPException(status_code=404, detail=f"Product {it.product_id} not found")
            if product.quantity < it.quantity:
                raise HTTPException(status_code=400, detail=f"Not enough stock for {product.name}")
            line_total = product.price * it.quantity
            total += line_total
            product.quantity -= it.quantity
            sale_item = SaleItem(sale_id=sale.id, product_id=product.id, quantity=it.quantity, price=product.price)
            session.add(sale_item)
            session.add(product)

        sale.total = total
        session.add(sale)
        session.commit()
        session.refresh(sale)
        return {"sale_id": sale.id, "total": sale.total}


@app.get("/sales/")
def list_sales(date_str: Optional[str] = None):
    with Session(engine) as session:
        query = select(Sale)
        if date_str:
            try:
                d = datetime.fromisoformat(date_str)
                start = datetime(d.year, d.month, d.day)
                end = datetime(d.year, d.month, d.day, 23, 59, 59)
                query = select(Sale).where(Sale.date >= start, Sale.date <= end)
            except Exception:
                raise HTTPException(status_code=400, detail="Invalid date format. Use ISO format YYYY-MM-DD")
        sales = session.exec(query).all()
        return sales


@app.get("/cash/")
def cash_summary(date_str: Optional[str] = None):
    with Session(engine) as session:
        query = select(Sale)
        if date_str:
            try:
                d = datetime.fromisoformat(date_str)
                start = datetime(d.year, d.month, d.day)
                end = datetime(d.year, d.month, d.day, 23, 59, 59)
                query = select(Sale).where(Sale.date >= start, Sale.date <= end)
            except Exception:
                raise HTTPException(status_code=400, detail="Invalid date format. Use ISO format YYYY-MM-DD")
        sales = session.exec(query).all()
        total = sum(s.total for s in sales)
        by_payment = {}
        for s in sales:
            by_payment.setdefault(s.payment_method, 0)
            by_payment[s.payment_method] += s.total
        return {"date": date_str or "all", "total": total, "by_payment": by_payment}


@app.post("/flow/")
def record_flow(flow: Flow):
    with Session(engine) as session:
        session.add(flow)
        session.commit()
        session.refresh(flow)
        return flow


@app.get("/flow/")
def get_flow(date_str: Optional[str] = None):
    with Session(engine) as session:
        query = select(Flow)
        if date_str:
            try:
                d = date.fromisoformat(date_str)
                query = select(Flow).where(Flow.date == d)
            except Exception:
                raise HTTPException(status_code=400, detail="Invalid date format. Use YYYY-MM-DD")
        flows = session.exec(query).all()
        return flows
