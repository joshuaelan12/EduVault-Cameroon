'use client';

import { useEffect, useRef, useState } from 'react';
import { Loader2, Minus, Plus, AlertTriangle } from 'lucide-react';
import type { PDFDocumentProxy } from 'pdfjs-dist';
import { Button } from '@/components/ui/button';

type PdfJs = typeof import('pdfjs-dist');

let pdfjsPromise: Promise<PdfJs> | null = null;

/** Loads pdf.js from /public/pdfjs (copied there at build time), once per visit. */
function loadPdfJs(): Promise<PdfJs> {
  if (!pdfjsPromise) {
    pdfjsPromise = import(/* webpackIgnore: true */ '/pdfjs/pdf.min.mjs' as string).then((mod: PdfJs) => {
      mod.GlobalWorkerOptions.workerSrc = '/pdfjs/pdf.worker.min.mjs';
      return mod;
    });
    pdfjsPromise.catch(() => {
      pdfjsPromise = null;
    });
  }
  return pdfjsPromise;
}

const ZOOMS = [0.75, 1, 1.25, 1.5, 2];

/** Draws one page on a canvas once it scrolls near the screen. */
function PdfPage({ pdf, number, width, ratio }: { pdf: PDFDocumentProxy; number: number; width: number; ratio: number }) {
  const holder = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [visible, setVisible] = useState(false);
  const [drawn, setDrawn] = useState(false);

  useEffect(() => {
    const el = holder.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setVisible(true), { rootMargin: '800px 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!visible || !canvas.current || width <= 0) return;
    let cancelled = false;
    let task: { cancel: () => void; promise: Promise<void> } | null = null;
    (async () => {
      const page = await pdf.getPage(number);
      if (cancelled) return;
      const base = page.getViewport({ scale: 1 });
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const viewport = page.getViewport({ scale: (width / base.width) * dpr });
      const c = canvas.current!;
      c.width = Math.floor(viewport.width);
      c.height = Math.floor(viewport.height);
      task = page.render({ canvasContext: c.getContext('2d')!, viewport });
      try {
        await task.promise;
        if (!cancelled) setDrawn(true);
      } catch {
        /* cancelled by a zoom change */
      }
    })();
    return () => {
      cancelled = true;
      task?.cancel();
    };
  }, [pdf, number, width, visible]);

  return (
    <div
      ref={holder}
      className="relative mx-auto overflow-hidden rounded-md bg-white shadow-md ring-1 ring-black/5"
      style={{ width, minHeight: drawn ? undefined : width * ratio }}
    >
      <canvas ref={canvas} className="block h-auto w-full" aria-label={`Page ${number}`} />
      {!drawn && (
        <div className="absolute inset-0 flex items-center justify-center text-sm text-muted-foreground">
          <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" /> Page {number}
        </div>
      )}
    </div>
  );
}

/** Shows a PDF inside the page, without the browser's download or print buttons. */
export default function PdfViewer({ url, title }: { url: string; title: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [pdf, setPdf] = useState<PDFDocumentProxy | null>(null);
  const [ratio, setRatio] = useState(1.414);
  const [error, setError] = useState(false);
  const [boxWidth, setBoxWidth] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let doc: PDFDocumentProxy | null = null;
    let cancelled = false;
    setPdf(null);
    setError(false);
    loadPdfJs()
      .then((pdfjs) => pdfjs.getDocument({ url, isEvalSupported: false }).promise)
      .then(async (d) => {
        doc = d;
        const first = await d.getPage(1);
        const vp = first.getViewport({ scale: 1 });
        if (cancelled) return;
        setRatio(vp.height / vp.width);
        setPdf(d);
      })
      .catch((e) => {
        console.error('PDF load failed', e);
        if (!cancelled) setError(true);
      });
    return () => {
      cancelled = true;
      doc?.destroy();
    };
  }, [url, attempt]);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setBoxWidth(Math.floor(e.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Fit the page width to the screen (max 900px), then apply the zoom.
  const pageWidth = Math.max(240, Math.round(Math.min(boxWidth, 900) * zoom));

  return (
    <div className="rounded-2xl border bg-muted/50">
      <div className="sticky top-0 z-10 flex items-center justify-between gap-2 rounded-t-2xl border-b bg-card/95 px-3 py-2 backdrop-blur">
        <p className="truncate text-sm text-muted-foreground">{pdf ? `${pdf.numPages} page${pdf.numPages === 1 ? '' : 's'}` : 'Loading…'}</p>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" aria-label="Zoom out" disabled={zoom <= ZOOMS[0]} onClick={() => setZoom(ZOOMS[Math.max(0, ZOOMS.indexOf(zoom) - 1)])}>
            <Minus className="h-4 w-4" />
          </Button>
          <span className="w-12 text-center text-sm tabular-nums">{Math.round(zoom * 100)}%</span>
          <Button variant="ghost" size="icon" aria-label="Zoom in" disabled={zoom >= ZOOMS[ZOOMS.length - 1]} onClick={() => setZoom(ZOOMS[Math.min(ZOOMS.length - 1, ZOOMS.indexOf(zoom) + 1)])}>
            <Plus className="h-4 w-4" />
          </Button>
        </div>
      </div>
      <div
        ref={box}
        className="overflow-x-auto p-2 sm:p-4"
        onContextMenu={(e) => e.preventDefault()}
        aria-label={`${title} (document viewer)`}
      >
        {error ? (
          <div className="flex flex-col items-center gap-3 py-16 text-center">
            <AlertTriangle className="h-8 w-8 text-amber-600" aria-hidden="true" />
            <p className="font-medium">This paper could not be opened.</p>
            <p className="max-w-sm text-sm text-muted-foreground">Check your internet connection and try again.</p>
            <Button variant="outline" onClick={() => setAttempt((a) => a + 1)}>
              Try again
            </Button>
          </div>
        ) : !pdf ? (
          <div className="flex items-center justify-center py-24 text-muted-foreground">
            <Loader2 className="mr-2 h-5 w-5 animate-spin" aria-hidden="true" /> Opening paper…
          </div>
        ) : (
          <div className="flex select-none flex-col gap-3 sm:gap-4" style={{ minWidth: pageWidth }}>
            {Array.from({ length: pdf.numPages }, (_, i) => (
              <PdfPage key={`${i}-${pageWidth}`} pdf={pdf} number={i + 1} width={pageWidth} ratio={ratio} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
