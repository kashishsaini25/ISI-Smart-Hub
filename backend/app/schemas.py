from pydantic import BaseModel, ConfigDict


class ProductPublic(BaseModel):
    """What customers see. Rates and stock stay private for the owner panel."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    code: str | None
    category: str
    category_slug: str | None
    size: str | None
    unit: str
    description: str | None
    image_url: str | None