#ifndef BIB_H_
#define BIB_H_
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

typedef char *tipo_elemento;  // Tipo da chave.
typedef int boolean;

#define TAM_TAB 22000 // Tamanho da Tabela Hash.
#define PRIMO 7     // Numero para ser usado na Funcao_Hash. (De preferencia para numeros primos)

typedef struct {
  tipo_elemento chv;               // Elemento com 100 caracteres.
  char *reg;
  int estado; //para uma possivel posterior implementacao de remocao :) 
  int colis_parcial;
} tab_simples, tab_array[TAM_TAB];


void Inic_Hash(tab_array tabela);
boolean Vazio(tab_simples tabela);
int Funcao_Hash(char *registro);

void Insere(char *registro, tipo_elemento chave, tab_array tabela);
int Busca_Registro(char *registro, tab_array tabela);

int Retorna_Colis_Parcial(tab_array tabela, int i);
int Retorna_Colis_Total(tab_array tabela);

void Imprime_Tabela(tab_array tabela);
void Imprime_Chave(tipo_elemento chave, tab_array tabela);
void Imprime_Colis(tab_array tabela);

int Leitura_Arquivo_Registros(char *nome_arq, tab_array h);
int Leitura_Stdin(tab_array h);

#endif /* BIB_H_ */
