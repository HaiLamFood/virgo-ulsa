export type ProductCategory = "banh-ngot" | "banh-hat";

export type OrderType = "daily" | "preorder" | "set";

export interface NutritionInfo {
  calories: string;
  protein: string;
  carbs: string;
  fat: string;
  fiber?: string;
  notes?: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: ProductCategory;
  categoryLabel: string;
  price: number;
  unit: string;
  orderType: OrderType;
  badge: string;
  priceNote?: string;
  shortDescription: string;
  ingredients: string[];
  nutrition: NutritionInfo;
  storageInstructions: string;
  shelfLife: string;
  distributor?: string;
  packagingDetails?: string;
  image: string;
  featured?: boolean;
  tags?: string[];
}

export interface ComboPackage {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  price: number;
  originalPrice: number;
  badge: string;
  description: string;
  itemsIncluded: string[];
  image: string;
}

export interface Testimonial {
  id: string;
  name: string;
  major: string;
  avatarText: string;
  avatarImage?: string;
  rating: number;
  productPurchased: string;
  comment: string;
}
