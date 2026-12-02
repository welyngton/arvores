// Página do Trabalho 3 de Algoritmos e Estruturas de Dados III: tabela hash
// de endereçamento aberto em C. Créditos, explicação e os arquivos.

import bibC from '../../trabalho-hash/bib.c?raw';
import bibH from '../../trabalho-hash/bib.h?raw';
import mainC from '../../trabalho-hash/main.c?raw';
import mainH from '../../trabalho-hash/main.h?raw';
import makefile from '../../trabalho-hash/Makefile?raw';
import readme from '../../trabalho-hash/README?raw';
import consultas from '../../trabalho-hash/arquivo_de_consultas.teste.dat?raw';
import registros from '../../trabalho-hash/arquivo_de_registro.teste.dat?raw';
import { HASH_AUTHORS, PROFESSOR, COURSE, PROGRAM } from './credits';
import { OrigFile, filePanel, filePanelHtml } from './original';

const REPO = 'https://github.com/welyngton/arvores/tree/main/trabalho-hash';

const FILES: OrigFile[] = [
  { name: 'bib.c', code: bibC, c: true, about: 'As funções: inicializar, função hash, inserir, buscar, imprimir e ler os arquivos.' },
  { name: 'bib.h', code: bibH, c: true, about: 'A struct de cada posição, o tamanho da tabela (<code>TAM_TAB</code>) e o multiplicador (<code>PRIMO</code>).' },
  { name: 'main.c', code: mainC, c: true, about: 'Programa <code>hashing</code>: <code>./hashing arquivo_de_registro &lt; arquivo_de_consultas</code>.' },
  { name: 'main.h', code: mainH, c: true, about: 'Inclusões.' },
  { name: 'Makefile', code: makefile, c: false, about: 'Compila com <code>make</code>; <code>make clean</code> apaga o executável.' },
  { name: 'README', code: readme, c: false, about: 'O relatório do trabalho (o nome do autor aparece sem acento, a pedido dele).' },
  { name: 'arquivo_de_registro.teste.dat', code: registros, c: false, about: 'Cada linha: 8 dígitos de registro seguidos da chave, completada com espaços até 100 caracteres.' },
  { name: 'arquivo_de_consultas.teste.dat', code: consultas, c: false, about: 'Chaves a procurar, lidas da entrada padrão.' },
];

export function mountOriginalHash(root: HTMLElement) {
  root.innerHTML = `
    <header class="page-head">
      <h1>Trabalho 3: tabela hash em C</h1>
      <div class="intro">
        <p>Implementação de uma <b>tabela hash de endereçamento aberto</b>. O programa lê um arquivo de registros (um código de 8 dígitos e uma
        chave de até 100 caracteres por linha), guarda cada par na tabela e depois responde a consultas lidas da entrada padrão: imprime o
        registro da chave ou <code>chave:AUSENTE</code>.</p>
        <p>Veja a mesma estrutura funcionando na página <a href="#/hash">Tabela hash</a>.</p>
      </div>
    </header>

    <section class="credits">
      <h2>Créditos</h2>
      <div class="credit-grid">
        <div><h3>Autores</h3><ul>${HASH_AUTHORS.map((a) => `<li>${a}</li>`).join('')}</ul></div>
        <div><h3>Professor</h3><ul><li>${PROFESSOR}</li></ul>
          <h3>Disciplina</h3><ul><li>${COURSE}: Trabalho 3</li><li>${PROGRAM}</li></ul></div>
      </div>
    </section>

    <section>
      <h2>Como o programa funcionava</h2>
      <div class="cards">
        <div class="card"><h3>Vetor estático</h3><p><code>tab_array</code> é um vetor de <code>TAM_TAB = 22000</code> structs com a chave, o registro,
          o <code>estado</code> (−1 vazio, 0 ocupado) e <code>colis_parcial</code>. A tabela não cresce: cheia, recusa novas chaves.</p></div>
        <div class="card"><h3>Função hash</h3><p><code>Funcao_Hash</code> faz <code>i = PRIMO*i + caractere</code> e tira o resto por <code>TAM_TAB</code>
          a cada passo, para o número não estourar. É o mesmo cálculo animado na página <a href="#/hash">Tabela hash</a>.</p></div>
        <div class="card"><h3>Rehash linear</h3><p>Em <code>Insere</code>, se a posição está ocupada, conta uma colisão e tenta a seguinte
          (<code>i = (i+1) % TAM_TAB</code>) até achar uma vazia ou dar a volta na tabela.</p></div>
        <div class="card"><h3>Consultas</h3><p><code>Leitura_Stdin</code> lê uma chave por linha e chama <code>Imprime_Chave</code>, que repete a
          sondagem a partir do hash e imprime o registro ou <code>:AUSENTE</code>.</p></div>
      </div>
      <h3>Observações de hoje</h3>
      <p class="muted">Rodando o programa com os próprios arquivos de teste, “Academy of Management Journal” e “ASLIB Proceedings”, que estão no arquivo
        de registros, saem como <code>AUSENTE</code>. Lendo o código, aparecem os motivos e outros detalhes:</p>
      <ul class="walkthrough">
        <li>A chave lida do arquivo de registros guarda os 100 caracteres, <b>com os espaços de preenchimento</b>. Uma consulta sem os mesmos espaços
          tem outro hash e outra comparação, e não é encontrada.</li>
        <li>Em <code>Busca_Registro</code> e <code>Imprime_Chave</code> a condição do laço usa <code>!strcmp(...)</code>, que é verdadeiro quando as
          chaves são <b>iguais</b>. O laço para na primeira posição ocupada com chave diferente e devolve o registro dela; só funciona quando a chave
          está exatamente na posição do hash. O certo é <code>strcmp(...) != 0</code>.</li>
        <li><code>tabela[i-1].colis_parcial++</code> é feito depois de avançar <code>i</code>; quando <code>i</code> volta a 0, o índice vira −1.</li>
        <li><code>fgets(str, 115, arq)</code> lê até 115 bytes num vetor de 111; <code>registro[i+1]='\\0'</code> deixa <code>registro[8]</code> sem valor.</li>
        <li><code>close(arq)</code> recebe um <code>FILE *</code>; o certo é <code>fclose</code>. Em caso de erro a leitura devolve −3, que é verdadeiro,
          então o <code>if (!Leitura_...)</code> de <code>main</code> não detecta a falha.</li>
        <li>O README fala em “'0' para vazio, '-1' para ocupado” e em primo 131; o código usa o contrário (−1 vazio) e <code>PRIMO 7</code>. Na página
          <a href="#/hash">Tabela hash</a> dá para comparar os dois multiplicadores.</li>
      </ul>
    </section>

    <section class="code-section">
      <h2>Arquivos</h2>
      <div class="code-panel hash-files">${filePanelHtml(FILES, REPO)}</div>
    </section>
  `;
  filePanel(root.querySelector<HTMLElement>('.hash-files')!, FILES, 0);
}
