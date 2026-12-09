// boundary.yaml / plan.md 的共享解析库。
// 归 writing-plans 所有；subagent-driven-development 的脚本也引用它。
// 修改格式时，两边的脚本与测试都要一起核对。

// ---------------------------------------------------------------- YAML 子集

export class ParseError extends Error {}

function stripComment(line) {
  let inSingle = false;
  let inDouble = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (c === "'" && !inDouble) inSingle = !inSingle;
    else if (c === '"' && !inSingle) inDouble = !inDouble;
    else if (c === '#' && !inSingle && !inDouble && (i === 0 || /\s/.test(line[i - 1]))) {
      return line.slice(0, i);
    }
  }
  return line;
}

function splitFlow(body) {
  const parts = [];
  let depth = 0;
  let inSingle = false;
  let inDouble = false;
  let cur = '';
  for (const c of body) {
    if (c === "'" && !inDouble) inSingle = !inSingle;
    else if (c === '"' && !inSingle) inDouble = !inDouble;
    if (!inSingle && !inDouble) {
      if (c === '[' || c === '{') depth++;
      else if (c === ']' || c === '}') depth--;
      else if (c === ',' && depth === 0) {
        parts.push(cur);
        cur = '';
        continue;
      }
    }
    cur += c;
  }
  if (cur.trim()) parts.push(cur);
  return parts;
}

function parseScalar(text, lineNo) {
  const t = text.trim();
  if (t === '' || t === 'null' || t === '~') return null;
  if (t === 'true') return true;
  if (t === 'false') return false;
  if (/^-?\d+$/.test(t)) return Number(t);
  if ((t.startsWith('"') && t.endsWith('"')) || (t.startsWith("'") && t.endsWith("'"))) {
    return t.slice(1, -1);
  }
  if (t.includes('{') || t.includes('[')) {
    throw new ParseError(`第 ${lineNo} 行：未闭合的括号结构「${t}」`);
  }
  return t;
}

function parseFlowList(text, lineNo) {
  const inner = text.trim().slice(1, -1).trim();
  if (!inner) return [];
  return splitFlow(inner).map((p) => parseScalar(p, lineNo));
}

function parseFlowMap(text, lineNo) {
  const inner = text.trim().slice(1, -1).trim();
  const obj = {};
  if (!inner) return obj;
  for (const part of splitFlow(inner)) {
    const m = part.match(/^\s*([A-Za-z_][\w.-]*)\s*:\s*([\s\S]*)$/);
    if (!m) throw new ParseError(`第 ${lineNo} 行：行内映射项「${part.trim()}」不是 key: value`);
    obj[m[1]] = parseScalar(m[2], lineNo);
  }
  return obj;
}

export function parseYaml(text) {
  const raw = [];
  text.split(/\r?\n/).forEach((line, i) => {
    const stripped = stripComment(line);
    if (!stripped.trim()) return;
    if (stripped.includes('\t')) throw new ParseError(`第 ${i + 1} 行：请使用空格缩进`);
    const indent = stripped.match(/^ */)[0].length;
    raw.push({ indent, text: stripped.trim(), line: i + 1 });
  });

  let idx = 0;

  function matchKey(t) {
    const m = t.match(/^([A-Za-z_][\w.-]*)\s*:\s*([\s\S]*)$/);
    return m ? { key: m[1], value: m[2] } : null;
  }

  function parseValue(inline, keyIndent, lineNo) {
    const v = (inline || '').trim();
    if (v === '') {
      if (idx < raw.length && raw[idx].indent > keyIndent) return parseBlock(raw[idx].indent);
      return null;
    }
    if (v.startsWith('[')) return parseFlowList(v, lineNo);
    if (v.startsWith('{')) return parseFlowMap(v, lineNo);
    return parseScalar(v, lineNo);
  }

  function parseBlock(indent) {
    if (idx < raw.length && raw[idx].indent === indent && raw[idx].text.startsWith('-')) {
      return parseList(indent);
    }
    return parseMap(indent);
  }

  function parseMap(indent) {
    const obj = {};
    while (idx < raw.length && raw[idx].indent === indent) {
      const line = raw[idx];
      if (line.text.startsWith('-')) break;
      const m = matchKey(line.text);
      if (!m) throw new ParseError(`第 ${line.line} 行：期望「key: value」，得到「${line.text}」`);
      idx++;
      obj[m.key] = parseValue(m.value, indent, line.line);
    }
    return obj;
  }

  function parseList(indent) {
    const arr = [];
    while (idx < raw.length && raw[idx].indent === indent && raw[idx].text.startsWith('-')) {
      const line = raw[idx];
      const rest = line.text.replace(/^-\s*/, '');
      idx++;
      if (rest === '') {
        arr.push(idx < raw.length && raw[idx].indent > indent ? parseBlock(raw[idx].indent) : null);
        continue;
      }
      if (rest.startsWith('{')) {
        arr.push(parseFlowMap(rest, line.line));
        continue;
      }
      const m = matchKey(rest);
      if (!m) {
        arr.push(parseScalar(rest, line.line));
        continue;
      }
      const obj = {};
      obj[m.key] = parseValue(m.value, indent, line.line);
      while (idx < raw.length && raw[idx].indent === indent + 2 && !raw[idx].text.startsWith('-')) {
        const l2 = raw[idx];
        const m2 = matchKey(l2.text);
        if (!m2) throw new ParseError(`第 ${l2.line} 行：期望「key: value」，得到「${l2.text}」`);
        idx++;
        obj[m2.key] = parseValue(m2.value, indent + 2, l2.line);
      }
      arr.push(obj);
    }
    return arr;
  }

  const result = parseMap(raw.length ? raw[0].indent : 0);
  if (idx < raw.length) {
    throw new ParseError(`第 ${raw[idx].line} 行：缩进不一致，无法继续解析「${raw[idx].text}」`);
  }
  return result;
}

