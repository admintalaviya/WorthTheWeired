import type { Metadata } from "next";
import { HandleForm, SignInForm } from "@/components/AccountForm";
import { currentUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Account",
  description: "Optional sign-in. Name a handle if you want your tags attributed.",
  robots: { index: false, follow: false },
};

export default async function AccountPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string | string[] }>;
}) {
  const user = await currentUser();
  const query = await searchParams;
  const linkError = Array.isArray(query.error) ? query.error[0] : query.error;

  return (
    <article className="account-page">
      <p className="eyebrow">Optional</p>
      <h1>Account</h1>
      {linkError ? <p className="form-error">{linkError}</p> : null}
      {user ? (
        <>
          <p className="lede">
            You’re signed in. Pick a handle if you want “Named by” on your tags. Leave it blank and you stay
            anonymous. Naming a price never requires this.
          </p>
          <HandleForm user={user} />
        </>
      ) : (
        <>
          <p className="lede">
            Sign in with a magic link if you want recognition later. Guests can still name every price. No
            password. No wall.
          </p>
          <SignInForm />
        </>
      )}
    </article>
  );
}
