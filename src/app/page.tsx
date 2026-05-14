import CardStack from '@/components/CardStack';
import type { Drink, DrinkIngredient } from '@/types/drink';

interface DrinkConfig {
  displayName: string;
  spirit: string;
  searchName?: string;
  fallback?: string;
  imageSearch?: string;
  customIngredients?: DrinkIngredient[];
}

const DRINK_LIST: DrinkConfig[] = [
  { displayName: 'Cosmopolitan', spirit: 'Vodka' },
  { displayName: 'Whiskey Sour', spirit: 'Whiskey' },
  { displayName: 'Coffee Negroni', spirit: 'Gin', fallback: 'Negroni' },
  { displayName: 'Basil Smash', spirit: 'Gin', fallback: 'Gimlet' },
  { displayName: 'Dark and Stormy', spirit: 'Dark Rum', searchName: "Dark 'N' Stormy", fallback: 'Moscow Mule' },
  { displayName: 'Moscow Mule', spirit: 'Vodka' },
  { displayName: 'Manhattan Punch', spirit: 'Whiskey', searchName: 'Manhattan' },
  { displayName: 'Old Fashioned', spirit: 'Bourbon' },
  { displayName: 'Mai Tai', spirit: 'Rum' },
  {
    displayName: 'Bordoisila',
    spirit: 'Vodka',
    imageSearch: 'Kamikaze',
    customIngredients: [
      { name: 'Vodka', measure: '2 oz' },
      { name: 'Assam Tea', measure: '2 oz' },
      { name: 'Lemon Juice', measure: '1 oz' },
      { name: 'Sugar Syrup', measure: '1/2 oz' },
      { name: 'Cumin Seeds', measure: '1 tsp' },
      { name: 'Black Pepper', measure: '3 dashes' },
    ],
  },
  {
    displayName: 'Brahmaputra Breeze',
    spirit: 'Whiskey',
    imageSearch: 'Rusty Nail',
    customIngredients: [
      { name: 'Whiskey', measure: '2 oz' },
      { name: 'Assam Tea', measure: '2 oz' },
      { name: 'Lime Juice', measure: '1/2 oz' },
      { name: 'Honey Syrup', measure: '1/2 oz' },
      { name: 'Cinnamon Stick', measure: '1' },
    ],
  },
  { displayName: 'Raspberry Collins', spirit: 'Gin', fallback: 'Tom Collins' },
  { displayName: 'Mojito', spirit: 'Rum' },
  {
    displayName: 'Rum Punch',
    spirit: 'Rum',
    searchName: 'Rum Punch',
    customIngredients: [
      { name: 'White Rum', measure: '2 oz' },
      { name: 'Assam Tea', measure: '2 oz' },
      { name: 'Lime Juice', measure: '1 oz' },
      { name: 'Mint', measure: '6 leaves' },
      { name: 'Sugar Syrup', measure: '1/2 oz' },
    ],
  },
];

async function fetchCocktail(searchTerm: string): Promise<Record<string, string> | null> {
  try {
    const res = await fetch(
      `https://www.thecocktaildb.com/api/json/v1/1/search.php?s=${encodeURIComponent(searchTerm)}`,
      { next: { revalidate: 86400 } }
    );
    if (!res.ok) return null;
    const data = await res.json();
    return (data.drinks?.[0] as Record<string, string>) ?? null;
  } catch {
    return null;
  }
}

function extractIngredients(apiDrink: Record<string, string>): DrinkIngredient[] {
  const ingredients: DrinkIngredient[] = [];
  for (let i = 1; i <= 15; i++) {
    const ing = apiDrink[`strIngredient${i}`];
    const meas = apiDrink[`strMeasure${i}`];
    if (ing?.trim()) {
      ingredients.push({ name: ing.trim(), measure: meas?.trim() ?? '' });
    }
  }
  return ingredients;
}

async function getDrinks(): Promise<Drink[]> {
  const results = await Promise.allSettled(
    DRINK_LIST.map(async (config, idx) => {
      const primary = config.searchName ?? config.displayName;
      let apiDrink = await fetchCocktail(primary);

      let imageDrink = apiDrink;
      if (!imageDrink) {
        const secondaryTerm = config.imageSearch ?? config.fallback;
        if (secondaryTerm) imageDrink = await fetchCocktail(secondaryTerm);
        if (!config.customIngredients) apiDrink = imageDrink;
      }

      if (!imageDrink) throw new Error(`No image for ${config.displayName}`);

      const ingredients = config.customIngredients ?? extractIngredients(apiDrink ?? imageDrink);

      return {
        id: apiDrink?.idDrink ?? `custom-${idx}`,
        name: config.displayName,
        spirit: config.spirit,
        image: imageDrink.strDrinkThumb,
        ingredients,
      } satisfies Drink;
    })
  );

  return results
    .filter((r): r is PromiseFulfilledResult<Drink> => r.status === 'fulfilled')
    .map((r) => r.value);
}

export default async function Home() {
  const drinks = await getDrinks();
  return <CardStack drinks={drinks} />;
}
