import { redirect } from "next/navigation";

function extractUrl(searchParams: Record<string, string | string[] | undefined>): string | null {
  const direct = searchParams.url;
  if (typeof direct === "string" && direct.startsWith("http")) return direct;

  const text = searchParams.text;
  if (typeof text === "string") {
    const match = text.match(/https?:\/\/[^\s]+/i);
    if (match?.[0]) return match[0];
  }

  const title = searchParams.title;
  if (typeof title === "string") {
    const match = title.match(/https?:\/\/[^\s]+/i);
    if (match?.[0]) return match[0];
  }

  return null;
}

export default async function ShareTargetPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const url = extractUrl(params);

  if (!url) {
    redirect("/");
  }

  redirect(`/add?url=${encodeURIComponent(url)}`);
}
