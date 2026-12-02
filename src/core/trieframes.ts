// Geração dos passos animados das operações da trie. Cada passo guarda uma
// cópia da trie e as cores dos nós, para o reprodutor poder voltar e avançar.

import type { Frame } from './player';
import { Trie, TrieSceneOpts, addChild, cloneTrie, findNode, nodeCount, sortedKids, wordCount, wordOf } from './trie';
import type { AuxItem } from './ui';

export interface TrieFrame extends Frame {
  trie: Trie;
  opts: TrieSceneOpts;
  aux?: AuxItem[];
  pseudo?: string;
}

const letters = (w: string) => [...w];

/** Fichas da palavra, com a letra atual destacada e as já lidas esmaecidas. */
const wordAux = (w: string, i: number, label = 'Palavra'): AuxItem => ({
  label,
  values: letters(w),
  hi: i >= 0 && i < letters(w).length ? [i] : [],
  dim: letters(w).map((_, k) => k).filter((k) => k < i),
  empty: '(vazia)',
});

const stats = (t: Trie): AuxItem => ({ label: 'Trie', values: [`${wordCount(t)} palavras`, `${nodeCount(t)} nós`] });

/** Cores: caminho percorrido + nó atual. */
function pathCls(path: number[], cur?: number, curCls = 'current'): Record<number, string> {
  const c: Record<number, string> = {};
  path.forEach((id) => (c[id] = 'path'));
  if (cur !== undefined) c[cur] = curCls;
  return c;
}
const edgePath = (path: number[]): Record<number, string> => Object.fromEntries(path.slice(1).map((id) => [id, 'tree']));

export function insertFrames(t0: Trie, w: string, limit?: number): TrieFrame[] {
  const t = cloneTrie(t0);
  const F: TrieFrame[] = [];
  const L = letters(w);
  const path: number[] = [];
  let n = t.root;
  const push = (line: number | number[], msg: string, i: number, cls: Record<number, string>, ghost?: TrieSceneOpts['ghost']) =>
    F.push({ trie: cloneTrie(t), pseudo: 'insert', line, msg, opts: { cls, edgeCls: edgePath([...path, n]), focus: n, limit, ghost }, aux: [wordAux(w, i), stats(t)] });

  push([0, 1], `Inserindo <b>${w}</b>: começamos pela raiz (o prefixo vazio).`, 0, pathCls(path, n));
  for (let i = 0; i < L.length; i++) {
    const c = L[i];
    const k = t.nodes[n].kids[c];
    if (k !== undefined) {
      path.push(n);
      n = k;
      push([2, 5], `Já existe a aresta <b>${c}</b>: o prefixo “${wordOf(t, n)}” já está na trie. Só descemos.`, i + 1, pathCls(path, n));
    } else {
      push([2, 3], `Não há filho <b>${c}</b> em “${wordOf(t, n) || 'raiz'}”: o prefixo “${wordOf(t, n)}${c}” é novo.`, i, pathCls(path, n), { label: c, at: n, cls: 'miss' });
      path.push(n);
      n = addChild(t, n, c);
      push([4, 5], `Criamos o nó <b>${c}</b> e descemos para ele.`, i + 1, { ...pathCls(path, n, 'new') });
    }
  }
  const node = t.nodes[n];
  if (node.end) {
    push(6, `“${w}” <b>já estava</b> na trie: o nó final já era marcado como fim de palavra. Nada muda.`, L.length, pathCls(path, n, 'found'));
  } else {
    node.end = true;
    push(6, `Marcamos o nó como <b>fim de palavra</b>: “${w}” agora está na trie.${
      Object.keys(node.kids).length ? ' Repare que ele tem filhos: “' + w + '” é prefixo de outras palavras.' : ''}`, L.length, pathCls(path, n, 'new'));
  }
  return F;
}

export function searchFrames(t0: Trie, w: string, limit?: number): TrieFrame[] {
  const t = cloneTrie(t0);
  const F: TrieFrame[] = [];
  const L = letters(w);
  const path: number[] = [];
  let n = t.root;
  const target = findNode(t, w) ?? undefined;
  const push = (line: number | number[], msg: string, i: number, cls: Record<number, string>, ghost?: TrieSceneOpts['ghost']) =>
    F.push({ trie: t, pseudo: 'search', line, msg, opts: { cls, edgeCls: edgePath([...path, n]), focus: target ?? n, limit, ghost }, aux: [wordAux(w, i), stats(t)] });

  push([0, 1], `Procurando <b>${w}</b> a partir da raiz.`, 0, pathCls(path, n));
  for (let i = 0; i < L.length; i++) {
    const k = t.nodes[n].kids[L[i]];
    if (k === undefined) {
      push(3, `Não existe filho <b>${L[i]}</b>: nenhuma palavra começa com “${wordOf(t, n)}${L[i]}”. <b>“${w}” não está na trie</b>.`, i, pathCls(path, n, 'remove'), { label: L[i], at: n, cls: 'miss' });
      return F;
    }
    path.push(n);
    n = k;
    push([2, 4], `Seguimos a aresta <b>${L[i]}</b>.`, i + 1, pathCls(path, n));
  }
  if (t.nodes[n].end) {
    const d = t.nodes[n].docs;
    push(5, `Chegamos ao fim da palavra num nó marcado: <b>“${w}” está na trie</b>${d.length ? ` (aparece em: ${d.join(', ')})` : ''}. Foram ${L.length} passos, um por letra, não importa quantas palavras existam.`, L.length, pathCls(path, n, 'found'));
  } else {
    push(5, `O caminho existe, mas o nó não é fim de palavra: “${w}” é só <b>prefixo</b> de outras palavras, então <b>não está</b> na trie.`, L.length, pathCls(path, n, 'remove'));
  }
  return F;
}

