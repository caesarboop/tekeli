export interface DrinkIngredient {
  name: string;
  measure: string;
}

export interface Drink {
  id: string;
  name: string;
  spirit: string;
  image: string;
  ingredients: DrinkIngredient[];
}
