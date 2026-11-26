// --- js/dishes.js ---
// The Dining Directory's featured-dish categories: what a place is worth going for.
// Every restaurant in data/entries has a `dishCategory` from this list (the validator checks).
// Order here is the order the filter shows them in.
export const DISH_CATEGORIES = [
    { name: "Hot Browns & Kentucky Classics", emoji: "🥪" },
    { name: "Burgers", emoji: "🍔" },
    { name: "Hot Chicken & Fried Chicken", emoji: "🍗" },
    { name: "Wings", emoji: "🔥" },
    { name: "BBQ & Smoked", emoji: "🍖" },
    { name: "Pizza", emoji: "🍕" },
    { name: "Pasta & Italian", emoji: "🍝" },
    { name: "Tacos & Mexican", emoji: "🌮" },
    { name: "Latin & Caribbean", emoji: "🫓" },
    { name: "Soul & Southern", emoji: "🫘" },
    { name: "Seafood & Fish", emoji: "🐟" },
    { name: "Steaks & Chops", emoji: "🥩" },
    { name: "Sushi & Japanese", emoji: "🍣" },
    { name: "Noodles, Pho & Ramen", emoji: "🍜" },
    { name: "Korean, Chinese & Asian Plates", emoji: "🥢" },
    { name: "Indian & Nepali", emoji: "🍛" },
    { name: "Middle Eastern & Mediterranean", emoji: "🧆" },
    { name: "African", emoji: "🍲" },
    { name: "Sandwiches & Deli", emoji: "🥙" },
    { name: "Breakfast & Brunch", emoji: "🥞" },
    { name: "Diners & 24/7", emoji: "🌙" },
    { name: "Sweets, Bakeries & Bagels", emoji: "🍩" },
    { name: "Date Night & Tasting Menus", emoji: "🕯️" },
    { name: "Pub Grub & Bar Bites", emoji: "🍺" },
    { name: "Global & Fusion", emoji: "🌍" },
];
export const dishEmoji = (name) => DISH_CATEGORIES.find(d => d.name === name)?.emoji || '🍽️';
