"""Ice cream & artisanal dessert recipe endpoints linked to live Vanilla Marketplace products."""

import json
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import IceCreamRecipe, Product
from app.schemas import RecipeOut, RecipeProductCardOut


router = APIRouter(prefix="/api/recipes", tags=["recipes"])


def _serialize_recipe(recipe: IceCreamRecipe, prod_map: dict[str, Product]) -> RecipeOut:
    prod = prod_map.get(recipe.featured_product_slug)
    featured_card = (
        RecipeProductCardOut(
            id=prod.id,
            name=prod.name,
            slug=prod.slug,
            net_weight_label=prod.net_weight_label,
            price_inr=prod.price_inr,
            image_url=prod.image_url,
            image_alt=prod.image_alt,
        )
        if prod
        else None
    )
    return RecipeOut(
        id=recipe.id,
        title=recipe.title,
        slug=recipe.slug,
        category=recipe.category,
        prep_time=recipe.prep_time,
        churn_or_freeze_time=recipe.churn_or_freeze_time,
        servings=recipe.servings,
        difficulty=recipe.difficulty,
        featured_product_slug=recipe.featured_product_slug,
        featured_product=featured_card,
        image_url=recipe.image_url,
        image_alt=recipe.image_alt,
        short_description=recipe.short_description,
        flavor_notes=recipe.flavor_notes,
        ingredients=json.loads(recipe.ingredients_json),
        steps=json.loads(recipe.steps_json),
        chef_tips=recipe.chef_tips,
    )


@router.get("", response_model=list[RecipeOut])
def list_recipes(
    category: str | None = Query(default=None),
    db: Session = Depends(get_db),
) -> list[RecipeOut]:
    """List vanilla ice cream and gelato recipes with linked storefront ingredients."""
    stmt = select(IceCreamRecipe).order_by(IceCreamRecipe.id.asc())
    if category and category.lower() != "all":
        stmt = stmt.where(IceCreamRecipe.category == category)
    recipes = list(db.scalars(stmt).all())
    slugs = [r.featured_product_slug for r in recipes]
    products = list(db.scalars(select(Product).where(Product.slug.in_(slugs))).all()) if slugs else []
    prod_map = {p.slug: p for p in products}
    return [_serialize_recipe(r, prod_map) for r in recipes]


@router.get("/{slug}", response_model=RecipeOut)
def get_recipe(slug: str, db: Session = Depends(get_db)) -> RecipeOut:
    """Fetch a single ice cream recipe with full ingredients and preparation steps."""
    recipe = db.scalar(select(IceCreamRecipe).where(IceCreamRecipe.slug == slug))
    if recipe is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Recipe not found.")
    prod = db.scalar(select(Product).where(Product.slug == recipe.featured_product_slug))
    prod_map = {prod.slug: prod} if prod else {}
    return _serialize_recipe(recipe, prod_map)
