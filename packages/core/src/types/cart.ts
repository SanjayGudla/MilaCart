export type StoreId = string;

export type ItemStatus = "considering" | "selected" | "purchased" | "removed";

export interface Cart {
  id: string;
  name: string;
  description?: string;
  shareSlug: string;
  ownerId?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CartItem {
  id: string;
  cartId: string;
  storeId: StoreId;
  productUrl: string;
  canonicalUrl: string;
  externalProductId?: string;
  title: string;
  imageUrl?: string;
  priceAmount?: number;
  priceCurrency?: string;
  quantity: number;
  notes?: string;
  status: ItemStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface CartWithItems extends Cart {
  items: CartItem[];
}

export interface CreateCartInput {
  name: string;
  description?: string;
  ownerId?: string;
}

export interface AddCartItemInput {
  productUrl: string;
  quantity?: number;
  notes?: string;
}
