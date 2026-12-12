// Bekannte Standardgerichte als Ideen, auch ohne eigenes Rezept.
// Format: [Name, Küche, Geschmack, ungefähre Dauer in Minuten, Emoji]
import type { Filters } from "@/lib/recipes";

export type Dish = {
  name: string;
  cuisine: string;
  taste: "salzig" | "süß";
  minutes: number;
  emoji: string;
};

const RAW: [string, string, "salzig" | "süß", number, string][] = [
  // Italienisch
  ["Pizza Margherita", "Italienisch", "salzig", 45, "🍕"],
  ["Pizza Salami", "Italienisch", "salzig", 45, "🍕"],
  ["Pizza Funghi", "Italienisch", "salzig", 45, "🍕"],
  ["Spaghetti Bolognese", "Italienisch", "salzig", 45, "🍝"],
  ["Spaghetti Carbonara", "Italienisch", "salzig", 25, "🍝"],
  ["Nudeln mit Tomatensoße", "Italienisch", "salzig", 20, "🍝"],
  ["Spaghetti Aglio e Olio", "Italienisch", "salzig", 15, "🍝"],
  ["Penne all'Arrabbiata", "Italienisch", "salzig", 20, "🌶️"],
  ["Pasta mit Pesto", "Italienisch", "salzig", 15, "🌿"],
  ["Lasagne", "Italienisch", "salzig", 90, "🍝"],
  ["Gnocchi mit Salbeibutter", "Italienisch", "salzig", 20, "🥔"],
  ["Risotto mit Pilzen", "Italienisch", "salzig", 40, "🍄"],
  ["Tortellini in Sahnesoße", "Italienisch", "salzig", 20, "🥟"],
  ["Ofen-Gnocchi mit Tomaten und Mozzarella", "Italienisch", "salzig", 30, "🧀"],
  ["Caprese-Salat mit Ciabatta", "Italienisch", "salzig", 10, "🍅"],
  ["Minestrone", "Italienisch", "salzig", 45, "🥣"],
  ["Tiramisu", "Italienisch", "süß", 30, "☕"],
  ["Panna Cotta", "Italienisch", "süß", 20, "🍮"],
  // Deutsch
  ["Schnitzel mit Pommes", "Deutsch", "salzig", 40, "🍖"],
  ["Jägerschnitzel mit Spätzle", "Deutsch", "salzig", 50, "🍄"],
  ["Käsespätzle", "Deutsch", "salzig", 40, "🧀"],
  ["Currywurst mit Pommes", "Deutsch", "salzig", 30, "🌭"],
  ["Frikadellen mit Kartoffelsalat", "Deutsch", "salzig", 50, "🥔"],
  ["Rouladen mit Rotkohl und Klößen", "Deutsch", "salzig", 150, "🥩"],
  ["Gulasch mit Nudeln", "Deutsch", "salzig", 120, "🍲"],
  ["Linseneintopf", "Deutsch", "salzig", 60, "🥣"],
  ["Erbsensuppe", "Deutsch", "salzig", 60, "🥣"],
  ["Kartoffelsuppe mit Würstchen", "Deutsch", "salzig", 45, "🥣"],
  ["Bratkartoffeln mit Spiegelei", "Deutsch", "salzig", 30, "🍳"],
  ["Pellkartoffeln mit Quark", "Deutsch", "salzig", 30, "🥔"],
  ["Rührei mit Brot", "Deutsch", "salzig", 10, "🍳"],
  ["Flammkuchen", "Deutsch", "salzig", 30, "🥓"],
  ["Maultaschen mit Zwiebeln", "Deutsch", "salzig", 20, "🥟"],
  ["Hähnchenschenkel mit Ofengemüse", "Deutsch", "salzig", 60, "🍗"],
  ["Fischstäbchen mit Kartoffelpüree", "Deutsch", "salzig", 30, "🐟"],
  ["Leberkäse mit Spiegelei", "Deutsch", "salzig", 20, "🍳"],
  ["Grünkohl mit Pinkel", "Deutsch", "salzig", 90, "🥬"],
  ["Toast Hawaii", "Deutsch", "salzig", 15, "🍍"],
  ["Kartoffelpuffer mit Apfelmus", "Deutsch", "salzig", 35, "🥔"],
  ["Pfannkuchen", "Deutsch", "süß", 25, "🥞"],
  ["Kaiserschmarrn", "Deutsch", "süß", 30, "🥞"],
  ["Milchreis mit Zimt und Zucker", "Deutsch", "süß", 35, "🍚"],
  ["Dampfnudeln mit Vanillesoße", "Deutsch", "süß", 90, "🥟"],
  ["Arme Ritter", "Deutsch", "süß", 15, "🍞"],
  ["Apfelstrudel", "Deutsch", "süß", 60, "🍎"],
  ["Waffeln", "Deutsch", "süß", 25, "🧇"],
  ["Germknödel", "Deutsch", "süß", 60, "🥟"],
  // Asiatisch
  ["Gebratene Nudeln mit Gemüse", "Asiatisch", "salzig", 20, "🍜"],
  ["Gebratener Reis mit Ei", "Asiatisch", "salzig", 20, "🍚"],
  ["Hähnchen süß-sauer mit Reis", "Asiatisch", "salzig", 35, "🍗"],
  ["Thai-Curry mit Hähnchen", "Asiatisch", "salzig", 30, "🍛"],
  ["Pad Thai", "Asiatisch", "salzig", 30, "🍜"],
  ["Ramen", "Asiatisch", "salzig", 45, "🍜"],
  ["Sushi", "Asiatisch", "salzig", 60, "🍣"],
  ["Sushi-Bowl", "Asiatisch", "salzig", 30, "🍣"],
  ["Teriyaki-Hähnchen mit Reis", "Asiatisch", "salzig", 30, "🍗"],
  ["Pho (Nudelsuppe)", "Asiatisch", "salzig", 60, "🍲"],
  ["Frühlingsrollen", "Asiatisch", "salzig", 40, "🥢"],
  ["Gyoza (Teigtaschen)", "Asiatisch", "salzig", 45, "🥟"],
  ["Bibimbap", "Asiatisch", "salzig", 40, "🍲"],
  ["Mango-Klebreis", "Asiatisch", "süß", 40, "🥭"],
  // Mediterran / Orientalisch
  ["Döner im Brot", "Orientalisch", "salzig", 30, "🥙"],
  ["Dürüm", "Orientalisch", "salzig", 30, "🌯"],
  ["Falafel mit Hummus", "Orientalisch", "salzig", 40, "🧆"],
  ["Shakshuka", "Orientalisch", "salzig", 25, "🍳"],
  ["Lahmacun", "Orientalisch", "salzig", 40, "🫓"],
  ["Couscous-Salat", "Orientalisch", "salzig", 20, "🥗"],
  ["Linsen-Dal", "Indisch", "salzig", 35, "🍛"],
  ["Gyros mit Tzatziki", "Mediterran", "salzig", 35, "🥙"],
  ["Griechischer Salat mit Fladenbrot", "Mediterran", "salzig", 15, "🥗"],
  ["Moussaka", "Mediterran", "salzig", 90, "🍆"],
  ["Paella", "Mediterran", "salzig", 60, "🥘"],
  ["Tortilla de Patatas", "Mediterran", "salzig", 40, "🥔"],
  ["Gefüllte Paprika", "Mediterran", "salzig", 60, "🫑"],
  ["Ratatouille", "Mediterran", "salzig", 50, "🍆"],
  ["Baklava", "Orientalisch", "süß", 60, "🍯"],
  // Indisch
  ["Butter Chicken mit Naan", "Indisch", "salzig", 45, "🍛"],
  ["Chicken Tikka Masala", "Indisch", "salzig", 45, "🍛"],
  ["Kichererbsen-Curry", "Indisch", "salzig", 30, "🍛"],
  ["Palak Paneer", "Indisch", "salzig", 35, "🥬"],
  // Mexikanisch
  ["Tacos", "Mexikanisch", "salzig", 30, "🌮"],
  ["Burritos", "Mexikanisch", "salzig", 35, "🌯"],
  ["Chili con Carne", "Mexikanisch", "salzig", 60, "🌶️"],
  ["Chili sin Carne", "Mexikanisch", "salzig", 45, "🌶️"],
  ["Quesadillas", "Mexikanisch", "salzig", 20, "🧀"],
  ["Nachos mit Käse überbacken", "Mexikanisch", "salzig", 15, "🧀"],
  ["Enchiladas", "Mexikanisch", "salzig", 50, "🌯"],
  // Amerikanisch
  ["Burger mit Pommes", "Amerikanisch", "salzig", 40, "🍔"],
  ["Hot Dogs", "Amerikanisch", "salzig", 15, "🌭"],
  ["Mac and Cheese", "Amerikanisch", "salzig", 30, "🧀"],
  ["Chicken Wings", "Amerikanisch", "salzig", 50, "🍗"],
  ["Pulled-Pork-Burger", "Amerikanisch", "salzig", 240, "🍔"],
  ["Club Sandwich", "Amerikanisch", "salzig", 15, "🥪"],
  ["Caesar Salad", "Amerikanisch", "salzig", 20, "🥗"],
  ["Pancakes mit Ahornsirup", "Amerikanisch", "süß", 25, "🥞"],
  ["Brownies", "Amerikanisch", "süß", 45, "🍫"],
  ["Cookies", "Amerikanisch", "süß", 30, "🍪"],
  ["Cheesecake", "Amerikanisch", "süß", 90, "🍰"],
  // Französisch
  ["Quiche Lorraine", "Französisch", "salzig", 60, "🥧"],
  ["Croque Monsieur", "Französisch", "salzig", 15, "🥪"],
  ["Französische Zwiebelsuppe", "Französisch", "salzig", 60, "🧅"],
  ["Crêpes mit Nutella", "Französisch", "süß", 20, "🥞"],
  ["Mousse au Chocolat", "Französisch", "süß", 25, "🍫"],
  ["Crème brûlée", "Französisch", "süß", 60, "🍮"],
  // Sonstiges / Alltag
  ["Ofenkartoffel mit Kräuterquark", "Sonstiges", "salzig", 60, "🥔"],
  ["Wraps mit Hähnchen und Salat", "Sonstiges", "salzig", 20, "🌯"],
  ["Lachs mit Reis und Brokkoli", "Sonstiges", "salzig", 30, "🐟"],
  ["Gemüsepfanne mit Reis", "Sonstiges", "salzig", 25, "🥦"],
  ["Tomatensuppe mit Toast", "Sonstiges", "salzig", 25, "🍅"],
  ["Kürbissuppe", "Sonstiges", "salzig", 40, "🎃"],
  ["Überbackene Brötchen", "Sonstiges", "salzig", 20, "🥖"],
  ["Nudelauflauf", "Sonstiges", "salzig", 50, "🧀"],
  ["Kartoffelgratin", "Sonstiges", "salzig", 70, "🥔"],
  ["Hähnchen-Reis-Pfanne", "Sonstiges", "salzig", 30, "🍗"],
  ["Bowl mit Reis, Gemüse und Avocado", "Sonstiges", "salzig", 25, "🥑"],
  ["Omelett mit Gemüse", "Sonstiges", "salzig", 15, "🍳"],
  ["Raclette", "Sonstiges", "salzig", 30, "🧀"],
  ["Käsefondue", "Sonstiges", "salzig", 30, "🫕"],
  ["Obstsalat", "Sonstiges", "süß", 15, "🍓"],
  ["Grießbrei", "Sonstiges", "süß", 15, "🥣"],
  ["Bananenbrot", "Sonstiges", "süß", 70, "🍌"],
  ["Porridge mit Beeren", "Sonstiges", "süß", 10, "🫐"],
];

export const DISHES: Dish[] = RAW.map(([name, cuisine, taste, minutes, emoji]) => ({
  name,
  cuisine,
  taste,
  minutes,
  emoji,
}));

export function filterDishes(f: Filters) {
  return DISHES.filter((d) => {
    if (f.q && !d.name.toLowerCase().includes(f.q.toLowerCase())) return false;
    if (f.cuisine && d.cuisine !== f.cuisine) return false;
    if ((f.taste === "süß" || f.taste === "salzig") && d.taste !== f.taste) return false;
    if (f.maxDuration && d.minutes > f.maxDuration) return false;
    return true;
  });
}

export function recipeSearchUrl(name: string) {
  return `https://www.google.com/search?q=${encodeURIComponent(`${name} Rezept`)}`;
}
