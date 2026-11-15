import { parse as parseSfc } from '@vue/compiler-sfc'
import { parse as parseTemplate } from '@vue/compiler-dom'

const FLAGS = new Set(['isPro', 'isProBuild'])
const ELEMENT = 1
const DIRECTIVE = 7

function classify(exp) {
  const src = (exp ?? '').trim()
  if (src.includes('||')) {
    return { kind: 'cond', exp: src }
  }
  const parts = src.split('&&').map((p) => p.trim())
  if (parts.some((p) => FLAGS.has(p))) {
    return { kind: 'false' }
  }
  const rest = parts.filter((p) => !(p.startsWith('!') && FLAGS.has(p.slice(1).trim())))
  if (rest.length === 0) {
    return { kind: 'true' }
  }
  return { kind: 'cond', exp: rest.join(' && '), changed: rest.length !== parts.length }
}

function branchDirective(node) {
  return node.props.find((p) => p.type === DIRECTIVE && ['if', 'else-if', 'else'].includes(p.name))
}

function processChildren(children, edits) {
  const elements = children.filter((c) => c.type === ELEMENT)
  let i = 0
  while (i < elements.length) {
    const node = elements[i]
    const dir = branchDirective(node)
    if (!dir || dir.name !== 'if') {
      processChildren(node.children ?? [], edits)
      i++
      continue
    }
    const chain = [node]
    let j = i + 1
    while (j < elements.length) {
      const d = branchDirective(elements[j])
      if (!d || d.name === 'if') {
        break
      }
      chain.push(elements[j])
      j++
    }
    const branches = chain.map((el) => {
      const d = branchDirective(el)
      const c = d.name === 'else' ? { kind: 'true', isElse: true } : classify(d.exp?.content)
      return { el, d, ...c }
    })
    const touched = branches.some((b) => b.kind !== 'cond' && !b.isElse) || branches.some((b) => b.changed)
    if (!touched) {
      for (const b of branches) {
        processChildren(b.el.children ?? [], edits)
      }
      i = j
      continue
    }
    const kept = []
    const shadowed = new Set()
    for (const b of branches) {
      if (b.kind === 'cond' && shadowed.has(b.exp)) {
        edits.push([b.el.loc.start.offset, b.el.loc.end.offset, ''])
        continue
      }
      if (b.changed) {
        shadowed.add(b.exp)
      }
      if (b.kind === 'false') {
        edits.push([b.el.loc.start.offset, b.el.loc.end.offset, ''])
        continue
      }
      if (kept.length && kept[kept.length - 1].kind === 'true') {
        edits.push([b.el.loc.start.offset, b.el.loc.end.offset, ''])
        continue
      }
      kept.push(b)
    }
    kept.forEach((b, idx) => {
      let attr
      if (b.kind === 'true') {
        attr = idx === 0 ? '' : 'v-else'
      } else {
        attr = `${idx === 0 ? 'v-if' : 'v-else-if'}="${b.exp}"`
      }
      edits.push([b.d.loc.start.offset, b.d.loc.end.offset, attr])
      processChildren(b.el.children ?? [], edits)
    })
    i = j
  }
}

export function stripProTemplateSource(template) {
  const ast = parseTemplate(template, { comments: true })
  const edits = []
  processChildren(ast.children, edits)
  if (!edits.length) {
    return template
  }
  let out = template
  for (const [start, end, text] of edits.sort((a, b) => b[0] - a[0])) {
    let s = start
    let e = end
    if (text === '') {
      while (s > 0 && /[ \t]/.test(out[s - 1])) {
        s--
      }
      if (out[s - 1] === '\n' && out[e] === '\n') {
        s--
      }
    }
    out = out.slice(0, s) + text + out.slice(e)
  }
  return out
}

export function stripProSfc(code, filename = 'x.vue') {
  const { descriptor } = parseSfc(code, { filename })
  const tpl = descriptor.template
  if (!tpl || !/\bisPro(Build)?\b/.test(tpl.content)) {
    return code
  }
  const { start, end } = tpl.loc
  return code.slice(0, start.offset) + stripProTemplateSource(code.slice(start.offset, end.offset)) + code.slice(end.offset)
}
