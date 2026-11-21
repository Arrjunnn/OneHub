import { getCatalogItems } from "./orders";

export interface ShoppingProduct {
  id: number;
  name: string;
  category: string;
  price: string;
}

export async function searchShoppingProducts(
  query: string,
): Promise<ShoppingProduct[]> {
  const items = await getCatalogItems("product", query);
  return items.map(({ id, name, category, price }) => ({
    id,
    name,
    category,
    price,
  }));
}
