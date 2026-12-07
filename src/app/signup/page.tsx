import { redirect } from "next/navigation";

/** Alias kept for inbound links: the canonical signup route is /register. */
export default function SignupAliasPage() {
  redirect("/register");
}
