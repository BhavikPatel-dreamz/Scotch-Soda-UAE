import {
  type HeadersFunction,
  type LoaderFunctionArgs,
  useLoaderData,
} from "react-router";
import { boundary } from "@shopify/shopify-app-react-router/server";

import { authenticate } from "../shopify.server";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { session } = await authenticate.admin(request);
  const storeHandle = session.shop.replace(/\.myshopify\.com$/, "");

  return {
    checkoutEditorUrl: `https://admin.shopify.com/store/${storeHandle}/settings/checkout/editor`,
  };
};

export default function Index() {
  const loaderData = useLoaderData<typeof loader>();

  return (
    <s-page heading="Be U Rewards">
      <s-section heading="Bring Be U Rewards to customer accounts">
        <s-paragraph>
          Give customers one place to link their Be U membership, verify their
          mobile number, activate an existing account, and view their reward
          points and membership tier.
        </s-paragraph>
      </s-section>

      <s-section heading="Complete setup">
        <s-unordered-list>
          <s-list-item>
            <s-text>Publish the extension.</s-text> publish the latest Be U
            Rewards customer account extension.
          </s-list-item>
          <s-list-item>
            <s-text>Open the editor.</s-text> Use the button below to open
            Shopify&apos;s checkout and customer accounts editor for this store.
          </s-list-item>
          <s-list-item>
            <s-text>Add Be U Rewards.</s-text> In the editor&apos;s Apps sidebar,
            select <s-text>Be U Rewards</s-text> and add it as a customer
            account page.
          </s-list-item>
          <s-list-item>
            <s-text>Save and add navigation.</s-text> Save the configuration,
            then add the generated Be U Rewards page to the customer account
            menu so customers can find it after signing in.
          </s-list-item>
        </s-unordered-list>

        <s-button
          href={loaderData.checkoutEditorUrl}
          target="_top"
          variant="primary"
        >
          Open checkout and accounts editor
        </s-button>
      </s-section>

      <s-section heading="What customers can do">
        <s-unordered-list>
          <s-list-item>
            Link an existing Be U account or create a new membership using a
            mobile number and one-time password.
          </s-list-item>
          <s-list-item>
            Activate an existing Be U membership when it needs activation.
          </s-list-item>
          <s-list-item>
            View available reward points and membership tier from their
            customer account.
          </s-list-item>
        </s-unordered-list>
      </s-section>

    
      <s-section slot="aside" heading="Extension details">
        <s-paragraph>
          <s-text>Extension name: </s-text>
          <s-text>Be U Rewards</s-text>
        </s-paragraph>
        <s-paragraph>
          <s-text>Surface: </s-text>
          <s-text>Customer accounts</s-text>
        </s-paragraph>
        <s-paragraph>
          This extension is configured in the checkout and customer accounts
          editor. It does not appear in the Online Store theme editor.
        </s-paragraph>
      </s-section>
    </s-page>
  );
}

export const headers: HeadersFunction = (headersArgs) => {
  return boundary.headers(headersArgs);
};
