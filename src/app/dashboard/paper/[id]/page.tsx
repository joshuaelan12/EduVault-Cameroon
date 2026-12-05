import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import PaperViewer from '@/components/dashboard/PaperViewer';
import { paperEntries } from '@/lib/catalog';

export const dynamicParams = false;

export function generateStaticParams() {
  return paperEntries().map((p) => ({ id: p.id }));
}

function find(id: string) {
  return paperEntries().find((p) => p.id === id);
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const paper = find((await params).id);
  return { title: paper ? paper.title : 'Paper', robots: { index: false } };
}

export default async function PaperPage({ params }: { params: Promise<{ id: string }> }) {
  const paper = find((await params).id);
  if (!paper) notFound();
  const { id, url, title, year, label, context, free, collectionLabel, collectionHref } = paper;
  return <PaperViewer paper={{ id, url, title, year, label, context, free, collectionLabel, collectionHref }} />;
}
