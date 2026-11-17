import { getDocument, GlobalWorkerOptions } from 'pdfjs-dist'
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url'

GlobalWorkerOptions.workerSrc = workerUrl

const MAX_PAGES = 20
const SAME_LINE_PT = 3

const OCR_PAGES = 3

/** For PDFs that are only pictures: renders each page and reads it with OCR, all in the browser. */
export async function pdfOcrLines(data: ArrayBuffer, onProgress?: (note: string) => void): Promise<string[]> {
  const { createWorker } = await import('tesseract.js')
  const task = getDocument({ data: new Uint8Array(data), enableXfa: false })
  const doc = await task.promise
  const worker = await createWorker('eng')
  try {
    const lines: string[] = []
    const pages = Math.min(doc.numPages, OCR_PAGES)
    for (let p = 1; p <= pages; p++) {
      onProgress?.(`Reading page ${p} of ${pages}…`)
      const page = await doc.getPage(p)
      const viewport = page.getViewport({ scale: 2.5 })
      const canvas = document.createElement('canvas')
      canvas.width = Math.ceil(viewport.width)
      canvas.height = Math.ceil(viewport.height)
      await page.render({ canvas, viewport }).promise
      const { data: result } = await worker.recognize(canvas)
      lines.push(...result.text.split('\n').map((l) => l.trim()).filter(Boolean))
      page.cleanup()
    }
    return lines
  } finally {
    await worker.terminate()
    await task.destroy()
  }
}

/** Reads a PDF's text as visual lines (top to bottom, left to right) so table rows stay together. */
export async function pdfLines(data: ArrayBuffer): Promise<string[]> {
  const task = getDocument({ data: new Uint8Array(data), enableXfa: false })
  const doc = await task.promise
  try {
    const lines: string[] = []
    for (let p = 1; p <= Math.min(doc.numPages, MAX_PAGES); p++) {
      const page = await doc.getPage(p)
      const { items } = await page.getTextContent()
      const pieces = items
        .flatMap((item) => ('str' in item && item.str.trim() ? [{ x: item.transform[4] as number, y: item.transform[5] as number, str: item.str }] : []))
        .sort((a, b) => b.y - a.y || a.x - b.x)

      let row: typeof pieces = []
      const flush = () => {
        if (row.length) lines.push(row.sort((a, b) => a.x - b.x).map((r) => r.str.trim()).join(' '))
        row = []
      }
      for (const piece of pieces) {
        if (row.length && Math.abs(row[0].y - piece.y) > SAME_LINE_PT) flush()
        row.push(piece)
      }
      flush()
      page.cleanup()
    }
    return lines
  } finally {
    await task.destroy()
  }
}
