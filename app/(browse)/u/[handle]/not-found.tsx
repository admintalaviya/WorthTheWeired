import Link from "next/link";

export default function ProfileNotFound() {
  return (
    <article className="account-page">
      <h1>No handle here</h1>
      <p className="lede">That name is not on the board.</p>
      <p>
        <Link className="paddle" href="/explore">
          Explore the absurd
        </Link>
      </p>
    </article>
  );
}
