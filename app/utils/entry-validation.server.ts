
import type { EntryInput } from "../models/entry.server";

export interface ValidationErrors {
  type?: string;
  title?: string;
  content?: string;
  published?: string;
}

export type ValidationResult =
  | { success: true; data: EntryInput }
  | { success: false; errors: ValidationErrors };

// Returns the trimmed text of a field, or "" if it is missing or not text
function getText(formData: FormData, field: string) {
  const value = formData.get(field);
  return typeof value === "string" ? value.trim() : "";
}

export function validateEntry(formData: FormData): ValidationResult {
  const type = formData.get("type");
  const title = getText(formData, "title");
  const content = getText(formData, "content");
  const published = formData.get("published");

  const isEntryType = type === "announcement" || type === "faq";
  const errors: ValidationErrors = {};

  // Validate type
  if (!isEntryType) {
    errors.type = "Invalid entry type.";
  }

  // Validate title
  if (!title) {
    errors.title = "Title is required.";
  } else if (title.length > 150) {
    errors.title = "Title cannot exceed 150 characters.";
  }

  // Validate content
  if (!content) {
    errors.content = "Content is required.";
  } else if (content.length > 5000) {
    errors.content = "Content cannot exceed 5000 characters.";
  }

  // Validate publication status
  if (published !== "true" && published !== "false") {
    errors.published = "Invalid publication status.";
  }

  if (!isEntryType || Object.keys(errors).length > 0) {
    return { success: false, errors };
  }

  return {
    success: true,
    data: { type, title, content, published: published === "true" },
  };
}
