// Tabela hash de endereçamento aberto com sondagem linear (rehash linear),
// como no Trabalho 3 de Algoritmos e Estruturas de Dados III.

import type { CodeSet } from '../core/ui';

const HASH_LINES = [
  'HASH(s):   // a função do trabalho original',
  '  h ← 0',
  '  para cada caractere c de s: h ← (PRIMO·h + código(c)) mod M',
  '  devolva h',
];

export const hashPseudo: Record<'insert' | 'search', string[]> = {
  insert: [
    'INSERE(T, chave):',
    '  i ← HASH(chave)',
    '  enquanto T[i] ocupada:',
    '    se T[i].chave = chave: devolva   // já existe',
    '    T[i].colisões ← T[i].colisões + 1',
    '    i ← (i + 1) mod M   // rehash linear',
    '    se voltou ao início: erro “tabela cheia”',
    '  T[i] ← chave',
    ...HASH_LINES,
  ],
  search: [
    'BUSCA(T, chave):',
    '  i ← HASH(chave); passos ← 0',
    '  enquanto T[i] ocupada e passos < M:',
    '    se T[i].chave = chave: devolva i   // encontrada',
    '    i ← (i + 1) mod M; passos ← passos + 1',
    '  devolva AUSENTE   // achou posição vazia: não está',
    ...HASH_LINES,
  ],
};

