export const ingredientImages = {
  bases: {
    "Classic Hand Tossed": "https://images.unsplash.com/photo-1595854341625-f33ee10dbf94?w=400&fit=crop&q=80",
    "Thin Crust": "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=400&fit=crop&q=80",
    "Cheese Burst": "https://images.unsplash.com/photo-1585238342024-78d387f4a707?w=400&fit=crop&q=80",
    "Pan Base": "https://images.unsplash.com/photo-1604068549290-dea0e4a305ca?w=400&fit=crop&q=80",
    "Wheat Base": "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400&fit=crop&q=80",
    "Stuffed Crust": "https://images.unsplash.com/photo-1571407970349-bc81e7e96d47?w=400&fit=crop&q=80"
  },
  sauces: {
    "Tomato Sauce": "https://www.themealdb.com/images/ingredients/Tomato%20sauce.png",
    "BBQ Sauce": "https://www.themealdb.com/images/ingredients/Barbeque%20sauce.png",
    "White Sauce": "https://www.themealdb.com/images/ingredients/Sour%20Cream.png",
    "Pesto Sauce": "https://images.unsplash.com/photo-1592663527359-cf6642f54cff?w=400&fit=crop&q=80",
    "Spicy Sauce": "https://www.themealdb.com/images/ingredients/Tabasco%20Sauce.png"
  },
  cheeses: {
    "Mozzarella": "https://www.themealdb.com/images/ingredients/Mozzarella.png",
    "Cheddar": "https://www.themealdb.com/images/ingredients/Cheddar%20Cheese.png",
    "Parmesan": "https://www.themealdb.com/images/ingredients/Parmesan.png",
    "Gouda": "https://www.themealdb.com/images/ingredients/Gouda%20cheese.png",
    "Vegan Cheese": "https://images.unsplash.com/photo-1550583724-b2692b85b150?w=400&fit=crop&q=80"
  },
  veggies: {
    "Onion": "https://www.themealdb.com/images/ingredients/Onion.png",
    "Capsicum": "https://www.themealdb.com/images/ingredients/Green%20Pepper.png",
    "Tomato": "https://www.themealdb.com/images/ingredients/Tomato.png",
    "Mushroom": "https://www.themealdb.com/images/ingredients/Mushroom.png",
    "Olive": "https://www.themealdb.com/images/ingredients/Olive.png",
    "Jalapeno": "https://www.themealdb.com/images/ingredients/Jalapeno.png",
    "Corn": "https://www.themealdb.com/images/ingredients/Sweetcorn.png",
    "Paneer": "https://www.themealdb.com/images/ingredients/Paneer.png"
  },
  meats: {
    "Chicken": "https://www.themealdb.com/images/ingredients/Chicken.png",
    "Pepperoni": "https://www.themealdb.com/images/ingredients/Chorizo.png",
    "Sausage": "https://www.themealdb.com/images/ingredients/Sausages.png",
    "Bacon": "https://www.themealdb.com/images/ingredients/Bacon.png"
  },
  placeholders: {
    base: "https://images.unsplash.com/photo-1595854341625-f33ee10dbf94?w=400&fit=crop&q=80",
    sauce: "https://www.themealdb.com/images/ingredients/Tomato%20sauce.png",
    cheese: "https://www.themealdb.com/images/ingredients/Mozzarella.png",
    veggie: "https://www.themealdb.com/images/ingredients/Tomato.png",
    meat: "https://www.themealdb.com/images/ingredients/Chicken.png"
  }
};

export const getIngredientImage = (category, name) => {
  // Normalize category names from the API (e.g. 'base', 'veggie' to match our dictionary keys)
  let normalizedCategory = category;
  if (category === 'base') normalizedCategory = 'bases';
  if (category === 'sauce') normalizedCategory = 'sauces';
  if (category === 'cheese') normalizedCategory = 'cheeses';
  if (category === 'veggie') normalizedCategory = 'veggies';
  if (category === 'meat') normalizedCategory = 'meats';

  const categoryMap = ingredientImages[normalizedCategory];
  if (categoryMap && categoryMap[name]) {
    return categoryMap[name];
  }

  // Fallback to placeholder for that category
  return ingredientImages.placeholders[category] || ingredientImages.placeholders.base;
};
