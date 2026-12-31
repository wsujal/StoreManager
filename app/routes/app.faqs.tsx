import type {
  ActionFunctionArgs,
  HeadersFunction,
  LoaderFunctionArgs,
} from "react-router";
import { useActionData, useLoaderData } from "react-router";
import { boundary } from "@shopify/shopify-app-react-router/server";

import { authenticate } from "../shopify.server";
import { handleEntryAction, loadEntries } from "../models/entry-actions.server";
import EntryPage, { type EntryPageText } from "../components/EntryPage";

const text: EntryPageText = {
  type: "faq",
  path: "/app/faqs",
  pageHeading: "FAQs",
  editHeading: "Edit FAQ",
  createLabel: "Create FAQ",
  titleLabel: "Question",
  contentLabel: "Answer",
  listHeading: "Manage FAQs",
  emptyHeading: "No FAQs yet",
  emptyMessage: "Your FAQs will appear here once you create them.",
  deleteLabel: "Delete FAQ",
};

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { session } = await authenticate.admin(request);

  return loadEntries(request, session.shop, "faq");
};

export const action = async ({ request }: ActionFunctionArgs) => {
  const { session } = await authenticate.admin(request);
  const formData = await request.formData();

  return handleEntryAction(session.shop, "faq", formData);
};

export default function FAQs() {
  const { entries, editingEntry, now } = useLoaderData<typeof loader>();
  const actionData = useActionData<typeof action>();

  return (
    <EntryPage
      text={text}
      entries={entries}
      editingEntry={editingEntry}
      actionData={actionData}
      now={now}
    />
  );
}

export const headers: HeadersFunction = (headersArgs) => {
  return boundary.headers(headersArgs);
};
