// Trie (árvore de prefixos) usada pelas páginas "Trie" e "Índice de textos".
//
// Cada nó representa um prefixo; a aresta que chega nele é uma letra. Um nó
// marcado com `fim` encerra uma palavra. No trabalho original em C cada nó
// era uma linha de um vetor com 26 posições (`alfa[26]`, uma por letra) e até
// 10 nomes de arquivo; aqui os filhos ficam num objeto indexado pela letra,
// o que também aceita letras acentuadas quando o usuário quiser.
//
// A trie é um objeto simples (sem classes) para poder ser copiada a cada
// passo da animação com `cloneTrie`.

import type { Scene, SceneEdge, SceneNode } from './scene';

export interface TNode {
  id: number;
  /** Letra da aresta que chega neste nó ('' na raiz). */
  ch: string;
  parent: number | null;
  /** Filhos indexados pela letra. */
  kids: Record<string, number>;
  /** Este nó encerra uma palavra? */
  end: boolean;
  /** Documentos (fontes) onde a palavra aparece, como os arq0..arq9 do C. */
  docs: string[];
}

export interface Trie {
  nodes: Record<number, TNode>;
  root: number;
  next: number;
}

export function newTrie(): Trie {
  return { nodes: { 0: { id: 0, ch: '', parent: null, kids: {}, end: false, docs: [] } }, root: 0, next: 1 };
}

/** Cópia profunda (cada passo da animação guarda o estado da trie). */
export function cloneTrie(t: Trie): Trie {
  const nodes: Record<number, TNode> = {};
  for (const n of Object.values(t.nodes)) nodes[n.id] = { ...n, kids: { ...n.kids }, docs: [...n.docs] };
  return { nodes, root: t.root, next: t.next };
}

/** Cria o filho `ch` de `p` e devolve o id do novo nó. */
export function addChild(t: Trie, p: number, ch: string): number {
  const id = t.next++;
  t.nodes[id] = { id, ch, parent: p, kids: {}, end: false, docs: [] };
  t.nodes[p].kids[ch] = id;
  return id;
}

/** Letras ordenadas de um nó (a ordem alfabética do desenho e dos percursos). */
export const sortedKids = (n: TNode): [string, number][] =>
  Object.entries(n.kids).sort(([a], [b]) => a.localeCompare(b, 'pt-BR'));

export type InsertStatus = 'nova' | 'novo-doc' | 'ja-existe' | 'limite';

/**
 * Insere `word` (já normalizada). Se `doc` for dado, registra o documento no
 * nó final, respeitando `maxDocs` (o original guardava no máximo 10).
 */
export function insertWord(t: Trie, word: string, doc?: string, maxDocs = Infinity): InsertStatus {
  let n = t.root;
  for (const c of word) n = t.nodes[n].kids[c] ?? addChild(t, n, c);
  const node = t.nodes[n];
  const wasEnd = node.end;
  node.end = true;
  if (doc === undefined) return wasEnd ? 'ja-existe' : 'nova';
  if (node.docs.includes(doc)) return 'ja-existe';
  if (node.docs.length >= maxDocs) return 'limite';
  node.docs.push(doc);
  return wasEnd ? 'novo-doc' : 'nova';
}

/** Nó que representa o prefixo `s`, ou null se ele não existe. */
export function findNode(t: Trie, s: string): number | null {
  let n = t.root;
  for (const c of s) {
    const k = t.nodes[n].kids[c];
    if (k === undefined) return null;
    n = k;
  }
  return n;
}

/** Ids dos nós do caminho da raiz até onde o prefixo `s` consegue chegar. */
export function pathIds(t: Trie, s: string): number[] {
  const out = [t.root];
  let n = t.root;
  for (const c of s) {
    const k = t.nodes[n].kids[c];
    if (k === undefined) break;
    out.push(k);
    n = k;
  }
  return out;
}

/** Texto do prefixo representado pelo nó `id`. */
export function wordOf(t: Trie, id: number): string {
  let s = '';
  for (let n: TNode | undefined = t.nodes[id]; n && n.parent !== null; n = t.nodes[n.parent]) s = n.ch + s;
  return s;
}

export interface WordEntry { word: string; id: number; docs: string[] }

/** Todas as palavras na subárvore de `id`, em ordem alfabética (pré-ordem). */
export function wordsUnder(t: Trie, id: number, limit = Infinity): WordEntry[] {
  const out: WordEntry[] = [];
  const walk = (n: number, s: string) => {
    if (out.length >= limit) return;
    const node = t.nodes[n];
    if (node.end) out.push({ word: s, id: n, docs: node.docs });
    for (const [c, k] of sortedKids(node)) walk(k, s + c);
  };
  walk(id, wordOf(t, id));
  return out;
}

