
import type {
  HeadersFunction,
  LoaderFunctionArgs,
} from "react-router";

import { authenticate } from "../shopify.server";
import { boundary } from "@shopify/shopify-app-react-router/server";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  await authenticate.admin(request);
  return null;
};

export default function Index() {
  return (
    <s-page heading="StoreManager">
      <s-section heading="Welcome to StoreManager">
        <s-paragraph>
          Manage your store announcements and frequently asked questions
          from one place.
        </s-paragraph>
      </s-section>

      <s-section heading="Content Management">
        <s-stack direction="block" gap="base">
          <s-box
            padding="base"
            borderWidth="base"
            borderRadius="base"
          >
            <s-heading>Announcements</s-heading>
            <s-paragraph>
              Create, edit, publish and delete announcements
              for your store.
            </s-paragraph>
            <s-link href="/app/announcements">
              Manage announcements →
            </s-link>
          </s-box>

          <s-box
            padding="base"
            borderWidth="base"
            borderRadius="base"
          >
            <s-heading>Frequently Asked Questions</s-heading>
            <s-paragraph>
              Manage customer questions and their answers.
            </s-paragraph>
            <s-link href="/app/faqs">
              Manage FAQs →
            </s-link>
          </s-box>
        </s-stack>
      </s-section>

      <s-section heading="About">
        <s-paragraph>
          StoreManager is a store content management application
          built using Shopify React Router, Polaris web components,
          Prisma and SQLite.
        </s-paragraph>
      </s-section>
    </s-page>
  );
}

export const headers: HeadersFunction = (headersArgs) => {
  return boundary.headers(headersArgs);
};
