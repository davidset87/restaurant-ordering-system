
from fastapi import FastAPI

from app.database import Base, engine

# Import database models
from app.models.product import Product
from app.models.order import Order, OrderItem

# Import API routers
from app.routers.products import router as products_router
from app.routers.orders import router as orders_router

# Create database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Restaurant Ordering System API",
    description="API for managing restaurant products and customer orders.",
    version="1.0.0"
)

# Register API routers
app.include_router(products_router)
app.include_router(orders_router)


@app.get("/")
def root():
    return {
        "message": "Welcome to Restaurant Ordering System API",
        "status": "running"
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy"
    }
