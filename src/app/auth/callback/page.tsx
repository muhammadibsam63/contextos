import { redirect } from "next/navigation";

/** No external identity provider is configured, so this route never completes a
 *  federated login; it sends the visitor to the password sign-in instead of
 *  pretending to authenticate them. */
export default function AuthCallbackPage() {
  redirect("/login?notice=sso-not-configured");
}
