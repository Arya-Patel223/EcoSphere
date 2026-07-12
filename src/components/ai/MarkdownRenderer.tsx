import React from 'react'

// Lightweight markdown renderer supporting: headers, bold, italic, lists, tables, code, hr
export function renderMarkdown(text: string): React.ReactNode {
  if (!text) return null

  const lines = text.split('\n')
  const elements: React.ReactNode[] = []
  let key = 0

  let i = 0
  while (i < lines.length) {
    const line = lines[i]

    // Table detection
    if (line.includes('|') && i + 1 < lines.length && lines[i + 1].includes('---')) {
      const tableRows: string[] = []
      tableRows.push(line)
      i++
      // Skip separator
      i++
      while (i < lines.length && lines[i].includes('|')) {
        tableRows.push(lines[i])
        i++
      }
      elements.push(renderTable(tableRows, key++))
      continue
    }

    // Headers
    if (line.startsWith('### ')) {
      elements.push(<h4 key={key++} className="text-sm font-semibold mt-3 mb-1.5 text-foreground">{renderInline(line.slice(4))}</h4>)
      i++
      continue
    }
    if (line.startsWith('## ')) {
      elements.push(<h3 key={key++} className="text-base font-bold mt-4 mb-2 text-foreground">{renderInline(line.slice(3))}</h3>)
      i++
      continue
    }
    if (line.startsWith('# ')) {
      elements.push(<h2 key={key++} className="text-lg font-bold mt-4 mb-2 text-foreground">{renderInline(line.slice(2))}</h2>)
      i++
      continue
    }

    // Horizontal rule
    if (line.trim() === '---' || line.trim() === '***') {
      elements.push(<hr key={key++} className="my-3 border-border" />)
      i++
      continue
    }

    // Unordered list
    if (line.match(/^\s*[-*]\s/)) {
      const items: string[] = []
      while (i < lines.length && lines[i].match(/^\s*[-*]\s/)) {
        items.push(lines[i].replace(/^\s*[-*]\s/, ''))
        i++
      }
      elements.push(
        <ul key={key++} className="my-2 ml-4 space-y-1 list-disc list-outside">
          {items.map((item, idx) => (
            <li key={idx} className="text-sm leading-relaxed">{renderInline(item)}</li>
          ))}
        </ul>
      )
      continue
    }

    // Ordered list
    if (line.match(/^\s*\d+\.\s/)) {
      const items: string[] = []
      while (i < lines.length && lines[i].match(/^\s*\d+\.\s/)) {
        items.push(lines[i].replace(/^\s*\d+\.\s/, ''))
        i++
      }
      elements.push(
        <ol key={key++} className="my-2 ml-4 space-y-1 list-decimal list-outside">
          {items.map((item, idx) => (
            <li key={idx} className="text-sm leading-relaxed">{renderInline(item)}</li>
          ))}
        </ol>
      )
      continue
    }

    // Empty line
    if (line.trim() === '') {
      i++
      continue
    }

    // Regular paragraph
    const paraLines: string[] = []
    while (i < lines.length && lines[i].trim() !== '' && !lines[i].startsWith('#') && !lines[i].match(/^\s*[-*]\s/) && !lines[i].match(/^\s*\d+\.\s/) && lines[i].trim() !== '---' && !(lines[i].includes('|') && i + 1 < lines.length && lines[i + 1].includes('---'))) {
      paraLines.push(lines[i])
      i++
    }
    if (paraLines.length > 0) {
      elements.push(
        <p key={key++} className="text-sm leading-relaxed my-1.5">{renderInline(paraLines.join(' '))}</p>
      )
    }
  }

  return <div className="space-y-0.5">{elements}</div>
}

function renderTable(rows: string[], key: number): React.ReactNode {
  const headers = rows[0].split('|').map((h) => h.trim()).filter(Boolean)
  const bodyRows = rows.slice(1).map((r) =>
    r.split('|').map((c) => c.trim()).filter(Boolean)
  )

  return (
    <div key={key} className="my-3 overflow-x-auto rounded-lg border border-border">
      <table className="w-full text-xs">
        <thead className="bg-muted/50">
          <tr>
            {headers.map((h, idx) => (
              <th key={idx} className="border-b border-border px-3 py-1.5 text-left font-semibold text-foreground">
                {renderInline(h)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {bodyRows.map((row, ridx) => (
            <tr key={ridx} className="even:bg-muted/20">
              {row.map((cell, cidx) => (
                <td key={cidx} className="border-b border-border/50 px-3 py-1.5 text-muted-foreground">
                  {renderInline(cell)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function renderInline(text: string): React.ReactNode {
  // Process bold, italic, and inline code
  const parts: React.ReactNode[] = []
  let remaining = text
  let key = 0

  while (remaining.length > 0) {
    // Bold **text**
    const boldMatch = remaining.match(/\*\*(.+?)\*\*/)
    // Italic *text* (but not **)
    const italicMatch = remaining.match(/(?<!\*)\*(?!\*)(.+?)(?<!\*)\*(?!\*)/)
    // Inline code `text`
    const codeMatch = remaining.match(/`(.+?)`/)

    // Find the earliest match
    const matches = [
      { type: 'bold', match: boldMatch, idx: boldMatch?.index ?? -1 },
      { type: 'italic', match: italicMatch, idx: italicMatch?.index ?? -1 },
      { type: 'code', match: codeMatch, idx: codeMatch?.index ?? -1 },
    ].filter((m) => m.idx >= 0)

    if (matches.length === 0) {
      parts.push(remaining)
      break
    }

    matches.sort((a, b) => a.idx - b.idx)
    const earliest = matches[0]

    if (earliest.idx > 0) {
      parts.push(remaining.slice(0, earliest.idx))
    }

    if (earliest.type === 'bold') {
      parts.push(<strong key={key++} className="font-semibold text-foreground">{earliest.match![1]}</strong>)
    } else if (earliest.type === 'italic') {
      parts.push(<em key={key++}>{earliest.match![1]}</em>)
    } else if (earliest.type === 'code') {
      parts.push(
        <code key={key++} className="rounded bg-muted px-1.5 py-0.5 text-xs font-mono font-medium text-foreground">
          {earliest.match![1]}
        </code>
      )
    }

    remaining = remaining.slice(earliest.idx + earliest.match![0].length)
  }

  return <>{parts}</>
}
