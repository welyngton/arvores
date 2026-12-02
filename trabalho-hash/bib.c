#include "bib.h"

int num=0;            // Numero de chaves na Tabela Hash.

void Inic_Hash(tab_array tabela) {
  int i;

  for(i=0; i<TAM_TAB; i++) {
	tabela[i].chv = NULL;
	tabela[i].reg = NULL;
    tabela[i].estado = -1;
	tabela[i].colis_parcial = 0;
  }
}

boolean Vazio(tab_simples tabela) {
  return (tabela.estado == -1);
}

int Funcao_Hash(char *chave) {
  long int i;

  for(i=0; *chave; chave++)  // Transforma a string em um numero
    if(*chave!='\n') {
      i = PRIMO*i + *chave;       // e o retorna segundo a Funcao Hash.
      i %= TAM_TAB ;
    }
  return(i % TAM_TAB);
}

void Insere(char *registro, tipo_elemento chave, tab_array tabela) {
  extern int num;
  int i, anterior, aux_cont=0;

  i = Funcao_Hash(chave);

  anterior = (i+TAM_TAB-1) % TAM_TAB;        // Chave anterior na Tabela.
  while (i!=anterior && !Vazio(tabela[i])) { // Percorre toda a Tabela (Rehash Linear)
    i = (i+1) % TAM_TAB;                     // ateh achar uma chave vazia.
	tabela[i-1].colis_parcial++;
  }
  if (Vazio(tabela[i])) {
    tabela[i].chv=(char*)malloc(strlen(chave)+2);
	strcpy(tabela[i].chv,chave);
	
	tabela[i].reg=(char*)malloc(strlen(registro)+2);
	strcpy(tabela[i].reg,registro);
	
	tabela[i].estado=0;
    num++;
  } else
      puts("ERRO: Tabela Cheia ou elemento ja existe!");
}

int Busca_Registro(char *registro, tab_array tabela) {
  extern int num;
  int i, anterior;

  i = Funcao_Hash(registro);

  anterior = (i+num-1) % TAM_TAB;      // Distancia maxima entre 2 chaves consecutivas.
  while (i!=anterior && !Vazio(tabela[i]) && !strcmp(tabela[i].reg,registro)) // Percorre toda a Tabela (Rehash Linear)
    i = (i+1) % TAM_TAB;                                              // ateh achar o elemento, ou dar uma volta completa.
  if (tabela[i].estado == 0)
    return(i);
  else
    return(-1);
}

int Retorna_Colis_Parcial(tab_array tabela, int i) {
  return(tabela[i].colis_parcial);
}

int Retorna_Colis_Total(tab_array tabela) {
  int i;
  long long int colisoes = 0;
  
  for(i=0; i<TAM_TAB; i++)
    if(!Vazio(tabela[i]))
	  colisoes += tabela[i].colis_parcial;
  return(colisoes);
}

void Imprime_Tabela(tab_array tabela) {
  int i;
  
  for(i=0; i<TAM_TAB; i++)
	if(!Vazio(tabela[i]))
	  printf("[%.08d]%s:%s\n",i, tabela[i].reg, tabela[i].chv);
	else
	  printf("[%.08d]:AUSENTE\n",i);
}

void Imprime_Chave(tipo_elemento chave, tab_array tabela) {
  int i, anterior;
  
  i = Funcao_Hash(chave);

  chave[strlen(chave)-1]='\0';
  anterior = (i+num-1) % TAM_TAB;      // Distancia maxima entre 2 chaves consecutivas.
  while (i!=anterior && !Vazio(tabela[i]) && !strcmp(tabela[i].chv,chave)) // Percorre toda a Tabela (Rehash Linear)
    i = (i+1) % TAM_TAB;                                            // ateh achar o elemento, ou dar uma volta completa.

  if (tabela[i].estado == 0)
     printf("%s\n",tabela[i].reg);
  else
     printf("%s:AUSENTE\n",chave);
}

void Imprime_Colis(tab_array tabela) {
  int i;
  long long int colis_aux, colisoes = 0;
  
  for(i=0; i<TAM_TAB; i++)
	// Colisoes parciais //
	if(!Vazio(tabela[i])) {
	  colis_aux = tabela[i].colis_parcial;
	  if(colis_aux == 0){
		//printf("Indice=%.08d : Nao ocorreu colisao nesta posicao.\n",i);
	  }
	  else if(colis_aux == 1)
		printf("Indice=%.08d : Ocorreu 1 colisao nesta posicao.\n",i);    
	  else
		printf("Indice=%.08d : Ocorreram %d colisoes nesta posicao.\n",i, colis_aux);
	  colisoes += colis_aux;
	}
	// Colisoes totais //
    if(colisoes == 0)
	  printf("Nao ocorreu colisao nesta tabela.\n");
	else if(colisoes == 1)
	  printf("Ocorreu apenas 1 colisao nesta tabela.\n");    
	else
	  printf("Ocorreram %d colisoes nesta tabela.\n", colisoes);
}

int Leitura_Arquivo_Registros(char *nome_arq, tab_array tabela) {
  FILE *arq;
  int i,j;
  char str[111];
  char registro[9];
  char chave[102];
 
  if ((arq = fopen(nome_arq,"rb"))== NULL) {
    fprintf(stderr, "ERRO: Nao foi possivel abrir o arquivo.\n");
    return -3;
  }
  while(fgets(str, 115, arq)) {
    for(i=0;i<8;i++)
      registro[i]=str[i];
    registro[i+1]='\0';
  
    for(i=8,j=0;i<109;i++)
      chave[j++]=str[i];
    chave[j]='\0';
    Insere(registro, chave, tabela);
  }
  close(arq);
  return 1;
}

int Leitura_Stdin(tab_array h) {
  FILE *arq=stdin;
  int i;
  char chave[101];
  
  while(fgets(chave, 101, arq)) {
    Imprime_Chave(chave, h);	
  }
  close(arq);
  return 1;
}
