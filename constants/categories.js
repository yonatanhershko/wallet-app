export const CATEGORIES = [
    {
        key: "Bills",
        label: "Bills",
        icon: "receipt-text-outline",
        displayLabel: "Bills",
    },
    { key: "Car", label: "Car", icon: "car-outline", displayLabel: "Car" },
    {
        key: "Clothes",
        label: "Clothes",
        icon: "tshirt-crew-outline",
        displayLabel: "Clothes",
    },
    {
        key: "Communications",
        label: "Communications",
        icon: "wifi",
        displayLabel: "Comms",
    },
    {
        key: "Eating out",
        label: "Eating out",
        icon: "silverware-fork-knife",
        displayLabel: "Eating out",
    },
    {
        key: "Entertainment",
        label: "Entertainment",
        icon: "gamepad-variant-outline",
        displayLabel: "Fun",
    },
    {
        key: "Food",
        label: "Food",
        icon: "food-apple-outline",
        displayLabel: "Groceries",
    },
    {
        key: "Gifts",
        label: "Gifts",
        icon: "gift-outline",
        displayLabel: "Gifts",
    },
    {
        key: "Health",
        label: "Health",
        icon: "heart-outline",
        displayLabel: "Health",
    },
    {
        key: "House",
        label: "House",
        icon: "home-outline",
        displayLabel: "House",
    },
    { key: "Pets", label: "Pets", icon: "paw", displayLabel: "Pets" },
    {
        key: "Sports",
        label: "Sports",
        icon: "dumbbell",
        displayLabel: "Sports",
    },
    { key: "Taxi", label: "Taxi", icon: "taxi", displayLabel: "Taxi" },
    {
        key: "Toiletry",
        label: "Toiletry",
        icon: "spray",
        displayLabel: "Toiletry",
    },
    {
        key: "Transport",
        label: "Transport",
        icon: "train",
        displayLabel: "Transport",
    },
];

export const getCategoryByKey = (key) => {
    return CATEGORIES.find((c) => c.key === key) || CATEGORIES[0];
};
