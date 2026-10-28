import Link from "next/link";

export default function NotFound() {
  return (
    <div className="missing">
      <h1>This lot is not on the board.</h1>
      <p>The catalog is picky. The question may have the wrong address, or the tag was never printed.</p>
      <Link className="paddle" href="/explore">
        Explore the absurd
      </Link>
    </div>
  );
}