export function prefixFrames(t0: Trie, p: string, limit?: number, maxListed = 40): TrieFrame[] {
  const t = cloneTrie(t0);
  const F: TrieFrame[] = [];
  const L = letters(p);
  const path: number[] = [];
  let n = t.root;
  const target = findNode(t, p) ?? undefined;
  const found: string[] = [];
  const res = (): AuxItem => ({ label: 'Resultado', values: found.length > maxListed ? [...found.slice(0, maxListed), `… +${found.length - maxListed}`] : found, empty: 'nenhuma ainda' });
  const push = (line: number | number[], msg: string, i: number, cls: Record<number, string>, extraEdges: Record<number, string> = {}, ghost?: TrieSceneOpts['ghost']) =>
    F.push({ trie: t, pseudo: 'prefix', line, msg, opts: { cls, edgeCls: { ...edgePath([...path, n]), ...extraEdges }, focus: target ?? n, limit, ghost }, aux: [wordAux(p, i, 'Prefixo'), res()] });

  push([0, 1], `Procurando as palavras que começam com <b>${p || '(prefixo vazio)'}</b>. Primeiro descemos até o nó do prefixo.`, 0, pathCls(path, n));
  for (let i = 0; i < L.length; i++) {
    const k = t.nodes[n].kids[L[i]];
    if (k === undefined) {
      push(3, `Não existe filho <b>${L[i]}</b>: <b>nenhuma palavra</b> começa com “${p}”.`, i, pathCls(path, n, 'remove'), {}, { label: L[i], at: n, cls: 'miss' });
      return F;
    }
    path.push(n);
    n = k;
    push([2, 4], `Seguimos a aresta <b>${L[i]}</b>.`, i + 1, pathCls(path, n));
  }
  const base = pathCls(path);
  const sub: Record<number, string> = {};
  const subEdges: Record<number, string> = {};
  // Coleta em pré-ordem, um passo por nó visitado (até um limite de passos)
  let steps = 0;
  const MAX_STEPS = 60;
  const walk = (id: number) => {
    const node = t.nodes[id];
    if (node.end) found.push(wordOf(t, id));
    if (steps < MAX_STEPS) {
      steps++;
      push(node.end ? [6, 7] : [6, 8], node.end
        ? `“${wordOf(t, id)}” é fim de palavra: entra no resultado.`
        : `“${wordOf(t, id) || 'raiz'}” não é fim de palavra; visitamos os filhos em ordem alfabética.`, L.length,
      { ...base, ...sub, [id]: node.end ? 'found' : 'current' }, subEdges);
    }
    sub[id] = node.end ? 'found' : 'done';
    for (const [, k] of sortedKids(node)) { subEdges[k] = 'tree'; walk(k); }
  };
  walk(n);
  push(5, `Fim: <b>${found.length}</b> palavra(s) começam com “${p}”. O custo foi O(|prefixo|) para descer mais o tamanho da subárvore visitada.`,
    L.length, { ...base, ...sub, [n]: 'current' }, subEdges);
  return F;
}

export function removeFrames(t0: Trie, w: string, limit?: number): TrieFrame[] {
  const t = cloneTrie(t0);
  const F: TrieFrame[] = [];
  const L = letters(w);
  const path: number[] = [];
  let n = t.root;
  const push = (line: number | number[], msg: string, i: number, cls: Record<number, string>) =>
    F.push({ trie: cloneTrie(t), pseudo: 'remove', line, msg, opts: { cls, edgeCls: edgePath([...path, n]), focus: t.nodes[n] ? n : t.root, limit }, aux: [wordAux(w, i), stats(t)] });

  push([0, 1], `Removendo <b>${w}</b>: primeiro encontramos o nó da palavra.`, 0, pathCls(path, n));
  for (let i = 0; i < L.length; i++) {
    const k = t.nodes[n].kids[L[i]];
    if (k === undefined) {
      push(2, `Não existe filho <b>${L[i]}</b>: “${w}” não está na trie. Nada a remover.`, i, pathCls(path, n, 'remove'));
      return F;
    }
    path.push(n);
    n = k;
    push(1, `Seguimos a aresta <b>${L[i]}</b>.`, i + 1, pathCls(path, n));
  }
  if (!t.nodes[n].end) {
    push(2, `O nó existe mas não é fim de palavra: “${w}” é só prefixo. Nada a remover.`, L.length, pathCls(path, n, 'remove'));
    return F;
  }
  t.nodes[n].end = false;
  t.nodes[n].docs = [];
  push(3, `Desmarcamos o fim de palavra. A palavra já não está na trie, mas talvez sobrem nós que não servem a mais nenhuma palavra.`, L.length, pathCls(path, n, 'remove'));
  while (n !== t.root && !t.nodes[n].end && !Object.keys(t.nodes[n].kids).length) {
    const node = t.nodes[n];
    push([4, 5], `O nó <b>${node.ch}</b> (“${wordOf(t, n)}”) não tem filhos e não é fim de palavra: apagamos.`, L.length, pathCls(path, n, 'remove'));
    delete t.nodes[node.parent!].kids[node.ch];
    delete t.nodes[n];
    n = path.pop()!;
    push(6, `Subimos para o pai, “${wordOf(t, n) || 'raiz'}”.`, L.length, pathCls(path, n));
  }
  const why = n === t.root ? 'chegamos à raiz' : t.nodes[n].end ? `“${wordOf(t, n)}” é fim de outra palavra` : `“${wordOf(t, n)}” ainda tem filhos (é prefixo de outras palavras)`;
  push(4, `Paramos: ${why}. Remoção concluída.`, L.length, pathCls(path, n, 'found'));
  return F;
}
