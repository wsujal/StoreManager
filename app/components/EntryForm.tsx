import { Form } from "react-router";

import type { ValidationErrors } from "../utils/entry-validation.server";
import type { EntryPageText } from "./EntryPage";

// What the action returns when validation fails
export interface FailedSubmission {
  values: { title: string; content: string; published: string };
  errors: ValidationErrors;
  editingId: string | null;
}

interface EntryFormProps {
  text: EntryPageText;
  // Set when editing, left out when creating
  entry?: { id: string; title: string; content: string; published: boolean };
  failed: FailedSubmission | null;
}

export default function EntryForm({ text, entry, failed }: EntryFormProps) {
  return (
    <Form method="post">
      <input type="hidden" name="intent" value={entry ? "update" : "create"} />
      {entry && <input type="hidden" name="id" value={entry.id} />}
      <input type="hidden" name="type" value={text.type} />

      <s-stack direction="block" gap="base">
        <s-text-field
          label={text.titleLabel}
          name="title"
          required
          value={failed?.values.title ?? entry?.title ?? ""}
        />

        {failed?.errors.title && (
          <s-text color="base">{failed.errors.title}</s-text>
        )}

        <s-text-area
          label={text.contentLabel}
          name="content"
          required
          rows={4}
          value={failed?.values.content ?? entry?.content ?? ""}
        />

        {failed?.errors.content && (
          <s-text color="base">{failed.errors.content}</s-text>
        )}

        <s-select
          label="Publication status"
          name="published"
          value={failed?.values.published ?? String(entry?.published ?? false)}
        >
          <s-option value="false">Draft</s-option>
          <s-option value="true">Published</s-option>
        </s-select>

        {entry ? (
          <s-stack direction="inline" gap="base">
            <s-button variant="primary" type="submit">
              Save changes
            </s-button>

            <s-button variant="secondary" href={text.path}>
              Cancel
            </s-button>
          </s-stack>
        ) : (
          <s-button variant="primary" type="submit">
            {text.createLabel}
          </s-button>
        )}
      </s-stack>
    </Form>
  );
}
