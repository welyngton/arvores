#ifndef _BIB_TRIE_H
#define _BIB_TRIE_H

#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <unistd.h>
#include <ctype.h>

typedef struct no{
	int alfa[26];
	char arq0[50];
	char arq1[50];
	char arq2[50];
	char arq3[50];
	char arq4[50];
	char arq5[50];
	char arq6[50];
	char arq7[50];
	char arq8[50];
	char arq9[50];
} trie;

int tira_palavras (char *,trie **, int *, int *); //abre o arquivo e chama a insercao para as palavras
void insere_palavra (trie **,char * ,char *, int *, int *); //insere na trie
void carrega_base(trie **, char *, int *, int *); //carrega a base de dados existente
trie *realoca(trie *, int ); //realoca a trie com 100 a mais
void imprime_trie(trie *, int ); //imprime a trie
void salva_trie(trie *,FILE *); //salva em arquivo a trie
int cmpstr(char [],char *); //compara o nome de arquivos
int axa_linha (trie *, char *);
int vazia (trie );
void busca(trie *,int );

#endif
