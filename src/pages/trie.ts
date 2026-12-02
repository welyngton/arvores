// Página da trie (árvore de prefixos): inserção, busca, busca por prefixo e
// remoção animadas, com pseudocódigo e implementações.

import { triePseudo, trieCode } from '../code/trie';
import { Player } from '../core/player';
import { SceneRenderer } from '../core/scene';
import { Trie, insertWord, newTrie, normalizeWord } from '../core/trie';
import { TrieFrame, insertFrames, prefixFrames, removeFrames, searchFrames } from '../core/trieframes';
import { algoPage, button, codePanel, legend, renderAux } from '../core/ui';
import { trieScene } from '../core/trie';

const EXAMPLES: Record<string, string[]> = {
  'Árvores': ['arvore', 'arvores', 'arco', 'asa', 'busca', 'buscar', 'bolo'],
  'Prefixos em cadeia': ['a', 'ab', 'abc', 'abcd', 'abd'],
  'Sem prefixo comum': ['gato', 'rato', 'pato', 'mato'],
};

const PSEUDO_TITLES: Record<string, string> = {
  insert: 'Pseudocódigo (inserção)',
  search: 'Pseudocódigo (busca)',
  prefix: 'Pseudocódigo (palavras com prefixo)',
  remove: 'Pseudocódigo (remoção)',
};

/** Só letras, minúsculas e sem acento (o mesmo alfabeto a–z do código em C). */
const clean = (s: string) => normalizeWord(s, true).replace(/[^a-z]/g, '');

function build(words: string[]): Trie {
  const t = newTrie();
  for (const w of words) if (w) insertWord(t, w);
  return t;
}

