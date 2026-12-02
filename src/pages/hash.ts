// Página da tabela hash (Trabalho 3 de Algoritmos e Estruturas de Dados III):
// endereçamento aberto com rehash linear, animado passo a passo, e um
// experimento que compara multiplicadores da função hash e a trie.

import registroDat from '../../trabalho-hash/arquivo_de_registro.teste.dat?raw';
import { hashCode, hashPseudo } from '../code/hash';
import { Frame, Player } from '../core/player';
import { Scene, SceneNode, SceneRenderer } from '../core/scene';
import { insertWord, newTrie, nodeCount } from '../core/trie';
import { AuxItem, algoPage, button, codePanel, esc, legend, renderAux } from '../core/ui';

interface Cell { key: string | null; colis: number }
interface Table { cells: Cell[]; primo: number }

interface HFrame extends Frame {
  table: Table;
  cls?: Record<number, string>;
  ghost?: { label: string; at: number; cls?: string };
  aux?: AuxItem[];
  pseudo: 'insert' | 'search';
}

/** Chaves do arquivo de registros do trabalho (8 dígitos de registro + até 100 caracteres de chave). */
export const REGISTROS = registroDat.split(/\r?\n/).filter((l) => l.trim())
  .map((l) => ({ reg: l.slice(0, 8), key: l.slice(8, 108).replace(/\s+\d*\s*$/, '').trim() }));

const newTable = (m: number, primo: number): Table => ({ cells: Array.from({ length: m }, () => ({ key: null, colis: 0 })), primo });
const cloneTable = (t: Table): Table => ({ primo: t.primo, cells: t.cells.map((c) => ({ ...c })) });

/** A função hash do original: h = (PRIMO·h + código(c)) mod M, caractere a caractere. */
export function hashSteps(s: string, m: number, primo: number): { ch: string; h: number }[] {
  const out: { ch: string; h: number }[] = [];
  let h = 0;
  for (const ch of s) {
    if (ch === '\n') continue;
    h = (primo * h + ch.charCodeAt(0)) % m;
    out.push({ ch, h });
  }
  return out;
}
const hashOf = (s: string, m: number, primo: number) => (hashSteps(s, m, primo).pop()?.h ?? 0);

/** Inserção sem animação (usada pelo experimento e pelos exemplos). */
function insertPlain(t: Table, key: string): { pos: number; probes: number } {
  const m = t.cells.length;
  let i = hashOf(key, m, t.primo);
  for (let p = 0; p < m; p++) {
    const c = t.cells[i];
    if (c.key === null) { c.key = key; return { pos: i, probes: p + 1 }; }
    if (c.key === key) return { pos: i, probes: p + 1 };
    c.colis++;
    i = (i + 1) % m;
  }
  return { pos: -1, probes: m };
}

const short = (k: string) => (k.length > 5 ? k.slice(0, 4) + '…' : k);
const load = (t: Table) => t.cells.filter((c) => c.key !== null).length;

function hashAux(key: string, t: Table, upto?: number): AuxItem {
  const st = hashSteps(key, t.cells.length, t.primo);
  const shown = st.slice(0, 14).map((s) => `${s.ch === ' ' ? '␣' : s.ch}→${s.h}`);
  if (st.length > 14) shown.push(`… → ${st[st.length - 1].h}`);
  return { label: `HASH(“${key}”) com PRIMO = ${t.primo}, M = ${t.cells.length}`, values: shown, hi: upto === undefined ? [] : [Math.min(upto, shown.length - 1)] };
}
const statsAux = (t: Table): AuxItem => {
  const n = load(t);
  return { label: 'Tabela', values: [`${n} chaves`, `M = ${t.cells.length}`, `carga α = ${(n / t.cells.length).toFixed(2)}`, `${t.cells.reduce((s, c) => s + c.colis, 0)} colisões`] };
};

