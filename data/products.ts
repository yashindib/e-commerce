export type Product = {
  id: string
  name: string
  description: string
  price: number
  originalPrice?: number
  category: string
  stock: number
  images: string[]
  rating: number
  reviewCount: number
  sku: string
  weight: number
}

export type Review = {
  id: string
  productId: string
  userId: string
  userName: string
  rating: number
  comment: string
  createdAt: string
}

export const PRODUCTS: Product[] = [
  {
    id: "prod_001",
    name: "Wireless Noise-Cancelling Headphones",
    description: "<b>Premium sound quality</b> with active noise cancellation. <script>alert('XSS')</script> Up to 30 hours battery life.",
    price: 299.99,
    originalPrice: 399.99,
    category: "electronics",
    stock: 23,
    images: ["/products/headphones-1.jpg", "/products/headphones-2.jpg"],
    rating: 4.5,
    reviewCount: 128,
    sku: "ELEC-HP-001",
    weight: 0.285,
  },
  {
    id: "prod_002",
    name: "Organic Cotton T-Shirt",
    description: "100% organic cotton. Available in multiple colors.",
    price: 29.99,
    category: "clothing",
    stock: 0,
    images: ["/products/tshirt-1.jpg"],
    rating: 4.2,
    reviewCount: 67,
    sku: "CLTH-TS-002",
    weight: 0.2,
  },
  {
    id: "prod_003",
    name: "Stainless Steel Water Bottle",
    description: "Keeps drinks cold for 24 hours, hot for 12 hours.",
    price: 34.99,
    category: "kitchen",
    stock: 8,
    images: ["/products/bottle-1.jpg"],
    rating: 4.8,
    reviewCount: 342,
    sku: "KTCH-WB-003",
    weight: 0.45,
  },
  {
    id: "prod_004",
    name: "Yoga Mat Premium",
    description: "Non-slip surface with alignment lines. 6mm thick.",
    price: 79.99,
    originalPrice: 99.99,
    category: "fitness",
    stock: 15,
    images: ["/products/yoga-mat-1.jpg"],
    rating: 4.6,
    reviewCount: 89,
    sku: "FIT-YM-004",
    weight: 1.2,
  },
  {
    id: "prod_005",
    name: "Smart LED Desk Lamp",
    description: "Touch control, 5 color temperatures, USB charging port.",
    price: 49.99,
    category: "electronics",
    stock: 4,
    images: ["/products/lamp-1.jpg"],
    rating: 4.3,
    reviewCount: 54,
    sku: "ELEC-DL-005",
    weight: 0.8,
  },
  {
    id: "prod_006",
    name: "Running Shoes Pro",
    description: "Lightweight foam midsole with breathable mesh upper.",
    price: 129.99,
    originalPrice: 159.99,
    category: "footwear",
    stock: 3,
    images: ["/products/shoes-1.jpg"],
    rating: 4.7,
    reviewCount: 213,
    sku: "FTWR-RS-006",
    weight: 0.65,
  },
  {
    id: "prod_007",
    name: "Coffee French Press",
    description: "Borosilicate glass with stainless steel plunger. 1L capacity.",
    price: 39.99,
    category: "kitchen",
    stock: 0,
    images: ["/products/french-press-1.jpg"],
    rating: 4.4,
    reviewCount: 176,
    sku: "KTCH-FP-007",
    weight: 0.6,
  },
  {
    id: "prod_008",
    name: "Portable Bluetooth Speaker",
    description: "360° sound, IPX7 waterproof, 20-hour playback.",
    price: 89.99,
    category: "electronics",
    stock: 11,
    images: ["/products/speaker-1.jpg"],
    rating: 4.5,
    reviewCount: 97,
    sku: "ELEC-BS-008",
    weight: 0.55,
  },
]

export const REVIEWS: Review[] = [
  {
    id: "rev_001",
    productId: "prod_001",
    userId: "user_12",
    userName: "Alex M.",
    rating: 5,
    comment: "Incredible noise cancellation, perfect for open offices.",
    createdAt: "2026-04-10T14:23:00Z",
  },
  {
    id: "rev_002",
    productId: "prod_001",
    userId: "user_34",
    userName: "Sarah K.",
    rating: 4,
    comment: "Great sound but ear cups get hot after 2 hours.",
    createdAt: "2026-04-15T09:10:00Z",
  },
  {
    id: "rev_003",
    productId: "prod_003",
    userId: "user_56",
    userName: "James T.",
    rating: 5,
    comment: "Still cold after 26 hours. No leaks at all.",
    createdAt: "2026-04-20T17:45:00Z",
  },
]