export const hashCode: CodeSet = {
  c: `
#include <stdlib.h>
#include <string.h>

#define M 13      /* tamanho da tabela (no original, TAM_TAB = 22000) */
#define PRIMO 7   /* multiplicador da função hash (no original, 7) */

typedef struct {
    char *chave;    /* NULL = posição vazia */
    int colisoes;   /* quantas vezes uma inserção esbarrou aqui */
} Celula;

Celula T[M];      /* variável global: começa zerada (tudo vazio) */

/* Cada caractere entra no número como um "dígito" na base PRIMO. */
unsigned hash(const char *s) {
    unsigned long h = 0;
    for (; *s; s++)
        h = (PRIMO * h + (unsigned char)*s) % M;
    return (unsigned)h;
}

/* Devolve a posição usada, ou -1 se a tabela está cheia. */
int insere(const char *chave) {
    unsigned i = hash(chave);
    for (int passos = 0; passos < M; passos++) {
        if (T[i].chave == NULL) {
            T[i].chave = strdup(chave);
            return (int)i;
        }
        if (strcmp(T[i].chave, chave) == 0)
            return (int)i;            /* já existe */
        T[i].colisoes++;
        i = (i + 1) % M;              /* rehash linear */
    }
    return -1;                        /* tabela cheia */
}

/* Devolve a posição da chave, ou -1 (AUSENTE). */
int busca(const char *chave) {
    unsigned i = hash(chave);
    for (int passos = 0; passos < M && T[i].chave; passos++) {
        if (strcmp(T[i].chave, chave) == 0)
            return (int)i;
        i = (i + 1) % M;
    }
    return -1;   /* achou uma posição vazia: a chave não está */
}
`,
  cpp: `
#include <optional>
#include <string>
#include <vector>

class TabelaHash {
    struct Celula {
        std::optional<std::string> chave; // vazio = posição livre
        int colisoes = 0;
    };
    std::vector<Celula> t;
    unsigned primo;

public:
    explicit TabelaHash(size_t m, unsigned primo = 7) : t(m), primo(primo) {}

    size_t hash(const std::string &s) const {
        unsigned long long h = 0;
        for (unsigned char c : s) h = (primo * h + c) % t.size();
        return h;
    }

    // Devolve a posição usada, ou -1 se a tabela está cheia.
    long insere(const std::string &chave) {
        size_t i = hash(chave);
        for (size_t passos = 0; passos < t.size(); passos++) {
            if (!t[i].chave) { t[i].chave = chave; return long(i); }
            if (*t[i].chave == chave) return long(i);   // já existe
            t[i].colisoes++;
            i = (i + 1) % t.size();                      // rehash linear
        }
        return -1;
    }

    long busca(const std::string &chave) const {
        size_t i = hash(chave);
        for (size_t passos = 0; passos < t.size() && t[i].chave; passos++) {
            if (*t[i].chave == chave) return long(i);
            i = (i + 1) % t.size();
        }
        return -1; // AUSENTE
    }
};
`,
  java: `
public class TabelaHash {
    private final String[] chaves;
    private final int[] colisoes;
    private final int primo;

    public TabelaHash(int m, int primo) {
        chaves = new String[m];   // null = posição vazia
        colisoes = new int[m];
        this.primo = primo;
    }

    int hash(String s) {
        long h = 0;
        for (int k = 0; k < s.length(); k++)
            h = (primo * h + s.charAt(k)) % chaves.length;
        return (int) h;
    }

    /** Devolve a posição usada, ou -1 se a tabela está cheia. */
    public int insere(String chave) {
        int i = hash(chave);
        for (int passos = 0; passos < chaves.length; passos++) {
            if (chaves[i] == null) { chaves[i] = chave; return i; }
            if (chaves[i].equals(chave)) return i;   // já existe
            colisoes[i]++;
            i = (i + 1) % chaves.length;             // rehash linear
        }
        return -1;
    }

    /** Devolve a posição da chave, ou -1 (AUSENTE). */
    public int busca(String chave) {
        int i = hash(chave);
        for (int passos = 0; passos < chaves.length && chaves[i] != null; passos++) {
            if (chaves[i].equals(chave)) return i;
            i = (i + 1) % chaves.length;
        }
        return -1;
    }
}
`,
  python: `
class TabelaHash:
    """Endereçamento aberto com sondagem linear (rehash linear)."""

    def __init__(self, m=13, primo=7):
        self.chaves = [None] * m      # None = posição vazia
        self.colisoes = [0] * m
        self.primo = primo

    def hash(self, s):
        h = 0
        for c in s:
            h = (self.primo * h + ord(c)) % len(self.chaves)
        return h

    def insere(self, chave):
        """Devolve a posição usada, ou -1 se a tabela está cheia."""
        m = len(self.chaves)
        i = self.hash(chave)
        for _ in range(m):
            if self.chaves[i] is None:
                self.chaves[i] = chave
                return i
            if self.chaves[i] == chave:   # já existe
                return i
            self.colisoes[i] += 1
            i = (i + 1) % m               # rehash linear
        return -1

    def busca(self, chave):
        """Devolve a posição da chave, ou -1 (AUSENTE)."""
        m = len(self.chaves)
        i = self.hash(chave)
        for _ in range(m):
            if self.chaves[i] is None:    # vazia: a chave não está
                return -1
            if self.chaves[i] == chave:
                return i
            i = (i + 1) % m
        return -1


if __name__ == "__main__":
    t = TabelaHash()
    for k in ["AIAA Journal", "AIChE Journal", "AORN Journal"]:
        print(k, "->", t.insere(k))
    print(t.busca("AORN Journal"), t.busca("lalalala"))
`,
  typescript: `
export class TabelaHash {
  private chaves: (string | null)[];
  private colisoes: number[];

  constructor(m = 13, private primo = 7) {
    this.chaves = new Array(m).fill(null); // null = posição vazia
    this.colisoes = new Array(m).fill(0);
  }

  hash(s: string): number {
    let h = 0;
    for (let k = 0; k < s.length; k++) h = (this.primo * h + s.charCodeAt(k)) % this.chaves.length;
    return h;
  }

  /** Devolve a posição usada, ou -1 se a tabela está cheia. */
  insere(chave: string): number {
    const m = this.chaves.length;
    let i = this.hash(chave);
    for (let passos = 0; passos < m; passos++) {
      if (this.chaves[i] === null) {
        this.chaves[i] = chave;
        return i;
      }
      if (this.chaves[i] === chave) return i; // já existe
      this.colisoes[i]++;
      i = (i + 1) % m; // rehash linear
    }
    return -1;
  }

  /** Devolve a posição da chave, ou -1 (AUSENTE). */
  busca(chave: string): number {
    const m = this.chaves.length;
    let i = this.hash(chave);
    for (let passos = 0; passos < m && this.chaves[i] !== null; passos++) {
      if (this.chaves[i] === chave) return i;
      i = (i + 1) % m;
    }
    return -1;
  }
}
`,
};
