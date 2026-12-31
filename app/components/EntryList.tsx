import type { Entry } from "@prisma/client";
import { Form } from "react-router";

import type { EntryPageText } from "./EntryPage";

interface EntryListProps {
  text: EntryPageText;
  entries: Entry[];
}

export default function EntryList({ text, entries }: EntryListProps) {
  if (entries.length === 0) {
    return (
      <s-box padding="large">
        <s-stack direction="block" gap="base">
          <s-heading>{text.emptyHeading}</s-heading>
          <s-paragraph>{text.emptyMessage}</s-paragraph>
        </s-stack>
      </s-box>
    );
  }

  return (
    <s-stack direction="block" gap="base">
      {entries.map((entry) => {
        const modalId = `delete-modal-${entry.id}`;

        return (
          <s-box
            key={entry.id}
            padding="base"
            borderWidth="base"
            borderRadius="base"
          >
            <s-stack direction="block" gap="base">
              <s-heading>{entry.title}</s-heading>
              <s-paragraph>{entry.content}</s-paragraph>
              <s-text>Status: {entry.published ? "Published" : "Draft"}</s-text>

              <s-stack direction="inline" gap="base">
                <s-button variant="primary" href={`${text.path}?edit=${entry.id}`}>
                  Edit
                </s-button>

                <s-button
                  variant="primary"
                  tone="critical"
                  command="--show"
                  commandFor={modalId}
                  type="button"
                >
                  Delete
                </s-button>
              </s-stack>

              {/* Delete confirmation */}
              <Form method="post">
                <input type="hidden" name="intent" value="delete" />
                <input type="hidden" name="id" value={entry.id} />

                <s-modal
                  id={modalId}
                  heading={`${text.deleteLabel}?`}
                  size="small"
                >
                  <s-paragraph>
                    Are you sure you want to delete &quot;{entry.title}&quot;?
                    This action cannot be undone.
                  </s-paragraph>

                  <s-button
                    slot="primary-action"
                    variant="primary"
                    tone="critical"
                    type="submit"
                  >
                    {text.deleteLabel}
                  </s-button>

                  <s-button
                    slot="secondary-actions"
                    variant="secondary"
                    command="--hide"
                    commandFor={modalId}
                    type="button"
                  >
                    Cancel
                  </s-button>
                </s-modal>
              </Form>
            </s-stack>
          </s-box>
        );
      })}
    </s-stack>
  );
}
