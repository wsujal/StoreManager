
import prisma from "../db.server";

export type EntryType = "announcement" | "faq";

export interface EntryInput {
  type: EntryType;
  title: string;
  content: string;
  published: boolean;
  scheduledAt: Date | null;
}

// READ: Get all entries belonging to a store
export async function getEntries(shop: string) {
  return prisma.entry.findMany({
    where: { shop },
    orderBy: { updatedAt: "desc" },
  });
}

// READ: Get entries by type
export async function getEntriesByType(
  shop: string,
  type: EntryType
) {
  return prisma.entry.findMany({
    where: { shop, type },
    orderBy: { updatedAt: "desc" },
  });
}

// READ: Get published entries for the storefront
export async function getPublishedEntries(shop: string, type: EntryType) {
  return prisma.entry.findMany({
    where: {
      shop,
      type,
      published: true,
      OR: [
        { scheduledAt: null },
        { scheduledAt: { lte: new Date() } },
      ],
    },
    orderBy: { updatedAt: "desc" },
    select: { id: true, title: true, content: true },
  });
}

// READ: Get one entry
export async function getEntry(
  shop: string,
  id: string
) {
  return prisma.entry.findFirst({
    where: { id, shop },
  });
}

// CREATE: Add a new entry
export async function createEntry(
  shop: string,
  data: EntryInput
) {
  return prisma.entry.create({
    data: {
      shop,
      type: data.type,
      title: data.title,
      content: data.content,
      published: data.published,
      scheduledAt: data.scheduledAt,
    },
  });
}

// UPDATE: Modify an existing entry
export async function updateEntry(
  shop: string,
  id: string,
  data: EntryInput
) {
  const result = await prisma.entry.updateMany({
    where: { id, shop },
    data: {
      type: data.type,
      title: data.title,
      content: data.content,
      published: data.published,
      scheduledAt: data.scheduledAt,
    },
  });

  if (result.count === 0) {
    return null;
  }

  return getEntry(shop, id);
}

// DELETE: Remove an entry
export async function deleteEntry(
  shop: string,
  id: string
) {
  const result = await prisma.entry.deleteMany({
    where: { id, shop },
  });

  return result.count > 0;
}
