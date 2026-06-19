import { customAlphabet } from "nanoid";
import type { CreateCartInput } from "@milacart/core";
import { prisma } from "../db.js";
import { pickOptional, pickTitle } from "./merge-resolved.js";

const slugAlphabet = customAlphabet("abcdefghijklmnopqrstuvwxyz0123456789", 10);
const generateShareSlug = () => slugAlphabet();

export async function createCart(input: CreateCartInput) {
  return prisma.cart.create({
    data: {
      name: input.name,
      description: input.description,
      ownerId: input.ownerId,
      shareSlug: generateShareSlug(),
    },
    include: { items: true },
  });
}

export async function listCarts(ownerId?: string) {
  return prisma.cart.findMany({
    where: ownerId ? { ownerId } : undefined,
    orderBy: { updatedAt: "desc" },
    include: {
      items: true,
      _count: { select: { items: true } },
    },
  });
}

export async function getCartById(id: string) {
  return prisma.cart.findUnique({
    where: { id },
    include: { items: { orderBy: { createdAt: "asc" } } },
  });
}

export async function getCartByShareSlug(shareSlug: string) {
  return prisma.cart.findUnique({
    where: { shareSlug },
    include: { items: { orderBy: { createdAt: "asc" } } },
  });
}

export async function addItemToCart(
  cartId: string,
  item: {
    storeId: string;
    productUrl: string;
    canonicalUrl: string;
    externalProductId?: string;
    title: string;
    imageUrl?: string;
    priceAmount?: number;
    priceCurrency?: string;
    quantity: number;
    notes?: string;
  },
) {
  const [cartItem] = await prisma.$transaction([
    prisma.cartItem.create({
      data: {
        cartId,
        ...item,
      },
    }),
    prisma.cart.update({
      where: { id: cartId },
      data: { updatedAt: new Date() },
    }),
  ]);

  return cartItem;
}

export async function getCartItemById(id: string) {
  return prisma.cartItem.findUnique({
    where: { id },
    include: { cart: true },
  });
}

export async function refreshCartItem(
  cartId: string,
  itemId: string,
  resolved: {
    storeId: string;
    canonicalUrl: string;
    externalProductId?: string;
    title: string;
    imageUrl?: string;
    priceAmount?: number;
    priceCurrency?: string;
  },
) {
  const existing = await prisma.cartItem.findFirst({
    where: { id: itemId, cartId },
  });
  if (!existing) return null;

  const [item] = await prisma.$transaction([
    prisma.cartItem.update({
      where: { id: itemId },
      data: {
        storeId: resolved.storeId || existing.storeId,
        canonicalUrl: resolved.canonicalUrl || existing.canonicalUrl,
        externalProductId: resolved.externalProductId ?? existing.externalProductId,
        title: pickTitle(resolved.title, existing.title),
        imageUrl: pickOptional(resolved.imageUrl, existing.imageUrl),
        priceAmount: pickOptional(resolved.priceAmount, existing.priceAmount),
        priceCurrency:
          pickOptional(resolved.priceCurrency, existing.priceCurrency) ?? "INR",
      },
    }),
    prisma.cart.update({
      where: { id: cartId },
      data: { updatedAt: new Date() },
    }),
  ]);

  return item;
}

export async function deleteCart(id: string) {
  const existing = await prisma.cart.findUnique({ where: { id } });
  if (!existing) return false;

  await prisma.cart.delete({ where: { id } });
  return true;
}

export async function deleteCartItem(cartId: string, itemId: string) {
  const existing = await prisma.cartItem.findFirst({
    where: { id: itemId, cartId },
  });
  if (!existing) return false;

  await prisma.$transaction([
    prisma.cartItem.delete({ where: { id: itemId } }),
    prisma.cart.update({
      where: { id: cartId },
      data: { updatedAt: new Date() },
    }),
  ]);

  return true;
}

export async function recordOutboundClick(input: {
  cartItemId: string;
  cartId: string;
  storeId: string;
  targetUrl: string;
}) {
  return prisma.outboundClick.create({ data: input });
}
