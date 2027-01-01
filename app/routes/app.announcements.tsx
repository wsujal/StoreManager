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
  type: "announcement",
  path: "/app/announcements",
  pageHeading: "Announcements",
  editHeading: "Edit announcement",
  createLabel: "Create announcement",
  titleLabel: "Announcement title",
  contentLabel: "Announcement content",
  listHeading: "Manage announcements",
  emptyHeading: "No announcements yet",
  emptyMessage: "Your announcements will appear here once you create them.",
  deleteLabel: "Delete announcement",
  reorderable: true,
};

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { admin, session } = await authenticate.admin(request);

  const response = await admin.graphql(`
    query ShopTimezone {
      shop {
        ianaTimezone
      }
    }
  `);

  const responseJson = await response.json();
  const timezone = responseJson.data?.shop?.ianaTimezone ?? "UTC";

  return {
    ...(await loadEntries(request, session.shop, "announcement")),
    timezone,
  };
};

export const action = async ({ request }: ActionFunctionArgs) => {
  const { admin, session } = await authenticate.admin(request);
  const formData = await request.formData();

  const response = await admin.graphql(`
    query ShopTimezone {
      shop {
        ianaTimezone
      }
    }
  `);

  const responseJson = await response.json();
  const timezone = responseJson.data?.shop?.ianaTimezone ?? "UTC";

  return handleEntryAction(session.shop, "announcement", formData, timezone);
};

export default function Announcements() {
  const { entries, editingEntry, timezone, now } =
    useLoaderData<typeof loader>();

  const actionData = useActionData<typeof action>();

  return (
    <EntryPage
      text={text}
      entries={entries}
      editingEntry={editingEntry}
      actionData={actionData}
      timezone={timezone}
      now={now}
    />
  );
}

export const headers: HeadersFunction = (headersArgs) => {
  return boundary.headers(headersArgs);
};