function insertFrames(t0: Table, key: string): HFrame[] {
  const t = cloneTable(t0);
  const m = t.cells.length;
  const F: HFrame[] = [];
  const h = hashOf(key, m, t.primo);
  const path: Record<number, string> = {};
  F.push({ table: cloneTable(t), pseudo: 'insert', line: [0, 1, 8, 9, 10], msg: `Inserindo <b>${esc(key)}</b>. A função hash transforma a chave num número: cada caractere entra como um “dígito” na base ${t.primo}, sempre com resto por M = ${m}. Resultado: <b>${h}</b>.`, ghost: { label: short(key), at: h }, aux: [hashAux(key, t), statsAux(t)] });
  let i = h;
  for (let p = 0; p < m; p++) {
    const c = t.cells[i];
    if (c.key === null) {
      c.key = key;
      F.push({ table: cloneTable(t), pseudo: 'insert', line: 7, msg: `A posição <b>${i}</b> está vazia: <b>${esc(key)}</b> fica aqui${p ? ` depois de ${p} colisão(ões)` : ', sem colisão'}.`, cls: { ...path, [i]: 'new' }, aux: [hashAux(key, t), statsAux(t)] });
      return F;
    }
    if (c.key === key) {
      F.push({ table: cloneTable(t), pseudo: 'insert', line: 3, msg: `A posição ${i} já guarda “${esc(key)}”: a chave já existe. Nada muda.`, cls: { ...path, [i]: 'found' }, aux: [hashAux(key, t), statsAux(t)] });
      return F;
    }
    c.colis++;
    F.push({ table: cloneTable(t), pseudo: 'insert', line: [2, 4, 5], msg: `<b>Colisão</b>: a posição ${i} já tem “${esc(c.key)}”. Contamos a colisão nela (agora ${c.colis}) e tentamos a próxima, ${(i + 1) % m} (rehash linear).`, cls: { ...path, [i]: 'remove' }, ghost: { label: short(key), at: i, cls: 'miss' }, aux: [hashAux(key, t), statsAux(t)] });
    path[i] = 'path';
    i = (i + 1) % m;
  }
  F.push({ table: cloneTable(t), pseudo: 'insert', line: 6, msg: `Demos a volta completa: <b>tabela cheia</b>. O original imprimia “ERRO: Tabela Cheia ou elemento ja existe!”.`, cls: path, aux: [statsAux(t)] });
  return F;
}

function searchFrames(t0: Table, key: string): HFrame[] {
  const t = cloneTable(t0);
  const m = t.cells.length;
  const F: HFrame[] = [];
  const h = hashOf(key, m, t.primo);
  const path: Record<number, string> = {};
  F.push({ table: t, pseudo: 'search', line: [0, 1, 6, 7, 8], msg: `Procurando <b>${esc(key)}</b>: a busca começa onde a inserção teria começado, na posição <b>${h}</b>.`, ghost: { label: short(key), at: h }, aux: [hashAux(key, t), statsAux(t)] });
  let i = h;
  for (let p = 0; p < m; p++) {
    const c = t.cells[i];
    if (c.key === null) {
      F.push({ table: t, pseudo: 'search', line: 5, msg: `A posição ${i} está <b>vazia</b>. Se a chave existisse, a inserção a teria colocado aqui ou antes: <b>${esc(key)}:AUSENTE</b>. (${p + 1} posição(ões) olhada(s).)`, cls: { ...path, [i]: 'remove' }, ghost: { label: short(key), at: i, cls: 'miss' }, aux: [hashAux(key, t), statsAux(t)] });
      return F;
    }
    if (c.key === key) {
      F.push({ table: t, pseudo: 'search', line: 3, msg: `Encontrada na posição <b>${i}</b> depois de olhar ${p + 1} posição(ões).`, cls: { ...path, [i]: 'found' }, aux: [hashAux(key, t), statsAux(t)] });
      return F;
    }
    F.push({ table: t, pseudo: 'search', line: [2, 4], msg: `A posição ${i} tem “${esc(c.key)}”, outra chave. Seguimos para ${(i + 1) % m}.`, cls: { ...path, [i]: 'current' }, ghost: { label: short(key), at: i }, aux: [hashAux(key, t), statsAux(t)] });
    path[i] = 'path';
    i = (i + 1) % m;
  }
  F.push({ table: t, pseudo: 'search', line: 5, msg: `Olhamos as ${m} posições sem achar: <b>${esc(key)}:AUSENTE</b>.`, cls: path, aux: [statsAux(t)] });
  return F;
}

const COLS = 7;
const CW = 62;
const CH = 112;

