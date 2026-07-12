import { useState } from 'react'
import { FileText, Download, Loader2, X, Copy, Mail, FileSpreadsheet } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { generateExecutiveReport, fetchESGContext } from '@/lib/ai/AIService'
import { renderMarkdown } from './MarkdownRenderer'
import { toast } from 'sonner'

export function ExecutiveReportButton() {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [report, setReport] = useState('')

  const handleGenerate = async () => {
    setOpen(true)
    setLoading(true)
    setReport('')
    try {
      const ctx = await fetchESGContext()
      const content = await generateExecutiveReport(ctx)
      setReport(content)
    } catch (err) {
      setReport('Failed to generate report. Please try again later.')
      toast.error('Report generation failed')
    } finally {
      setLoading(false)
    }
  }

  const handleDownloadMarkdown = () => {
    const blob = new Blob([report], { type: 'text/markdown' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `ecosphere-executive-report-${new Date().toISOString().split('T')[0]}.md`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
    toast.success('Report downloaded')
  }

  const handleDownloadPDF = () => {
    // Generate a simple HTML-based PDF via print window
    const html = `<html><head><title>EcoSphere Executive ESG Report</title><style>
      body { font-family: 'Inter', sans-serif; padding: 40px; color: #1a1a1a; }
      h1 { color: #16A34A; font-size: 24px; margin-bottom: 8px; }
      h2 { color: #15803D; font-size: 18px; margin-top: 24px; }
      h3 { font-size: 14px; margin-top: 16px; }
      table { border-collapse: collapse; width: 100%; margin: 12px 0; }
      th, td { border: 1px solid #ddd; padding: 8px; text-align: left; font-size: 12px; }
      th { background: #f0fdf4; }
      p, li { font-size: 13px; line-height: 1.6; }
      ul { padding-left: 20px; }
    </style></head><body>${markdownToHtml(report)}</body></html>`
    const win = window.open('', '_blank')
    if (win) {
      win.document.write(html)
      win.document.close()
      setTimeout(() => win.print(), 500)
      toast.success('Opening print dialog for PDF')
    } else {
      toast.error('Please allow popups to download PDF')
    }
  }

  const handleDownloadDocx = () => {
    // Generate a simple .doc file (Word-compatible HTML)
    const html = `<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word'><head><meta charset='utf-8'><title>Executive ESG Report</title></head><body style="font-family: 'Inter', sans-serif;">${markdownToHtml(report)}</body></html>`
    const blob = new Blob([html], { type: 'application/msword' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `ecosphere-executive-report-${new Date().toISOString().split('T')[0]}.doc`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
    toast.success('DOCX downloaded')
  }

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(report)
      toast.success('Report copied to clipboard')
    } catch {
      toast.error('Failed to copy')
    }
  }

  const handleEmail = () => {
    const subject = encodeURIComponent('EcoSphere Executive ESG Report')
    const body = encodeURIComponent(report)
    window.location.href = `mailto:?subject=${subject}&body=${body}`
  }

  return (
    <>
      <Button
        onClick={handleGenerate}
        variant="outline"
        className="w-full rounded-xl border-primary/30 bg-primary/5 hover:bg-primary/10 text-primary"
        size="sm"
      >
        <FileText className="h-3.5 w-3.5 mr-2" />
        Generate Board Report
      </Button>

      <AnimatePresence>
        {open && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
              className="fixed inset-0 z-[60] bg-black/50 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              className="fixed left-1/2 top-1/2 z-[70] w-[90%] max-w-2xl -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-border bg-card shadow-2xl"
            >
              {/* Header */}
              <div className="flex items-center justify-between border-b border-border px-5 py-3.5">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <FileText className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold">Executive ESG Report</h3>
                    <p className="text-[11px] text-muted-foreground">Board-ready summary</p>
                  </div>
                </div>
                <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => setOpen(false)}>
                  <X className="h-4 w-4" />
                </Button>
              </div>

              {/* Export toolbar */}
              {report && !loading && (
                <div className="flex items-center gap-2 border-b border-border px-5 py-2.5">
                  <span className="text-[11px] font-medium text-muted-foreground mr-1">Export:</span>
                  <Button size="sm" variant="outline" onClick={handleDownloadPDF} className="h-7 text-[11px]">
                    <FileText className="h-3 w-3 mr-1" /> PDF
                  </Button>
                  <Button size="sm" variant="outline" onClick={handleDownloadDocx} className="h-7 text-[11px]">
                    <FileSpreadsheet className="h-3 w-3 mr-1" /> DOCX
                  </Button>
                  <Button size="sm" variant="outline" onClick={handleDownloadMarkdown} className="h-7 text-[11px]">
                    <Download className="h-3 w-3 mr-1" /> Markdown
                  </Button>
                  <Button size="sm" variant="outline" onClick={handleCopy} className="h-7 text-[11px]">
                    <Copy className="h-3 w-3 mr-1" /> Copy
                  </Button>
                  <Button size="sm" variant="outline" onClick={handleEmail} className="h-7 text-[11px]">
                    <Mail className="h-3 w-3 mr-1" /> Email
                  </Button>
                </div>
              )}

              {/* Content */}
              <ScrollArea className="max-h-[60vh] px-5 py-4">
                {loading ? (
                  <div className="flex flex-col items-center justify-center py-20 gap-3">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                    <p className="text-sm text-muted-foreground">Generating executive report...</p>
                    <p className="text-xs text-muted-foreground">Analyzing live ESG data</p>
                  </div>
                ) : (
                  <div className="prose prose-sm max-w-none">{renderMarkdown(report)}</div>
                )}
              </ScrollArea>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  )
}

function markdownToHtml(md: string): string {
  return md
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/^# (.+)$/gm, '<h1>$1</h1>')
    .replace(/^## (.+)$/gm, '<h2>$1</h2>')
    .replace(/^### (.+)$/gm, '<h3>$1</h3>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/^\s*[-*]\s(.+)$/gm, '<li>$1</li>')
    .replace(/^\s*\d+\.\s(.+)$/gm, '<li>$1</li>')
    .replace(/\n\n/g, '</p><p>')
    .replace(/^(?!<[hul])(.+)$/gm, '<p>$1</p>')
    .replace(/<li>/g, '<ul><li>')
    .replace(/<\/li>(?!<li>)/g, '</li></ul>')
    .replace(/<ul><ul>/g, '<ul>')
    .replace(/<\/ul><\/ul>/g, '</ul>')
}