/** Remove `word`; apaga os nós que deixaram de servir a alguma palavra. */
export function removeWord(t: Trie, word: string): boolean {
  const n = findNode(t, word);
  if (n === null || !t.nodes[n].end) return false;
  t.nodes[n].end = false;
  t.nodes[n].docs = [];
  let cur = n;
  while (cur !== t.root && !t.nodes[cur].end && !Object.keys(t.nodes[cur].kids).length) {
    const node = t.nodes[cur];
    delete t.nodes[node.parent!].kids[node.ch];
    delete t.nodes[cur];
    cur = node.parent!;
  }
  return true;
}

export const nodeCount = (t: Trie) => Object.keys(t.nodes).length;
export const wordCount = (t: Trie) => Object.values(t.nodes).filter((n) => n.end).length;

export function trieHeight(t: Trie): number {
  const h = (id: number): number => {
    const ks = Object.values(t.nodes[id].kids);
    return ks.length ? 1 + Math.max(...ks.map(h)) : 0;
  };
  return h(t.root);
}

// ---------------------------------------------------------------------------
// Texto → palavras

export interface TokenOpts {
  /** Tirar acentos (á → a, ç → c). O original só aceitava a–z. */
  stripAccents: boolean;
  /** Tamanho mínimo da palavra. O original ignorava palavras com menos de 5 letras. */
  minLen: number;
}

export function normalizeWord(w: string, stripAccents: boolean): string {
  let s = w.toLocaleLowerCase('pt-BR');
  if (stripAccents) s = s.normalize('NFD').replace(/\p{M}+/gu, '');
  return s;
}

/** Quebra um texto em palavras (sequências de letras), já normalizadas. */
export function tokenize(text: string, o: TokenOpts): string[] {
  const out: string[] = [];
  for (const m of text.matchAll(/\p{L}+/gu)) {
    const w = normalizeWord(m[0], o.stripAccents);
    // sem acentos, só sobram palavras de a–z (como no C); letras de outros
    // alfabetos são descartadas
    if (o.stripAccents && !/^[a-z]+$/.test(w)) continue;
    if ([...w].length >= o.minLen) out.push(w);
  }
  return out;
}

// ---------------------------------------------------------------------------
// Desenho

export interface TrieSceneOpts {
  cls?: Record<number, string>;
  sub?: Record<number, string>;
  edgeCls?: Record<number, string>; // por id do filho
  /** Nó a manter visível (com o caminho até ele e sua subárvore) quando a trie é grande. */
  focus?: number;
  /** Máximo de nós desenhados. */
  limit?: number;
  /** Letra "fantasma" ao lado de um nó (ex.: a letra que falta criar). */
  ghost?: { label: string; at: number; cls?: string };
}

export const TDX = 46;
export const TDY = 66;

/** Quais nós desenhar: tudo, se couber; senão o caminho até o foco e a subárvore do foco (em largura). */
function visibleSet(t: Trie, focus: number, limit: number): Set<number> {
  const all = Object.keys(t.nodes).length;
  if (all <= limit) return new Set(Object.keys(t.nodes).map(Number));
  const vis = new Set<number>();
  for (let n: number | null = focus; n !== null; n = t.nodes[n].parent) vis.add(n);
  const q = [focus];
  while (q.length && vis.size < limit) {
    const n = q.shift()!;
    for (const [, k] of sortedKids(t.nodes[n])) {
      if (vis.size >= limit) break;
      vis.add(k);
      q.push(k);
    }
  }
  return vis;
}

