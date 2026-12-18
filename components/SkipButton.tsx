import Link from "next/link";

export function SkipButton() {
  return (
    <Link
      href="/classic"
      className="rounded-lg border-4 border-ui px-5 py-3 font-pixel text-lg text-ui hover:bg-ui hover:text-outline focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-path"
    >
      Skip to classic view
    </Link>
  );
}
