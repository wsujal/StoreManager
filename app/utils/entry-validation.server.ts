import type { EntryInput } from "../models/entry.server";
import { parseDateTimeInTimezone } from "./datetime.server";

export interface ValidationErrors {
  type?: string;
  title?: string;
  content?: string;
  published?: string;
  scheduledDate?: string;
  scheduledTime?: string;
}

export type ValidationResult =
  | { success: true; data: EntryInput }
  | { success: false; errors: ValidationErrors };

// Returns the trimmed text of a field, or "" if it is missing or not text
function getText(formData: FormData, field: string) {
  const value = formData.get(field);
  return typeof value === "string" ? value.trim() : "";
}

export function validateEntry(
  formData: FormData,
  timezone = "UTC",
): ValidationResult {
  const errors: ValidationErrors = {};
  const type = formData.get("type");
  const title = getText(formData, "title");
  const content = getText(formData, "content");
  const published = formData.get("published");
  const isEntryType = type === "announcement" || type === "faq";
  const isScheduling = type === "announcement" && published === "scheduled";
  let scheduledAt: Date | null = null;

  // Validate the schedule. Draft and "Publish now" clear any saved one.
  if (isScheduling) {
    const date = getText(formData, "scheduledDate");
    const time = getText(formData, "scheduledTime");
    const timeMatch = /^([01]?\d|2[0-3]):([0-5]\d)$/.exec(time);

    if (!date) errors.scheduledDate = "Choose a date.";
    if (!timeMatch) errors.scheduledTime = "Enter a time such as 18:30.";

    if (date && timeMatch) {
      const [, hour, minute] = timeMatch;

      scheduledAt = parseDateTimeInTimezone(
        `${date}T${hour.padStart(2, "0")}:${minute}`,
        timezone,
      );

      if (!scheduledAt) {
        errors.scheduledTime = `That date and time is not valid in ${timezone}.`;
      } else if (scheduledAt.getTime() <= Date.now()) {
        errors.scheduledTime = "Choose a time in the future.";
      }
    }
  }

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
  if (published !== "true" && published !== "false" && !isScheduling) {
    errors.published = "Invalid publication status.";
  }

  if (!isEntryType || Object.keys(errors).length > 0) {
    return { success: false, errors };
  }

  return {
    success: true,
    data: {
      type,
      title,
      content,
      published: published !== "false",
      scheduledAt,
    },
  };
}
