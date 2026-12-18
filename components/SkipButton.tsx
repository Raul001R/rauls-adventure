import Link from "next/link";

export function SkipButton() {
  return (
    <Link
      href="/classic"
      className="inline-block rounded-lg border-4 border-navy bg-ui px-5 py-3 font-pixel text-lg text-navy hover:bg-path focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-outline"
    >
      Skip to classic view
    </Link>
  );
}
