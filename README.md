# 🌳 Árvores: aprenda vendo

Aplicativo web educacional, em TypeScript e rodando **somente no navegador**, para o aprendizado de **árvores** e de
**algoritmos e estruturas de dados baseados em árvores**. Cada operação é animada passo a passo, com o pseudocódigo
destacado e implementações em **C, C++, Java, Python e TypeScript**.

**Acesse:** https://welyngton.github.io/arvores/

> O conteúdo de grafos que existia aqui (busca em largura, busca em profundidade, árvore geradora mínima, representação de
> grafos) foi movido para o repositório [welyngton/grafos](https://github.com/welyngton/grafos).

## Conteúdo

| Página | O que mostra |
| --- | --- |
| Início | O que é uma árvore e a terminologia (raiz, pai, filhos, altura...), com exemplo interativo |
| Árvore Binária de Busca | Busca, inserção e remoção (com sucessor) |
| Percursos | Pré-ordem, em-ordem, pós-ordem e por nível |
| Árvore AVL | Fatores de balanceamento e rotações simples e duplas |
| Heap binário | Árvore completa guardada em vetor: inserir, extrair mínimo, construir em O(n) |
| **Trie (árvore de prefixos)** ★ | Inserir, buscar, listar palavras por prefixo e remover |
| **Índice de textos** | O trabalho original no navegador: o usuário envia textos (digitados, colados ou arquivos `.txt`), as palavras vão para uma trie e a busca por prefixo mostra as palavras e os textos onde aparecem. Mostra também a trie como vetor, como no C, e lê as bases binárias gravadas pelo programa original |
| Tabela hash (comparação) | Endereçamento aberto com rehash linear, com a função hash do Trabalho 3; comparação com a trie e experimento de colisões |
| Código original: trie | Os arquivos do trabalho da trie, com explicação trecho a trecho e observações de revisão |
| Código original: hash | Os arquivos do Trabalho 3 (tabela hash), com explicação e observações de revisão |

Nenhum texto enviado sai do navegador: a indexação é feita localmente e os textos ficam guardados apenas no
armazenamento local do próprio navegador.

## Trabalho original

O projeto parte de um trabalho da disciplina **Algoritmos e Estruturas de Dados III** do Bacharelado em Ciência da
Computação da **UFPR** (2008), ministrada pelo professor **André Guedes**: um índice de palavras em C. O programa `insere` lê um arquivo de texto e insere cada palavra (com 5
letras ou mais) numa trie gravada em disco, anotando até 10 nomes de arquivo por palavra; o programa `busca` recebe um
prefixo e lista os arquivos com palavras que começam com ele.

Autores do trabalho original:

- Welyngton Jose Vinicius Dal Pra
- Ricardo Veiga da Fonseca

Professor: André Guedes

Também está incluído o **Trabalho 3** da mesma disciplina, uma tabela hash de endereçamento aberto em C, de Rafael
Rotelok, Ricardo Veiga da Fonseca e Welyngton Jose Vinicius Dal Pra, preservado em [`trabalho-hash/`](trabalho-hash/).
Não é uma árvore, mas aparece como comparação com a trie para guardar e buscar palavras.

O código original da trie está preservado em [`trabalho-original/`](trabalho-original/) (os executáveis compilados e os `.o` não
foram incluídos) e também pode ser lido no próprio aplicativo, na página **Código original em C**.

## Como rodar localmente

Requer Node.js 18 ou mais recente.

```bash
npm install
npm run dev      # servidor de desenvolvimento em http://localhost:5173/arvores/
npm run build    # verifica os tipos e gera a versão estática em dist/
npm run preview  # serve a pasta dist/
```

O resultado de `npm run build` é um site estático: não há servidor nem banco de dados.

## Organização do código

```
src/
  main.ts            menu, tema e roteamento por hash (#/trie, #/abb, ...)
  style.css          estilos (tema claro e escuro)
  core/
    scene.ts         renderizador SVG com animação entre passos (nós com id estável)
    player.ts        reprodutor de passos
    bintree.ts       árvore binária: nós, cópia, layout
    trie.ts          trie: inserção, busca, remoção, palavras de um texto, desenho,
                     representação em vetor e leitura das bases binárias do C
    trieframes.ts    passos animados das operações da trie
    ui.ts            painel de código, pseudocódigo, fichas auxiliares, esqueleto das páginas
  code/              pseudocódigo e implementações em 5 linguagens de cada algoritmo
  pages/             uma página por tema; cada uma gera a lista de passos do algoritmo
trabalho-original/   código em C do trabalho, arquivos de teste e as bases binárias geradas
```

Cada algoritmo é executado uma vez e gera uma lista de **quadros** (o estado das estruturas, a linha do pseudocódigo e uma
explicação). O reprodutor navega por esses quadros e o renderizador anima a transição entre eles.

## Publicação

O workflow [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) compila e publica no GitHub Pages a cada push na
branch `main`. Em *Settings → Pages*, a origem (*Source*) deve estar como **GitHub Actions**.
