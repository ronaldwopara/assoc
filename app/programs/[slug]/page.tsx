import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { HomePage } from "@/components/home-page";
import { getSiteContent } from "@/lib/site-content";
import { PROGRAM_SLUGS, programForSlug, programPath } from "@/lib/program-slugs";

/** A program's shareable link: the homepage, opened on that program's description. */

export function generateStaticParams() {
  return Object.values(PROGRAM_SLUGS).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/programs/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const program = programForSlug((await getSiteContent()).programs.items, slug);
  if (!program) return {};
  const description = program.description || program.desc;
  return {
    title: program.title,
    description,
    alternates: { canonical: programPath(program.area) },
    openGraph: { title: program.title, description, url: programPath(program.area) },
    twitter: { title: program.title, description },
  };
}

export default async function ProgramPage({ params }: PageProps<"/programs/[slug]">) {
  const { slug } = await params;
  const program = programForSlug((await getSiteContent()).programs.items, slug);
  if (!program) notFound();
  return <HomePage openProgram={program.area} />;
}
