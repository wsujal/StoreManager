
import prisma from "../db.server";

export type EntryType = "announcement" | "faq";

export interface EntryInput {
  type: EntryType;
  title: string;
  content: string;
  published: boolean;
  scheduledAt: Date | null;
}

// FAQs can be added here once their page supports reordering
export const isReorderable = (type: EntryType) => type === "announcement";

// Lower position means higher priority
const orderFor = (type: EntryType) =>
  isReorderable(type)
    ? [{ position: "asc" as const }, { updatedAt: "desc" as const }]
    : [{ updatedAt: "desc" as const }];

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
    orderBy: orderFor(type),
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
    orderBy: orderFor(type),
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
  // A new entry goes to the top
  const top = await prisma.entry.aggregate({
    where: { shop, type: data.type },
    _min: { position: true },
  });

  return prisma.entry.create({
    data: {
      shop,
      position: (top._min.position ?? 0) - 1,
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

// UPDATE: Save a new priority order. The IDs must be exactly this store's
// entries of this type, so a stale or altered list changes nothing.
export async function reorderEntries(
  shop: string,
  type: EntryType,
  ids: string[],
) {
  const entries = await prisma.entry.findMany({
    where: { shop, type },
    select: { id: true },
  });
  const requested = new Set(ids);

  if (
    ids.length !== entries.length ||
    requested.size !== ids.length ||
    !entries.every((entry) => requested.has(entry.id))
  ) {
    return false;
  }

  await prisma.$transaction(
    ids.map((id, position) =>
      prisma.entry.updateMany({
        where: { id, shop, type },
        data: { position },
      }),
    ),
  );

  return true;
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