export function trieScene(t: Trie, o: TrieSceneOpts = {}): Scene {
  const focus = o.focus !== undefined && t.nodes[o.focus] ? o.focus : t.root;
  const vis = visibleSet(t, focus, o.limit ?? 180);
  const nodes: SceneNode[] = [];
  const edges: SceneEdge[] = [];
  let slot = 0;
  const pos = new Map<number, { x: number; y: number }>();
  const walk = (id: number, d: number): number => {
    const n = t.nodes[id];
    const kids = sortedKids(n).filter(([, k]) => vis.has(k));
    let x: number;
    if (!kids.length) x = slot++;
    else {
      const xs = kids.map(([, k]) => walk(k, d + 1));
      x = (xs[0] + xs[xs.length - 1]) / 2;
    }
    pos.set(id, { x: x * TDX, y: d * TDY });
    const hidden = Object.keys(n.kids).length - kids.length;
    const cls = [n.end ? 'end' : '', id === t.root ? 'root' : '', o.cls?.[id] ?? ''].join(' ').trim();
    nodes.push({
      id: `n${id}`, x: x * TDX, y: d * TDY,
      label: id === t.root ? '•' : n.ch,
      cls,
      badge: n.end && n.docs.length ? String(n.docs.length) : undefined,
      sub: o.sub?.[id] ?? (hidden > 0 ? `+${hidden}` : undefined),
    });
    for (const [, k] of kids) edges.push({ id: `e${k}`, a: `n${id}`, b: `n${k}`, cls: o.edgeCls?.[k] });
    return x;
  };
  walk(t.root, 0);
  if (o.ghost && pos.has(o.ghost.at)) {
    const p = pos.get(o.ghost.at)!;
    nodes.push({ id: 'ghost', x: p.x + TDX * 0.8, y: p.y + TDY * 0.55, label: o.ghost.label, cls: `ghost ${o.ghost.cls ?? ''}` });
  }
  return { nodes, edges };
}

// ---------------------------------------------------------------------------
// Representação em vetor, como no trabalho original (struct no { int alfa[26]; char arq0..arq9[50]; })

export const ORIGINAL_NODE_BYTES = 26 * 4 + 10 * 50; // 604 bytes por nó

export interface ArrayRow { index: number; alfa: Record<string, number>; docs: string[]; end: boolean; prefix: string }

/**
 * Numera os nós como o C fazia (a raiz é a linha 0 e cada nó novo recebe o
 * próximo índice livre) e devolve as linhas do vetor. Aqui a numeração segue
 * a ordem de criação dos nós, que é a mesma ordem do programa original.
 */
export function asArray(t: Trie): ArrayRow[] {
  const ids = Object.keys(t.nodes).map(Number).sort((a, b) => a - b);
  const idx = new Map(ids.map((id, i) => [id, i]));
  return ids.map((id) => {
    const n = t.nodes[id];
    const alfa: Record<string, number> = {};
    for (const [c, k] of Object.entries(n.kids)) alfa[c] = idx.get(k)!;
    return { index: idx.get(id)!, alfa, docs: n.docs, end: n.end, prefix: wordOf(t, id) };
  });
}

/**
 * Lê uma base binária gravada pelo programa original (`salva_trie`): uma
 * sequência de structs de 604 bytes, com inteiros de 32 bits little-endian.
 */
export function parseOriginalBase(buf: ArrayBuffer): Trie {
  const dv = new DataView(buf);
  const count = Math.floor(buf.byteLength / ORIGINAL_NODE_BYTES);
  const dec = new TextDecoder('latin1');
  const rows: { alfa: number[]; docs: string[] }[] = [];
  for (let i = 0; i < count; i++) {
    const off = i * ORIGINAL_NODE_BYTES;
    const alfa: number[] = [];
    for (let j = 0; j < 26; j++) alfa.push(dv.getInt32(off + j * 4, true));
    const docs: string[] = [];
    for (let j = 0; j < 10; j++) {
      const bytes = new Uint8Array(buf, off + 104 + j * 50, 50);
      const end = bytes.indexOf(0);
      const s = dec.decode(bytes.subarray(0, end < 0 ? 50 : end));
      if (s) docs.push(s);
    }
    rows.push({ alfa, docs });
  }
  const t: Trie = { nodes: {}, root: 0, next: count };
  rows.forEach((r, i) => (t.nodes[i] = { id: i, ch: '', parent: null, kids: {}, end: r.docs.length > 0, docs: r.docs }));
  rows.forEach((r, i) => r.alfa.forEach((k, j) => {
    if (k > 0 && k < count && t.nodes[k].parent === null) {
      t.nodes[i].kids[String.fromCharCode(97 + j)] = k;
      t.nodes[k].parent = i;
      t.nodes[k].ch = String.fromCharCode(97 + j);
    }
  }));
  // linhas que nenhum nó aponta (sobras do vetor) não fazem parte da árvore
  const reach = new Set<number>([0]);
  const q = [0];
  while (q.length) for (const k of Object.values(t.nodes[q.shift()!].kids)) if (!reach.has(k)) { reach.add(k); q.push(k); }
  for (const id of Object.keys(t.nodes).map(Number)) if (!reach.has(id)) delete t.nodes[id];
  t.nodes[0].end = false; // a raiz não representa palavra (no original, sobras de palavras inválidas iam parar nela)
  return t;
}