export function mountTrie(root: HTMLElement) {
  const p = algoPage(root, 'Trie (árvore de prefixos)', `
    <p>Uma <b>trie</b> guarda um conjunto de palavras numa árvore em que <b>cada aresta é uma letra</b>. O caminho da raiz até um nó
    soletra um <b>prefixo</b>; os nós marcados (contorno grosso) encerram uma palavra. Palavras com o mesmo começo compartilham o mesmo
    caminho, por isso a trie responde rápido a “esta palavra existe?” e “quais palavras começam com…?”.</p>
    <p>Foi a estrutura usada no <a href="#/indice">trabalho original</a> para indexar as palavras de arquivos de texto.</p>`);

  const renderer = new SceneRenderer(p.stage);
  renderer.minView = [420, 260];
  legend(p.legend, [
    ['n-current', 'nó atual'],
    ['n-path', 'caminho (prefixo lido)'],
    ['n-new', 'nó criado / marcado'],
    ['n-found', 'fim de palavra encontrado'],
    ['n-remove', 'não encontrado / a apagar'],
    ['n-end', 'fim de palavra'],
  ]);
  p.hint.innerHTML = 'Dica: insira “arvoredo” e depois busque “arvo”. O caminho existe, mas “arvo” não é palavra: é só prefixo.';
  codePanel(p.code, trieCode);

  let current = build(EXAMPLES['Árvores']);
  let pseudoKey = '';
  const setPseudo = (k?: string) => {
    if (!k || k === pseudoKey) return;
    pseudoKey = k;
    p.pseudo.set(triePseudo[k as keyof typeof triePseudo]);
    p.pseudoTitle.textContent = PSEUDO_TITLES[k];
  };
  setPseudo('insert');

  const player = new Player<TrieFrame>(p.player, (f, _i, animate) => {
    setPseudo(f.pseudo);
    renderer.render(trieScene(f.trie, f.opts), animate);
    p.msg.innerHTML = f.msg;
    p.pseudo.highlight(f.line);
    renderAux(p.aux, f.aux ?? []);
  });

  const play = (frames: TrieFrame[]) => {
    if (!frames.length) return;
    current = frames[frames.length - 1].trie;
    player.load(frames, true);
  };
  const set = (t: Trie, msg: string) => {
    current = t;
    player.load([{ trie: t, opts: {}, msg }], false);
  };

  // Barra de ferramentas: palavra + operações
  const g = document.createElement('div');
  g.className = 'group';
  const input = document.createElement('input');
  input.placeholder = 'palavra';
  input.className = 'word';
  input.setAttribute('aria-label', 'Palavra');
  input.maxLength = 24;
  g.appendChild(input);
  const read = (allowEmpty = false) => {
    const w = clean(input.value);
    if (!w && !allowEmpty) {
      input.focus();
      input.classList.add('invalid');
      setTimeout(() => input.classList.remove('invalid'), 600);
      return null;
    }
    input.value = w;
    return w;
  };
  const ins = button(g, 'Inserir', () => { const w = read(); if (w !== null) play(insertFrames(current, w)); }, 'primary');
  button(g, 'Buscar', () => { const w = read(); if (w !== null) play(searchFrames(current, w)); });
  button(g, 'Com prefixo', () => { const w = read(true); if (w !== null) play(prefixFrames(current, w)); });
  button(g, 'Remover', () => { const w = read(); if (w !== null) play(removeFrames(current, w)); });
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter') ins.click(); });
  p.toolbar.appendChild(g);

  const g2 = document.createElement('div');
  g2.className = 'group';
  const seq = document.createElement('input');
  seq.placeholder = 'várias: casa caso cama';
  seq.className = 'seq';
  seq.setAttribute('aria-label', 'Lista de palavras');
  g2.appendChild(seq);
  button(g2, 'Montar', () => {
    const ws = seq.value.split(/[\s,;]+/).map(clean).filter(Boolean).slice(0, 40);
    if (ws.length) set(build(ws), `Trie montada com: ${ws.join(', ')}.`);
  });
  const sel = document.createElement('select');
  sel.setAttribute('aria-label', 'Exemplos');
  sel.innerHTML = '<option value="">Exemplos…</option>' + Object.keys(EXAMPLES).map((k) => `<option>${k}</option>`).join('');
  sel.addEventListener('change', () => {
    const ws = EXAMPLES[sel.value];
    if (ws) set(build(ws), `Exemplo “${sel.value}”: ${ws.join(', ')}.`);
    sel.value = '';
  });
  g2.appendChild(sel);
  button(g2, 'Limpar', () => set(newTrie(), 'Trie vazia: só a raiz, que representa o prefixo vazio. Insira uma palavra.'));
  p.toolbar.appendChild(g2);

  set(current, 'Digite uma palavra e escolha uma operação. Os nós de contorno grosso marcam o fim de uma palavra.');

  p.theory.innerHTML = `
    <h2>Para entender</h2>
    <div class="cards">
      <div class="card"><h3>Custo pelo tamanho da palavra</h3><p>Inserir, buscar e remover custam <b>O(m)</b>, onde <i>m</i> é o tamanho
        da palavra, independentemente de quantas palavras a trie guarda. Numa ABB de palavras seriam O(log n) comparações de textos inteiros.</p></div>
      <div class="card"><h3>Prefixos de graça</h3><p>Todas as palavras que começam com <i>p</i> ficam na subárvore do nó de <i>p</i>.
        Uma pré-ordem que visita as letras de A a Z lista essas palavras <b>em ordem alfabética</b>. É o “autocompletar”.</p></div>
      <div class="card"><h3>Memória</h3><p>Com um vetor de 26 ponteiros por nó (como no C original) o acesso ao filho é O(1), mas a maioria
        das posições fica vazia. Tabelas de dispersão, listas ordenadas ou a <b>trie ternária</b> economizam espaço.</p></div>
      <div class="card"><h3>Fim de palavra</h3><p>Uma palavra pode ser prefixo de outra (“arvore” e “arvores”), por isso não basta chegar a uma
        folha: cada nó precisa de uma marca de <b>fim</b>. No trabalho original essa marca era ter algum nome de arquivo guardado no nó.</p></div>
      <div class="card"><h3>Trie compacta</h3><p>Cadeias de nós com um único filho podem virar uma só aresta com várias letras
        (<b>árvore radix</b> ou <b>Patricia</b>). A <b>árvore de sufixos</b> é uma trie compacta de todos os sufixos de um texto.</p></div>
      <div class="card"><h3>Onde aparece</h3><p>Autocompletar, corretores ortográficos, roteamento IP (maior prefixo comum), dicionários de
        compressão (LZW) e <b>índices invertidos</b> de busca em textos, que é o que o <a href="#/indice">trabalho</a> fazia.</p></div>
    </div>`;

  return () => player.destroy();
}
