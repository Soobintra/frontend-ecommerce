export const demoProducts = [
  {
    id: "SKU-1001",
    name: "Minimal Tee",
    price: 18.0,
    stock: 120,
    category: "Apparel",
    status: "Active",
    color: "Black",
  },
  {
    id: "SKU-1002",
    name: "Everyday Tote",
    price: 29.0,
    stock: 64,
    category: "Bags",
    status: "Active",
    color: "Sand",
  },
  {
    id: "SKU-1003",
    name: "Logo Hoodie",
    price: 46.0,
    stock: 32,
    category: "Apparel",
    status: "Active",
    color: "Gray",
  },
  {
    id: "SKU-1004",
    name: "Sticker Pack",
    price: 6.0,
    stock: 450,
    category: "Accessories",
    status: "Active",
    color: "Multi",
  },
  {
    id: "SKU-1005",
    name: "1.5M Cap",
    price: 22.0,
    stock: 0,
    category: "Accessories",
    status: "Draft",
    color: "Navy",
  },
];

export const demoOrders = [
  {
    id: "ORD-3101",
    customer: "Rina Sok",
    total: 74.0,
    items: 3,
    status: "Paid",
    date: "2025-08-02",
  },
  {
    id: "ORD-3099",
    customer: "Chan Dara",
    total: 18.0,
    items: 1,
    status: "Pending",
    date: "2025-08-01",
  },
  {
    id: "ORD-3094",
    customer: "Sokha N.",
    total: 46.0,
    items: 1,
    status: "Paid",
    date: "2025-07-30",
  },
  {
    id: "ORD-3090",
    customer: "Kimleng",
    total: 112.0,
    items: 4,
    status: "Shipped",
    date: "2025-07-29",
  },
];

export const salesTimeseries = [
  { day: "Mon", sales: 240, orders: 12 },
  { day: "Tue", sales: 310, orders: 16 },
  { day: "Wed", sales: 190, orders: 9 },
  { day: "Thu", sales: 420, orders: 20 },
  { day: "Fri", sales: 510, orders: 26 },
  { day: "Sat", sales: 610, orders: 30 },
  { day: "Sun", sales: 330, orders: 15 },
];

export const categoryShare = [
  { name: "Apparel", value: 48 },
  { name: "Accessories", value: 22 },
  { name: "Bags", value: 18 },
  { name: "Other", value: 12 },
];
