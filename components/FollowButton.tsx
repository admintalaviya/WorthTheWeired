import { followHandle, unfollowHandle } from "@/app/actions";

export function FollowButton({
  handle,
  following,
  signedIn,
}: {
  handle: string;
  following: boolean;
  signedIn: boolean;
}) {
  if (!signedIn) {
    return (
      <p className="follow-hint">
        <a className="text-link" href="/account">
          Sign in
        </a>{" "}
        to follow @{handle}.
      </p>
    );
  }

  if (following) {
    return (
      <form action={unfollowHandle} className="follow-form">
        <input type="hidden" name="handle" value={handle} />
        <button type="submit" className="nav-paddle is-outline">
          Following
        </button>
      </form>
    );
  }

  return (
    <form action={followHandle} className="follow-form">
      <input type="hidden" name="handle" value={handle} />
      <button type="submit" className="paddle">
        Follow
      </button>
    </form>
  );
}
