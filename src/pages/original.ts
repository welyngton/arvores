// Página do trabalho original: créditos, como o programa funcionava, os
// arquivos em C com destaque de sintaxe e uma explicação trecho a trecho.

import bibC from '../../trabalho-original/bib_trie.c?raw';
import bibH from '../../trabalho-original/bib_trie.h?raw';
import buscaC from '../../trabalho-original/busca_trie.c?raw';
import insereC from '../../trabalho-original/insere_trie.c?raw';
import makefile from '../../trabalho-original/Makefile?raw';
import outroTxt from '../../trabalho-original/outro.txt?raw';
import wordTxt from '../../trabalho-original/word.txt?raw';
import { esc, highlight } from '../core/ui';
import { CREDITS_HTML } from './credits';

const REPO = 'https://github.com/welyngton/arvores/tree/main/trabalho-original';

export interface OrigFile { name: string; code: string; c: boolean; about: string }

const FILES: OrigFile[] = [
  { name: 'bib_trie.h', code: bibH, c: true, about: 'A struct do nó da trie e os protótipos das funções.' },
  { name: 'bib_trie.c', code: bibC, c: true, about: 'A biblioteca: carregar e gravar a base, quebrar o texto em palavras, inserir, imprimir e buscar.' },
  { name: 'insere_trie.c', code: insereC, c: true, about: 'Programa <code>insere</code>: <code>./insere base arquivo.txt</code>.' },
  { name: 'busca_trie.c', code: buscaC, c: true, about: 'Programa <code>busca</code>: <code>./busca base prefixo</code>.' },
  { name: 'Makefile', code: makefile, c: false, about: 'Compila os dois programas com <code>make</code>.' },
  { name: 'word.txt', code: wordTxt, c: false, about: 'Arquivo de teste.' },
  { name: 'outro.txt', code: outroTxt, c: false, about: 'Arquivo de teste.' },
];

export function mountOriginal(root: HTMLElement) {
  root.innerHTML = `
    <header class="page-head">
      <h1>Código original em C</h1>
      <div class="intro">
        <p>O trabalho original é um <b>índice de palavras</b>: o programa <code>insere</code> lê um arquivo de texto e guarda cada palavra
        numa <b>trie</b>, anotando o nome do arquivo; o programa <code>busca</code> recebe um prefixo e lista os arquivos que têm palavras
        começando com ele. A trie fica gravada num arquivo binário (a “base”) entre uma execução e outra.</p>
        <p>Você pode usar a mesma ideia, no navegador, na página <a href="#/indice">Índice de textos</a>.</p>
      </div>
    </header>

    ${CREDITS_HTML}

    <section>
      <h2>Como o programa funcionava</h2>
      <div class="cards">
        <div class="card"><h3>Trie num vetor</h3><p>Cada nó é uma <code>struct no</code> com <code>int alfa[26]</code>: na posição da letra fica o
          <b>índice</b> (no vetor) do filho, ou 0 se não há filho. A raiz é a posição 0, por isso 0 pode significar “nenhum”.</p></div>
        <div class="card"><h3>Arquivos no nó final</h3><p>Os campos <code>arq0</code> a <code>arq9</code> (50 caracteres cada) guardam até
          <b>10 nomes de arquivo</b> por palavra. Um nó com algum nome preenchido é um fim de palavra.</p></div>
        <div class="card"><h3>Base em disco</h3><p><code>carrega_base</code> lê o arquivo com <code>fread</code>, struct por struct, para o vetor;
          ao final o <code>insere</code> grava tudo de volta com <code>fwrite</code>. O vetor cresce de 100 em 100 com <code>realloc</code>.</p></div>
        <div class="card"><h3>Palavras</h3><p><code>tira_palavras</code> lê o arquivo linha a linha (<code>getline</code>) e quebra com
          <code>strtok</code> nos separadores. Só palavras com <b>5 letras ou mais</b> são inseridas, em minúsculas, de a até z.</p></div>
      </div>
    </section>

    <section>
      <h2>O código, trecho a trecho</h2>
      <ol class="walkthrough">
        <li><b><code>insere_palavra</code>:</b> começa em <code>pos = 0</code> (a raiz) e, para cada letra <i>c</i>, olha
          <code>t[pos].alfa[c - 'a']</code>. Se for 0, cria o nó na próxima linha livre (<code>++indice</code>) e guarda esse índice; senão,
          desce. É exatamente o laço do pseudocódigo da página <a href="#/trie">Trie</a>.</li>
        <li><b>Os 10 arquivos:</b> depois de chegar ao nó final, procura o primeiro campo <code>arqN</code> vazio. Se o arquivo já estiver
          anotado (<code>cmpstr</code>), não faz nada. Se os 10 estiverem ocupados, avisa “Numero maximo de arquivos para a palavra foi atingido”.</li>
        <li><b><code>axa_linha</code></b> (“acha linha”): desce a trie pelas letras do prefixo e devolve o índice do nó do prefixo.</li>
        <li><b><code>busca</code>:</b> a partir desse nó, percorre recursivamente os filhos (uma busca em profundidade) e imprime os arquivos
          guardados nos nós sem filhos.</li>
        <li><b><code>imprime_trie</code>:</b> mostra o vetor como uma tabela, uma linha por nó e uma coluna por letra. A página
          <a href="#/indice">Índice de textos</a> mostra a mesma tabela para os seus textos.</li>
      </ol>
      <h3>Observações de hoje</h3>
      <p class="muted">Lendo o código com calma, aparecem alguns detalhes que valem como exercício de revisão:</p>
      <ul class="walkthrough">
        <li>Os laços de inicialização vão até <code>i&lt;27</code>, mas <code>alfa</code> tem 26 posições: a 27ª escrita cai no começo de <code>arq0</code>
          (que logo em seguida é zerado, então o efeito some).</li>
        <li><code>w=(char *)malloc(sizeof(word))</code> reserva o tamanho de um <b>ponteiro</b> (4 ou 8 bytes), não o da palavra; o
          <code>strcpy</code> seguinte escreve além do espaço reservado. O certo seria <code>malloc(strlen(word) + 1)</code>.</li>
        <li>Em <code>busca</code>, os arquivos são lidos de <code>t[i]</code> com <code>i</code> ainda não inicializado; deveria ser <code>t[x]</code>.
          Além disso, só os nós sem filhos são listados, então uma palavra que é prefixo de outra (como “arvore” e “arvores”) não aparece.</li>
        <li><code>axa_linha</code> não verifica se o caminho existe: se faltar uma letra, o índice vira 0 e a busca recomeça da raiz,
          listando arquivos de outras palavras.</li>
        <li>Em <code>tira_palavras</code>, o índice <code>i</code> não volta a 0 a cada linha nova, e <code>strtok</code> pode devolver
          <code>NULL</code> antes do <code>strlen</code>.</li>
        <li><code>cmpstr</code> compara o nome guardado com o nome novo, mas considera iguais um nome e esse mesmo nome com até 2 caracteres a mais no fim (por exemplo, <code>a.txt</code> e <code>a.txt.1</code>).</li>
      </ul>
      <p class="muted">A versão das páginas <a href="#/trie">Trie</a> e <a href="#/indice">Índice de textos</a> corrige esses pontos: marca o fim de
        palavra explicitamente, lista também palavras que são prefixo de outras e trata prefixos que não existem.</p>
    </section>

    <section class="code-section">
      <h2>Arquivos</h2>
      <div class="code-panel orig-files">
        ${filePanelHtml(FILES, REPO)}
      </div>
      <p class="muted">Os executáveis compilados (<code>insere</code>, <code>busca</code>) e os <code>.o</code> do arquivo enviado não foram incluídos
        no repositório; as bases binárias <code>base</code> e <code>felipe</code> sim, e podem ser lidas na página <a href="#/indice">Índice de textos</a>.</p>
    </section>
  `;

  filePanel(root.querySelector<HTMLElement>('.orig-files')!, FILES, 1);
}

