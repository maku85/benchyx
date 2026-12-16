import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { findTool, TOOLS } from "@/tools/registry";

// Static export: one HTML page per tool, nothing else under this segment.
export const dynamicParams = false;

export function generateStaticParams() {
  return TOOLS.map((tool) => ({ tool: tool.id }));
}

type Props = { params: Promise<{ tool: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const tool = findTool((await params).tool);
  if (!tool) return {};
  const url = `/${tool.id}/`;
  return {
    title: tool.title,
    description: tool.description,
    alternates: { canonical: url },
    // openGraph and twitter replace the layout's objects, so the image is repeated here.
    openGraph: {
      title: `${tool.title} | Benchyx`,
      description: tool.description,
      url,
      siteName: "Benchyx",
      images: [{ url: "/banner.webp", width: 1424, height: 752, alt: "Benchyx" }],
      locale: "en_US",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: `${tool.title} | Benchyx`,
      description: tool.description,
      images: ["/banner.webp"],
    },
  };
}

// The tool itself is rendered by the shell in the layout; the page adds its heading.
export default async function ToolPage({ params }: Props) {
  const tool = findTool((await params).tool);
  if (!tool) notFound();
  return <h1 className="sr-only">{tool.title}</h1>;
}
