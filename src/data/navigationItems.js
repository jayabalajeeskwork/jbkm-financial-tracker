export const navigationItems = [
  {
    navigationItemId: "dashboard",
    label: "Dashboard",
    routePath: "/",
    iconSymbol: "🏠",
  },
  {
    navigationItemId: "expenses",
    label: "Expenses",
    routePath: "/expenses",
    iconSymbol: "💸",
  },
  {
    navigationItemId: "investments",
    label: "Investment",
    routePath: "/investments",
    iconSymbol: "📈",
  },
  {
    navigationItemId: "stewardship",
    label: "Stewardship",
    routePath: "/stewardship",
    iconSymbol: "🤝",
  },
  {
    navigationItemId: "lending",
    label: "Lending",
    routePath: "/lending",
    iconSymbol: "💵",
  },
  {
    navigationItemId: "wallet",
    label: "Wallet",
    routePath: "/wallet",
    iconSymbol: "👛",
  },
  {
    navigationItemId: "reminders",
    label: "Reminders",
    routePath: "/reminders",
    iconSymbol: "⏰",
      visibleToEmails: [
      "work.jayabalajeesk@gmail.com",
    ],
    
  },
  {
    navigationItemId: "goals",
    label: "Goals",
    routePath: "/goals",
    iconSymbol: "🎯",
  },
  {
    navigationItemId: "item-cost-planner",
    label: "Item Cost",
    routePath: "/item-cost-planner",
    iconSymbol: "🛒",
  },
  {
    navigationItemId: "dictionary",
    label: "Dictionary",
    routePath: "/dictionary",
    iconSymbol: "📖",

    // Only these emails can see Dictionary
    visibleToEmails: [
      "work.jayabalajeesk@gmail.com",
    ],
  },
];