// ---------------------------------------------------------------- 路径匹配

export function norm(p) {
  return String(p)
    .trim()
    .replace(/^\.\//, '')
    .replace(/\/+/g, '/')
    .replace(/\/$/, '');
}

export const hasGlob = (p) => /[*?]/.test(p);

export function globToRegex(p) {
  let re = '';
  for (let i = 0; i < p.length; i++) {
    const c = p[i];
    if (c === '*') {
      if (p[i + 1] === '*') {
        re += '.*';
        i++;
        if (p[i + 1] === '/') i++;
      } else {
        re += '[^/]*';
      }
    } else if (c === '?') {
      re += '[^/]';
    } else {
      re += c.replace(/[.+^${}()|[\]\\]/g, '\\$&');
    }
  }
  return new RegExp('^' + re + '$');
}

// p 是否被 q 覆盖（p ⊆ q）。无法静态判定时返回 'unknown'。
export function coveredBy(p, q) {
  p = norm(p);
  q = norm(q);
  if (q === '**') return true;
  if (p === q) return true;
  if (!hasGlob(p)) return globToRegex(q).test(p);
  // p 也含通配：只处理 dir/** 这类可判定的情形
  if (q.endsWith('/**')) {
    const prefix = q.slice(0, -3);
    if (!hasGlob(prefix)) {
      return p === prefix || p.startsWith(prefix + '/');
    }
  }
  return 'unknown';
}

// 两者是否可能相交。保守：判定不了就认为相交。
export function mayIntersect(a, b) {
  a = norm(a);
  b = norm(b);
  if (!hasGlob(a)) return globToRegex(b).test(a) || b === a;
  if (!hasGlob(b)) return globToRegex(a).test(b);
  if (coveredBy(a, b) === true || coveredBy(b, a) === true) return true;
  const staticPrefix = (x) => x.split(/[*?]/)[0];
  const pa = staticPrefix(a);
  const pb = staticPrefix(b);
  return pa.startsWith(pb) || pb.startsWith(pa);
}

export function asArray(v) {
  if (v == null) return [];
  return Array.isArray(v) ? v : [v];
}



// ---------------------------------------------------------------- plan.md

// 按行扫描，跳过 ``` / ~~~ 代码块内的内容，避免把示例里的标题当成真标题。
function scanLines(text) {
  const out = [];
  let fence = null;
  for (const line of text.split(/\r?\n/)) {
    const m = line.match(/^\s*(```|~~~)/);
    if (m) {
      if (!fence) fence = m[1];
      else if (m[1] === fence) fence = null;
      out.push({ line, code: true });
      continue;
    }
    out.push({ line, code: fence !== null });
  }
  return out;
}

// 返回 plan.md 的二级小节：Map<标题, 正文>（正文不含标题行）。
export function planSections(text) {
  const sections = new Map();
  let name = null;
  let buf = [];
  const flush = () => {
    if (name !== null) sections.set(name, buf.join('\n').trim());
  };
  for (const { line, code } of scanLines(text)) {
    const m = !code && line.match(/^##\s+(.+?)\s*$/);
    if (m) {
      flush();
      name = m[1];
      buf = [];
    } else if (name !== null) {
      buf.push(line);
    }
  }
  flush();
  return sections;
}

// 解析任务块：每个任务的标题、原文、「文件与符号」表中的路径。
// 返回 { tasks: Map<id, {id, title, text, files}>, status, errors }。
export function parsePlan(text) {
  const tasks = new Map();
  const errors = [];
  let current = null;
  let inFiles = false;

  for (const { line, code } of scanLines(text)) {
    if (!code) {
      const head = line.match(/^###\s+(T\d+)\b/);
      if (head) {
        current = head[1];
        if (tasks.has(current)) errors.push(`plan.md 中任务 ${current} 重复出现`);
        tasks.set(current, { id: current, title: line.replace(/^###\s+/, ''), lines: [line], files: [] });
        inFiles = false;
        continue;
      }
      if (/^#{2,3}\s/.test(line)) {
        current = null;
        inFiles = false;
        continue;
      }
    }
    if (!current) continue;
    tasks.get(current).lines.push(line);
    if (code) continue;

    if (/^#{4}\s*文件与符号\s*$/.test(line.trim())) {
      inFiles = true;
      continue;
    }
    if (!inFiles) continue;

    const t = line.trim();
    if (t.startsWith('|')) {
      const inner = t.split('|').map((c) => c.trim()).slice(1, -1);
      if (inner.length < 2) continue;
      if (!/^(修改|新增|删除|测试|生成)$/.test(inner[0])) continue;
      const path = inner[1].replace(/`/g, '').trim();
      if (path) tasks.get(current).files.push({ action: inner[0], path });
    } else if (t !== '') {
      inFiles = false;
    }
  }

  for (const t of tasks.values()) {
    t.text = t.lines.join('\n').trim();
    delete t.lines;
  }

  const statusBody = planSections(text).get('状态');
  const sm = statusBody && statusBody.match(/^(READY|BLOCKED)\s*$/m);
  return { tasks, status: sm ? sm[1] : null, errors };
}