/** HTML interno do painel de arquivos (abas + nota + código numerado). */
export function filePanelHtml(files: OrigFile[], repo: string): string {
  return `<div class="tabs" role="tablist">${files.map((f, i) => `<button role="tab" data-i="${i}">${f.name}</button>`).join('')}
          <a class="btn" href="${repo}" target="_blank" rel="noopener">Abrir no GitHub ↗</a></div>
        <div class="code-note"></div>
        <button class="copy-btn">Copiar</button>
        <pre class="numbered"><code class="hljs"></code></pre>`;
}

/** Liga as abas do painel de arquivos e mostra o arquivo `first`. */
export function filePanel(panel: HTMLElement, files: OrigFile[], first = 0) {
  const codeEl = panel.querySelector<HTMLElement>('code')!;
  const note = panel.querySelector<HTMLElement>('.code-note')!;
  const copy = panel.querySelector<HTMLButtonElement>('.copy-btn')!;
  let cur = first;
  const show = (i: number) => {
    cur = i;
    const f = files[i];
    const code = f.code.replace(/\r/g, '').trimEnd();
    panel.querySelectorAll<HTMLButtonElement>('.tabs button').forEach((b) => b.setAttribute('aria-selected', String(Number(b.dataset.i) === i)));
    codeEl.className = f.c ? 'hljs language-c' : 'hljs';
    codeEl.innerHTML = numbered(f.c ? highlight(code, 'c') : esc(code));
    note.innerHTML = f.about;
  };
  panel.querySelectorAll<HTMLButtonElement>('.tabs button').forEach((b) => b.addEventListener('click', () => show(Number(b.dataset.i))));
  copy.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(files[cur].code.replace(/\r/g, '')); copy.textContent = 'Copiado!'; }
    catch { copy.textContent = 'Não foi possível copiar'; }
    setTimeout(() => (copy.textContent = 'Copiar'), 1500);
  });
  show(first);
}

/** Envolve cada linha do HTML destacado num span numerado (via CSS). */
function numbered(html: string): string {
  // O highlight.js pode abrir um <span> numa linha e fechá-lo em outra
  // (comentários de várias linhas). Reabrimos os spans pendentes a cada linha.
  const out: string[] = [];
  const open: string[] = [];
  for (const line of html.split('\n')) {
    const l = open.join('') + line;
    for (const t of line.match(/<span[^>]*>|<\/span>/g) ?? []) {
      if (t.startsWith('</')) open.pop();
      else open.push(t);
    }
    out.push(`<span class="line">${l}${'</span>'.repeat(open.length)}</span>`);
  }
  return out.join('\n');
}
