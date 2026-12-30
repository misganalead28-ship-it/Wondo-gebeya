import { desc, eq } from 'drizzle-orm';
import crypto from 'node:crypto';
import { db } from './index.ts';
import { agentConfigs, buyerWishes, listings, orders, users } from './schema.ts';

const DB_ERROR_MSG = 'Database query failed. Please try again later.';

export function formatEthTimestamp(date: Date): string {
  try {
    return new Intl.DateTimeFormat('am-ET', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  } catch {
    return date.toISOString().slice(0, 16).replace('T', ' ');
  }
}

export function hashAgentPasscode(passcode: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(passcode, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyAgentPasscode(passcode: string, storedHash: string): boolean {
  const [salt, keyHex] = storedHash.split(':');
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(passcode, salt, 64);
  const stored = Buffer.from(keyHex, 'hex');
  if (derived.length !== stored.length) return false;
  return crypto.timingSafeEqual(derived, stored);
}

export async function getOrCreateUser(uid: string, email: string, displayName = '') {
  try {
    const [existing] = await db
      .select()
      .from(users)
      .where(eq(users.uid, uid))
      .limit(1);

    if (existing) {
      if (
        (email && existing.email !== email) ||
        (displayName && existing.displayName !== displayName)
      ) {
        const [updated] = await db
          .update(users)
          .set({
            email: email || existing.email,
            displayName: displayName || existing.displayName,
          })
          .where(eq(users.id, existing.id))
          .returning();
        return updated ?? existing;
      }
      return existing;
    }

    const [inserted] = await db
      .insert(users)
      .values({ uid, email, displayName })
      .onConflictDoNothing({ target: users.uid })
      .returning();

    if (inserted) {
      return inserted;
    }

    const [concurrent] = await db
      .select()
      .from(users)
      .where(eq(users.uid, uid))
      .limit(1);

    if (!concurrent) {
      throw new Error(DB_ERROR_MSG);
    }
    return concurrent;
  } catch (error) {
    console.error('Database user upsert failed:', error);
    throw new Error(DB_ERROR_MSG, { cause: error });
  }
}

export async function getPublicListings(viewerUserId: number | null) {
  try {
    const rows = await db
      .select({
        id: listings.id,
        ownerUserId: listings.ownerUserId,
        title: listings.title,
        price: listings.price,
        category: listings.category,
        location: listings.location,
        emoji: listings.emoji,
        condition: listings.condition,
        specs: listings.specs,
        description: listings.description,
        sellerCode: listings.sellerCode,
      })
      .from(listings)
      .orderBy(desc(listings.createdAt), desc(listings.id));

    return rows.map((row) => ({
      id: row.id,
      title: row.title,
      price: row.price,
      category: row.category,
      location: row.location,
      emoji: row.emoji,
      condition: row.condition,
      specs: row.specs,
      description: row.description,
      sellerCode: row.sellerCode,
      isUserPosted: viewerUserId !== null && row.ownerUserId === viewerUserId,
    }));
  } catch (error) {
    console.error('Database listings fetch failed:', error);
    throw new Error(DB_ERROR_MSG, { cause: error });
  }
}

export async function createListingRecord(input: {
  ownerUserId: number;
  title: string;
  price: number;
  category: string;
  location: string;
  emoji: string;
  condition: string;
  specs: string;
  description: string;
  sellerCode: string;
  sellerPhone: string;
}) {
  try {
    const [created] = await db
      .insert(listings)
      .values(input)
      .returning({
        id: listings.id,
        title: listings.title,
        price: listings.price,
        category: listings.category,
        location: listings.location,
        emoji: listings.emoji,
        condition: listings.condition,
        specs: listings.specs,
        description: listings.description,
        sellerCode: listings.sellerCode,
      });
    return { ...created, isUserPosted: true };
  } catch (error) {
    console.error('Database listing insert failed:', error);
    throw new Error(DB_ERROR_MSG, { cause: error });
  }
}

export async function getListingById(itemId: number) {
  try {
    const [item] = await db
      .select({
        id: listings.id,
        title: listings.title,
        price: listings.price,
        location: listings.location,
      })
      .from(listings)
      .where(eq(listings.id, itemId))
      .limit(1);
    return item ?? null;
  } catch (error) {
    console.error('Database listing lookup failed:', error);
    throw new Error(DB_ERROR_MSG, { cause: error });
  }
}

export async function getOrdersForBuyer(buyerUserId: number) {
  try {
    const rows = await db
      .select()
      .from(orders)
      .where(eq(orders.buyerUserId, buyerUserId))
      .orderBy(desc(orders.createdAt), desc(orders.id));

    return rows.map((row) => ({
      orderId: row.orderCode,
      itemId: row.itemId,
      itemTitle: row.itemTitle,
      price: row.price,
      commission: row.commission,
      location: row.location,
      buyerName: row.buyerName,
      buyerPhone: row.buyerPhone,
      note: row.note,
      status: row.status,
      timestamp: formatEthTimestamp(row.createdAt),
    }));
  } catch (error) {
    console.error('Database buyer orders fetch failed:', error);
    throw new Error(DB_ERROR_MSG, { cause: error });
  }
}

export async function getAllOrdersForAgent() {
  try {
    const rows = await db
      .select()
      .from(orders)
      .orderBy(desc(orders.createdAt), desc(orders.id));

    return rows.map((row) => ({
      orderId: row.orderCode,
      itemId: row.itemId,
      itemTitle: row.itemTitle,
      price: row.price,
      commission: row.commission,
      location: row.location,
      buyerName: row.buyerName,
      buyerPhone: row.buyerPhone,
      note: row.note,
      status: row.status,
      timestamp: formatEthTimestamp(row.createdAt),
    }));
  } catch (error) {
    console.error('Database agent orders fetch failed:', error);
    throw new Error(DB_ERROR_MSG, { cause: error });
  }
}

export async function createOrderRecord(input: {
  orderCode: string;
  buyerUserId: number;
  itemId: number;
  itemTitle: string;
  price: number;
  commission: number;
  location: string;
  buyerName: string;
  buyerPhone: string;
  note: string;
}) {
  try {
    const [created] = await db
      .insert(orders)
      .values({ ...input, status: 'pending' })
      .returning();

    return {
      orderId: created.orderCode,
      itemId: created.itemId,
      itemTitle: created.itemTitle,
      price: created.price,
      commission: created.commission,
      location: created.location,
      buyerName: created.buyerName,
      buyerPhone: created.buyerPhone,
      note: created.note,
      status: created.status,
      timestamp: formatEthTimestamp(created.createdAt),
    };
  } catch (error) {
    console.error('Database order insert failed:', error);
    throw new Error(DB_ERROR_MSG, { cause: error });
  }
}

export async function markOrderVerified(orderCode: string) {
  try {
    const [updated] = await db
      .update(orders)
      .set({ status: 'verified' })
      .where(eq(orders.orderCode, orderCode))
      .returning();
    if (!updated) return null;
    return {
      orderId: updated.orderCode,
      itemId: updated.itemId,
      itemTitle: updated.itemTitle,
      price: updated.price,
      commission: updated.commission,
      location: updated.location,
      buyerName: updated.buyerName,
      buyerPhone: updated.buyerPhone,
      note: updated.note,
      status: updated.status,
      timestamp: formatEthTimestamp(updated.createdAt),
    };
  } catch (error) {
    console.error('Database order verification update failed:', error);
    throw new Error(DB_ERROR_MSG, { cause: error });
  }
}

export async function getWishesForBuyer(buyerUserId: number) {
  try {
    const rows = await db
      .select()
      .from(buyerWishes)
      .where(eq(buyerWishes.buyerUserId, buyerUserId))
      .orderBy(desc(buyerWishes.createdAt), desc(buyerWishes.id));

    return rows.map((row) => ({
      wishId: row.wishCode,
      category: row.category,
      description: row.description,
      budget: row.budget,
      note: row.note,
      buyerName: row.buyerName,
      buyerPhone: row.buyerPhone,
      status: row.status,
      agentReply: row.agentReply,
      timestamp: formatEthTimestamp(row.createdAt),
    }));
  } catch (error) {
    console.error('Database buyer wishes fetch failed:', error);
    throw new Error(DB_ERROR_MSG, { cause: error });
  }
}

export async function getAllWishesForAgent() {
  try {
    const rows = await db
      .select()
      .from(buyerWishes)
      .orderBy(desc(buyerWishes.createdAt), desc(buyerWishes.id));

    return rows.map((row) => ({
      wishId: row.wishCode,
      category: row.category,
      description: row.description,
      budget: row.budget,
      note: row.note,
      buyerName: row.buyerName,
      buyerPhone: row.buyerPhone,
      status: row.status,
      agentReply: row.agentReply,
      timestamp: formatEthTimestamp(row.createdAt),
    }));
  } catch (error) {
    console.error('Database agent wishes fetch failed:', error);
    throw new Error(DB_ERROR_MSG, { cause: error });
  }
}

export async function createWishRecord(input: {
  wishCode: string;
  buyerUserId: number;
  category: string;
  description: string;
  budget: number;
  note: string;
  buyerName: string;
  buyerPhone: string;
}) {
  try {
    const [created] = await db
      .insert(buyerWishes)
      .values({ ...input, status: 'pending', agentReply: '' })
      .returning();

    return {
      wishId: created.wishCode,
      category: created.category,
      description: created.description,
      budget: created.budget,
      note: created.note,
      buyerName: created.buyerName,
      buyerPhone: created.buyerPhone,
      status: created.status,
      agentReply: created.agentReply,
      timestamp: formatEthTimestamp(created.createdAt),
    };
  } catch (error) {
    console.error('Database wish insert failed:', error);
    throw new Error(DB_ERROR_MSG, { cause: error });
  }
}

export async function markWishMatched(wishCode: string, agentReply: string) {
  try {
    const [updated] = await db
      .update(buyerWishes)
      .set({ status: 'matched', agentReply })
      .where(eq(buyerWishes.wishCode, wishCode))
      .returning();
    if (!updated) return null;
    return {
      wishId: updated.wishCode,
      category: updated.category,
      description: updated.description,
      budget: updated.budget,
      note: updated.note,
      buyerName: updated.buyerName,
      buyerPhone: updated.buyerPhone,
      status: updated.status,
      agentReply: updated.agentReply,
      timestamp: formatEthTimestamp(updated.createdAt),
    };
  } catch (error) {
    console.error('Database wish match update failed:', error);
    throw new Error(DB_ERROR_MSG, { cause: error });
  }
}

export async function getAgentConfigByUserId(userId: number) {
  try {
    const [config] = await db
      .select()
      .from(agentConfigs)
      .where(eq(agentConfigs.ownerUserId, userId))
      .limit(1);
    return config ?? null;
  } catch (error) {
    console.error('Database agent config lookup failed:', error);
    throw new Error(DB_ERROR_MSG, { cause: error });
  }
}

export async function createAgentConfig(ownerUserId: number, label: string, codeHash: string) {
  try {
    const [created] = await db
      .insert(agentConfigs)
      .values({ ownerUserId, label, codeHash })
      .returning({ label: agentConfigs.label });
    return created;
  } catch (error) {
    console.error('Database agent config insert failed:', error);
    throw new Error(DB_ERROR_MSG, { cause: error });
  }
}
