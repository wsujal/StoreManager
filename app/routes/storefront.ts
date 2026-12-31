import type { LoaderFunctionArgs } from "react-router";
import { authenticate } from "../shopify.server";

export async function loader({ request }: LoaderFunctionArgs) {
  const { session } = await authenticate.public.appProxy(request);

  if (!session) {
    throw new Response("Unauthorized", { status: 401 });
  }

  return Response.json({
    success: true,
    message: "StoreManager App Proxy is working!",
    shop: session.shop,
  });
}