function tableScene(f: HFrame): Scene {
  const nodes: SceneNode[] = f.table.cells.map((c, i) => ({
    id: `c${i}`, x: (i % COLS) * CW, y: Math.floor(i / COLS) * CH, shape: 'rect',
    label: c.key === null ? '' : short(c.key),
    cls: ['cell', c.key === null ? 'empty' : '', f.cls?.[i] ?? ''].join(' '),
    badge: c.colis ? String(c.colis) : undefined,
    sub: String(i),
  }));
  if (f.ghost) {
    const i = f.ghost.at;
    nodes.push({ id: 'ghost', x: (i % COLS) * CW, y: Math.floor(i / COLS) * CH - 50, label: f.ghost.label, cls: `ghost ${f.ghost.cls ?? ''}` });
  }
  return { nodes, edges: [] };
}

export function mountHash(root: HTMLElement) {
  const p = algoPage(root, 'Tabela hash', `
    <p>Uma <b>tabela hash</b> guarda chaves num vetor de <b>M</b> posições. Uma <b>função hash</b> transforma a chave num número
    entre 0 e M − 1, e a chave vai direto para essa posição: em média, inserir e buscar custam <b>O(1)</b>. Quando duas chaves
    caem na mesma posição há uma <b>colisão</b>; aqui ela é resolvida por <b>endereçamento aberto com rehash linear</b>: tenta-se a
    próxima posição, e a próxima, até achar uma livre.</p>
    <p>Não é uma árvore, mas é a principal alternativa à <a href="#/trie">trie</a> para guardar e procurar palavras. Esta página refaz o
    <a href="#/original-hash">Trabalho 3</a> da disciplina, com a mesma função hash.</p>`);

  const renderer = new SceneRenderer(p.stage);
  renderer.minView = [440, 260];
  legend(p.legend, [
    ['n-current', 'posição olhada'],
    ['n-remove', 'colisão / vazia na busca'],
    ['n-new', 'chave inserida'],
    ['n-found', 'chave encontrada'],
    ['n-path', 'sondagem anterior'],
  ]);
  p.hint.innerHTML = 'O número pequeno em cada posição conta as colisões que aconteceram nela, como o campo <code>colis_parcial</code> do original. Embaixo de cada posição está o índice.';
  codePanel(p.code, hashCode);

  let M = 13;
  let PRIMO = 7;
  let current = newTable(M, PRIMO);
  for (const r of REGISTROS.slice(0, 6)) insertPlain(current, r.key);

  let pseudoKey = '';
  const player = new Player<HFrame>(p.player, (f, _i, animate) => {
    if (f.pseudo !== pseudoKey) {
      pseudoKey = f.pseudo;
      p.pseudo.set(hashPseudo[f.pseudo]);
      p.pseudoTitle.textContent = f.pseudo === 'insert' ? 'Pseudocódigo (inserção)' : 'Pseudocódigo (busca)';
    }
    renderer.render(tableScene(f), animate);
    p.msg.innerHTML = f.msg;
    p.pseudo.highlight(f.line);
    renderAux(p.aux, f.aux ?? [statsAux(f.table)]);
  });
  const play = (fr: HFrame[]) => { current = fr[fr.length - 1].table; player.load(fr, true); };
  const set = (t: Table, msg: string) => { current = t; player.load([{ table: t, msg, pseudo: (pseudoKey || 'insert') as HFrame['pseudo'], aux: [statsAux(t)] }], false); };

  // ---- barra de ferramentas
  const g = document.createElement('div');
  g.className = 'group';
  const input = document.createElement('input');
  input.className = 'word';
  input.placeholder = 'chave';
  input.maxLength = 100; // a chave do original tinha até 100 caracteres
  input.setAttribute('aria-label', 'Chave');
  g.appendChild(input);
  const read = () => {
    const v = input.value.trim();
    if (!v) { input.focus(); input.classList.add('invalid'); setTimeout(() => input.classList.remove('invalid'), 600); return null; }
    return v;
  };
  const ins = button(g, 'Inserir', () => { const k = read(); if (k) play(insertFrames(current, k)); }, 'primary');
  button(g, 'Buscar', () => { const k = read(); if (k) play(searchFrames(current, k)); });
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter') ins.click(); });
  p.toolbar.appendChild(g);

  const g2 = document.createElement('div');
  g2.className = 'group';
  const mk = (label: string, val: number, min: number, max: number) => {
    const l = document.createElement('label');
    l.className = 'group-label';
    l.textContent = label;
    const i = document.createElement('input');
    i.type = 'number'; i.className = 'num'; i.min = String(min); i.max = String(max); i.value = String(val);
    l.appendChild(i);
    g2.appendChild(l);
    return i;
  };
  const mIn = mk('M', M, 3, 52);
  const pIn = mk('PRIMO', PRIMO, 1, 997);
  const rebuildWith = (keys: string[], msg: string) => {
    const m = Math.round(Number(mIn.value)), pr = Math.round(Number(pIn.value));
    if (m >= 3 && m <= 52) M = m;
    if (pr >= 1 && pr <= 997) PRIMO = pr;
    mIn.value = String(M); pIn.value = String(PRIMO);
    const t = newTable(M, PRIMO);
    let full = 0;
    for (const k of keys) if (insertPlain(t, k).pos < 0) full++;
    set(t, msg + (full ? ` ${full} chave(s) não couberam: tabela cheia.` : ''));
  };
  const keysNow = () => current.cells.filter((c) => c.key !== null).map((c) => c.key!);
  button(g2, 'Refazer com M e PRIMO', () => rebuildWith(keysNow(), 'Tabela refeita com as mesmas chaves, na ordem das posições antigas.'));
  button(g2, 'Periódicos do trabalho', () => rebuildWith(REGISTROS.map((r) => r.key), `Inserimos as ${REGISTROS.length} chaves do <code>arquivo_de_registro.teste.dat</code>, na ordem do arquivo.`));
  button(g2, 'Limpar', () => rebuildWith([], 'Tabela vazia.'));
  p.toolbar.appendChild(g2);

  set(current, `Tabela com M = ${M} posições e as 6 primeiras chaves do arquivo de teste do trabalho. Digite uma chave e escolha <b>Inserir</b> ou <b>Buscar</b> (experimente “lalalala”, que estava no arquivo de consultas e não existe).`);

  // ---- teoria e experimento
  p.theory.innerHTML = `
    <h2>Para entender</h2>
    <div class="cards">
      <div class="card"><h3>Fator de carga</h3><p>Com <b>α = n / M</b>, a sondagem linear olha em média cerca de ½(1 + 1/(1 − α)) posições numa
        busca com sucesso e ½(1 + 1/(1 − α)²) numa busca sem sucesso. Com α = 0,5 isso dá 1,5 e 2,5; com α = 0,9, 5,5 e 50,5.</p></div>
      <div class="card"><h3>Agrupamento primário</h3><p>No rehash linear, posições ocupadas vizinhas formam blocos, e qualquer chave que caia no
        bloco aumenta o bloco. Sondagem quadrática ou <b>hash duplo</b> espalham melhor; <b>encadeamento</b> (listas em cada posição) evita o problema.</p></div>
      <div class="card"><h3>A escolha do PRIMO</h3><p>A função trata a chave como um número na base PRIMO, módulo M. Com PRIMO pequeno, chaves
        curtas e parecidas ficam próximas. O README do trabalho diz que 131 era o melhor primo para a tabela; o código entregue usa 7. Compare abaixo.</p></div>
      <div class="card"><h3>Remoção</h3><p>Não dá para simplesmente esvaziar a posição: isso quebraria a busca de chaves que passaram por ela. Usa-se uma
        marca de “removido” (lápide). O campo <code>estado</code> do original foi pensado para isso.</p></div>
    </div>

    <h2>Hash × trie para guardar palavras</h2>
    <div class="table-wrap"><table class="res-table cmp-table">
      <thead><tr><th></th><th>Tabela hash</th><th><a href="#/trie">Trie</a></th></tr></thead>
      <tbody>
        <tr><td>Buscar uma palavra</td><td>O(m) para calcular o hash + O(1) esperado de sondagem</td><td>O(m), uma aresta por letra</td></tr>
        <tr><td>Pior caso</td><td>O(n) quando muitas chaves colidem</td><td>O(m), sempre</td></tr>
        <tr><td>Palavras com um prefixo</td><td>Não ajuda: é preciso olhar a tabela inteira</td><td>Desce até o prefixo e lista a subárvore</td></tr>
        <tr><td>Ordem alfabética</td><td>Perdida: as chaves ficam espalhadas</td><td>Pré-ordem já sai ordenada</td></tr>
        <tr><td>Memória</td><td>M posições, mesmo vazias; cada chave guardada inteira</td><td>Um nó por prefixo distinto; prefixos comuns são compartilhados</td></tr>
        <tr><td>Tamanho</td><td>Fixo no original (TAM_TAB = 22000); cheia, não cabe mais nada</td><td>Cresce conforme as palavras</td></tr>
      </tbody>
    </table></div>
    <p class="muted">Por isso o trabalho do <a href="#/indice">índice de textos</a> usou trie: a busca era por <b>prefixo</b>.</p>

    <h2>Experimento: colisões com chaves de verdade</h2>
    <p>Cole chaves (uma por linha), escolha M e alguns valores de PRIMO, e veja quantas colisões cada um produz. As chaves iniciais são os
      periódicos do arquivo de teste do trabalho.</p>
    <div class="exp-grid">
      <label class="fld">Chaves<textarea class="exp-keys" rows="8"></textarea></label>
      <div class="settings">
        <label>M (tamanho da tabela) <input type="number" class="num exp-m" min="1" max="200000" value="31" /></label>
        <label>Valores de PRIMO <input class="exp-p" value="7, 31, 131" /></label>
        <button class="primary exp-run" type="button">Comparar</button>
        <p class="muted small">No original, M = 22000.</p>
      </div>
    </div>
    <div class="exp-out"></div>`;

  const expKeys = root.querySelector<HTMLTextAreaElement>('.exp-keys')!;
  expKeys.value = REGISTROS.map((r) => r.key).join('\n');
  const expOut = root.querySelector<HTMLDivElement>('.exp-out')!;
  const runExp = () => {
    const keys = [...new Set(expKeys.value.split(/\r?\n/).map((s) => s.trim()).filter(Boolean))].slice(0, 20000);
    const m = Math.round(Number(root.querySelector<HTMLInputElement>('.exp-m')!.value));
    const primes = (root.querySelector<HTMLInputElement>('.exp-p')!.value.match(/\d+/g) ?? []).map(Number).filter((x) => x > 0).slice(0, 8);
    if (!keys.length || !(m >= 1 && m <= 200000) || !primes.length) { expOut.innerHTML = '<p class="muted">Informe chaves, M e ao menos um PRIMO.</p>'; return; }
    const rows = primes.map((pr) => {
      const t = newTable(m, pr);
      let probes = 0, worst = 0, full = 0;
      for (const k of keys) {
        const r = insertPlain(t, k);
        if (r.pos < 0) full++;
        probes += r.probes;
        worst = Math.max(worst, r.probes);
      }
      const distinct = new Set(keys.map((k) => hashOf(k, m, pr))).size;
      return `<tr><td>${pr}</td><td>${t.cells.reduce((s, c) => s + c.colis, 0)}</td><td>${distinct}</td><td>${(probes / keys.length).toFixed(2)}</td><td>${worst}</td><td>${full || '—'}</td></tr>`;
    }).join('');
    const tr = newTrie();
    let letters = 0;
    for (const k of keys) { insertWord(tr, k); letters += [...k].length; }
    expOut.innerHTML = `
      <p>${keys.length} chaves distintas, M = ${m}, carga α = ${(keys.length / m).toFixed(2)}.</p>
      <div class="table-wrap"><table class="res-table"><thead><tr><th>PRIMO</th><th>Colisões</th><th>Posições iniciais distintas</th>
        <th>Sondagens por inserção (média)</th><th>Pior inserção</th><th>Não couberam</th></tr></thead><tbody>${rows}</tbody></table></div>
      <p class="muted">Para comparar: uma trie com as mesmas chaves teria <b>${nodeCount(tr)}</b> nós para ${letters} caracteres no total
        (prefixos comuns são guardados uma só vez).</p>`;
  };
  root.querySelector('.exp-run')!.addEventListener('click', runExp);
  runExp();

  return () => player.destroy();
}
