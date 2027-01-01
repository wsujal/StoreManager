import { redirect } from "react-router";

import {
  createEntry,
  deleteEntry,
  getEntriesByType,
  getEntry,
  isReorderable,
  reorderEntries,
  updateEntry,
  type EntryType,
} from "./entry.server";
import { validateEntry } from "../utils/entry-validation.server";

// Shared loader and action logic for the announcement and FAQ admin pages

const entryTypes = {
  announcement: {
    path: "/app/announcements",
    invalidId: "Invalid announcement ID",
    notFound: "Announcement not found",
  },
  faq: {
    path: "/app/faqs",
    invalidId: "Invalid FAQ ID",
    notFound: "FAQ not found",
  },
};

// Returns the ID only if it belongs to this store and is the expected type
async function requireEntryId(
  shop: string,
  type: EntryType,
  id: FormDataEntryValue | null,
) {
  if (typeof id !== "string" || !id) {
    throw new Response(entryTypes[type].invalidId, { status: 400 });
  }

  const entry = await getEntry(shop, id);

  if (!entry || entry.type !== type) {
    throw new Response(entryTypes[type].notFound, { status: 404 });
  }

  return id;
}

// READ: Fetch all entries of one type and the optional entry to edit
export async function loadEntries(
  request: Request,
  shop: string,
  type: EntryType,
) {
  const editId = new URL(request.url).searchParams.get("edit");

  const entries = await getEntriesByType(shop, type);
  const editingEntry = editId ? await getEntry(shop, editId) : null;

  return {
    entries,
    editingEntry: editingEntry?.type === type ? editingEntry : null,
    now: Date.now(),
  };
}

// CREATE, UPDATE AND DELETE
export async function handleEntryAction(
  shop: string,
  type: EntryType,
  formData: FormData,
  timezone = "UTC",
) {
  const intent = formData.get("intent");
  const id = formData.get("id");
  const { path, notFound } = entryTypes[type];

  if (intent === "delete") {
    await deleteEntry(shop, await requireEntryId(shop, type, id));
    return redirect(path);
  }

  if (intent === "reorder" && isReorderable(type)) {
    const ids = formData.getAll("ids").map(String);

    if (!(await reorderEntries(shop, type, ids))) {
      throw new Response("The list has changed. Reload and try again.", {
        status: 409,
      });
    }

    // No redirect, so an open edit form stays as it is
    return null;
  }

  const result = validateEntry(formData, timezone);

  if (!result.success) {
    // Send the typed values back so the form can show them again
    return {
      errors: result.errors,
      values: {
        title: String(formData.get("title") ?? ""),
        content: String(formData.get("content") ?? ""),
        published: String(formData.get("published") ?? "false"),
        scheduledDate: String(formData.get("scheduledDate") ?? ""),
        scheduledTime: String(formData.get("scheduledTime") ?? ""),
      },
      editingId: intent === "update" && typeof id === "string" ? id : null,
    };
  }

  const data = { ...result.data, type };

  if (intent === "update") {
    const entryId = await requireEntryId(shop, type, id);

    if (!(await updateEntry(shop, entryId, data))) {
      throw new Response(notFound, { status: 404 });
    }
  } else {
    await createEntry(shop, data);
  }

  return redirect(path);
}
