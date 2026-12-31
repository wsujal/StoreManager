
import type { LoaderFunctionArgs } from "react-router";
import { authenticate } from "../shopify.server";
import { getPublishedEntries } from "../models/entry.server";

export async function loader({ request }: LoaderFunctionArgs) {
  const { session } = await authenticate.public.appProxy(request);

  if (!session) {
    throw new Response("Unauthorized", { status: 401 });
  }

  const announcements = await getPublishedEntries(session.shop, "announcement");

  return Response.json(announcements, {
    headers: {
      "Cache-Control": "no-store",
    },
  });
}

