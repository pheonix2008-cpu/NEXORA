import { Fragment } from 'react'

function renderInline(text) {
  const tokens = text.split(/(\*\*[^*]+\*\*|__[^_]+__|`[^`]+`|\*[^*]+\*)/g)
  return tokens.map((token, index) => {
    if ((token.startsWith('**') && token.endsWith('**')) || (token.startsWith('__') && token.endsWith('__'))) {
      return <strong key={index}>{token.slice(2, -2)}</strong>
    }
    if (token.startsWith('`') && token.endsWith('`')) return <span className="formatted-text-code" key={index}>{token.slice(1, -1)}</span>
    if (token.startsWith('*') && token.endsWith('*')) return <em key={index}>{token.slice(1, -1)}</em>
    return token
  })
}

export default function FormattedText({ text }) {
  const lines = String(text || '')
    .replace(/\r\n?/g, '\n')
    .replace(/```[^\n]*\n?/g, '')
    .replace(/```/g, '')
    .split('\n')
  const blocks = []
  let paragraph = []
  let list = []
  let listType = ''

  function flushParagraph() {
    if (!paragraph.length) return
    blocks.push(<p key={`p-${blocks.length}`}>{paragraph.map((line, index) => <Fragment key={index}>{index > 0 && <br/>}{renderInline(line)}</Fragment>)}</p>)
    paragraph = []
  }

  function flushList() {
    if (!list.length) return
    const List = listType === 'ordered' ? 'ol' : 'ul'
    blocks.push(<List key={`list-${blocks.length}`}>{list.map((line, index) => <li key={index}>{renderInline(line)}</li>)}</List>)
    list = []
    listType = ''
  }

  lines.forEach(line => {
    const heading = line.match(/^#{1,3}\s+(.+)$/)
    const item = line.match(/^\s*(?:[-*•]\s+|(\d+)[.)]\s+)(.*)$/)
    if (heading) {
      flushParagraph()
      flushList()
      blocks.push(<h3 key={`h-${blocks.length}`}>{renderInline(heading[1])}</h3>)
    } else if (item) {
      flushParagraph()
      const nextType = item[1] ? 'ordered' : 'unordered'
      if (list.length && nextType !== listType) flushList()
      listType = nextType
      list.push(item[2])
    } else if (!line.trim()) {
      flushParagraph()
      flushList()
    } else {
      flushList()
      paragraph.push(line)
    }
  })
  flushParagraph()
  flushList()

  return <div className="formatted-text">{blocks}</div>
}
