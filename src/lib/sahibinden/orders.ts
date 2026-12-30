import { orderRepository } from "@/lib/db/orderRepository";
import type { Order } from "./types";

/** Service layer the UI and API routes call. Keeps data access behind the repository. */
export async function getOrder(itemId: string): Promise<Order | null> {
  return orderRepository.getByItemId(itemId);
}

export async function listOrders(): Promise<Order[]> {
  return orderRepository.list();
}
