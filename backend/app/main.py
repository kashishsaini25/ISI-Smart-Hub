from fastapi import FastAPI

app = FastAPI(
    title="ISI Smart Hub API",
    description="Backend for ISI (Indian Silicon Industry): catalog, AI assistant, billing, stock and reminders",
    version="0.1.0",
)

# Temporary sample products. Later these will come from the database.
SAMPLE_PRODUCTS = [
    {"id": 1, "name": "Milano Paver Mould", "category": "Paver mould", "size": "Standard"},
    {"id": 2, "name": "Zig-Zag Paver Mould", "category": "Paver mould", "size": "Standard"},
    {"id": 3, "name": "Phool Patti Tile Mould", "category": "Tile mould", "size": "12x12 inch"},
]


@app.get("/")
def home():
    return {"message": "Welcome to ISI Smart Hub API"}


@app.get("/health")
def health():
    return {"status": "ok"}


@app.get("/products")
def list_products():
    return SAMPLE_PRODUCTS


@app.get("/products/{product_id}")
def get_product(product_id: int):
    for product in SAMPLE_PRODUCTS:
        if product["id"] == product_id:
            return product
    return {"error": "Product not found"}