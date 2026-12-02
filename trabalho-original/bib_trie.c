#include "bib_trie.h"

trie *realoca(trie *t, int novoTam)
{
  int i,j;

	t=(trie *)realloc(t,((novoTam)*(sizeof(trie))));
	for(j=(novoTam-100);j<(novoTam);j++){
		for(i=0;i<27;i++)
			t[j].alfa[i]=0;
		t[j].arq0[0]='\0';
		t[j].arq1[0]='\0';
		t[j].arq2[0]='\0';
		t[j].arq3[0]='\0';
		t[j].arq4[0]='\0';
		t[j].arq5[0]='\0';
		t[j].arq6[0]='\0';
		t[j].arq7[0]='\0';
		t[j].arq8[0]='\0';
		t[j].arq9[0]='\0';
	}
	return t;
}

/******************************************************************************************/

void carrega_base(trie **t, char *base, int *indice, int *max)
{
  FILE *a_base;
  trie aux;
  int j,i;


	(*t)=(trie *)malloc( (*max)*sizeof(trie ) );
	for(j=0;j<(*max);j++){
		for(i=0;i<27;i++)
			(*t)[j].alfa[i]=0;
		(*t)[j].arq0[0]='\0';
		(*t)[j].arq1[0]='\0';
		(*t)[j].arq2[0]='\0';
		(*t)[j].arq3[0]='\0';
		(*t)[j].arq4[0]='\0';
		(*t)[j].arq5[0]='\0';
		(*t)[j].arq6[0]='\0';
		(*t)[j].arq7[0]='\0';
		(*t)[j].arq8[0]='\0';
		(*t)[j].arq9[0]='\0';
	}

	if(!access(base,F_OK))
	{
		a_base=fopen(base,"rb");

		while(fread(&aux,sizeof(trie),1,a_base)== 1)
		{
			(*t)[*indice]=aux;
			(*indice)++;
			if(*indice ==(*max-1))
			{
				(*max)+=100;
				(*t)=realoca(*t,*max);
			}
		}
	}
	return;
}

/******************************************************************************************/

void insere_palavra (trie **t, char *fonte, char *word, int *indice, int *max)
{
   char c,*w;
   int ark,i,j,pos=0;
   int aux=*indice;

	w=(char *)malloc(sizeof(word));
	strcpy(w,word);
	ark=strlen(fonte);
	i=strlen(word);
	if(i < 5)
		return;
	c=*word;
	c=tolower(c);
	while(c > 96 && c < 123)
	{
		if( ((*max)-i) < (*indice) )
		{
			(*max)+=100;
			(*t)=realoca(*t,*max);
		}
		if(((*t)[pos].alfa[c-'a'])==0){
			(*indice)++;
			(*t)[pos].alfa[c-'a']=(*indice);
			pos=(*indice);
		}
		else
			pos=(*t)[pos].alfa[c-'a'];
		word++;
		c=*word;
		c=tolower(c);
	}

	if(strlen((*t)[pos].arq0)< 2){
		strcpy((*t)[pos].arq0,fonte);
		return;
	}
	else if(cmpstr((*t)[pos].arq0,fonte)==0)
		return;

	if(strlen((*t)[pos].arq1)< 2){
		strcpy((*t)[pos].arq1,fonte);
		return;
	}
	else if(cmpstr((*t)[pos].arq1,fonte)==0)
		return;
	if(strlen((*t)[pos].arq2)< 2){
		strcpy((*t)[pos].arq2,fonte);
		return;
	}
	else if(cmpstr((*t)[pos].arq2,fonte)==0)
		return;
	if(strlen((*t)[pos].arq3)< 2){
		strcpy((*t)[pos].arq3,fonte);
		return;
	}
	else if(cmpstr((*t)[pos].arq3,fonte)==0)
		return;
	if(strlen((*t)[pos].arq4)< 2){
		strcpy((*t)[pos].arq4,fonte);
		return;
	}
	else if(cmpstr((*t)[pos].arq4,fonte)==0)
		return;
	if(strlen((*t)[pos].arq5)< 2){
		strcpy((*t)[pos].arq5,fonte);
		return;
	}
	else if(cmpstr((*t)[pos].arq5,fonte)==0)
		return;
	if(strlen((*t)[pos].arq6)< 2){
		strcpy((*t)[pos].arq6,fonte);
		return;
	}
	else if(cmpstr((*t)[pos].arq6,fonte)==0)
		return;
	if(strlen((*t)[pos].arq7)< 2){
		strcpy((*t)[pos].arq7,fonte);
		return;
	}
	else if(cmpstr((*t)[pos].arq7,fonte)==0)
		return;
	if(strlen((*t)[pos].arq8)< 2){
		strcpy((*t)[pos].arq8,fonte);
		return;
	}
	else if(cmpstr((*t)[pos].arq8,fonte)==0)
		return;
	if(strlen((*t)[pos].arq9) < 2){
		strcpy((*t)[pos].arq9,fonte);
		return;
	}
	else if(cmpstr((*t)[pos].arq9,fonte)==0)
		return;
	else{
		printf("Numero maximo de arquivos para a palavra foi atingido\n");
		printf("%s naum sera salvo\n",w);
		*indice=aux;
	}
	return;
}

/******************************************************************************************/

void imprime_trie(trie *t, int indice){
   int i,j;

	printf ("   ");
	for (i=0;i<26;i++)
		printf ("%c ",'a'+i);
	printf ("\n");
	
	for (i=0;i<=indice;i++)
	{
		printf("%d ",i);
		if(i<10)
			printf(" ");
		for (j=0;j<26;j++)
			printf ("%d ",t[i].alfa[j]);
		if(t[i].arq0[0]!='\0')
			printf("\n%s ",t[i].arq0);
		if(t[i].arq1[0]!='\0')
			printf ("%s ",t[i].arq1);
		if(t[i].arq2[0]!='\0')
			printf ("%s ",t[i].arq2);
		if(t[i].arq3[0]!='\0')
			printf ("%s ",t[i].arq3);
		if(t[i].arq4[0]!='\0')
			printf ("%s ",t[i].arq4);
		if(t[i].arq5[0]!='\0')
			printf ("%s ",t[i].arq5);
		if(t[i].arq6[0]!='\0')
			printf ("%s ",t[i].arq6);
		if(t[i].arq7[0]!='\0')
			printf ("%s ",t[i].arq7);
		if(t[i].arq8[0]!='\0')
			printf ("%s ",t[i].arq8);
		if(t[i].arq9[0]!='\0')
			printf ("%s",t[i].arq9);
		printf ("\n");
	}
	printf ("\n");
	return;
}

/******************************************************************************************/

void salva_trie(trie *t,FILE *b)
{
	fwrite(t,sizeof(trie),1,b);
	return;
}

/******************************************************************************************/

int tira_palavras (char *arkivo,trie **t, int *indice, int *max)
{
  FILE *fp;
  size_t len = 0;
  ssize_t tam;	
  char *line=NULL,*temp;
  int i=0,x=0;
  char *car="\n .()/\{}?;,%$#@-+!'|][&*ºª><=:_";

	if(access(arkivo,F_OK))
		return 0;
//caso o arquivo naum exista sai do programa
	fp=fopen (arkivo,"r");
	while ((tam = getline(&line, &len, fp)) != -1)
	{          				
		while (line[i]!='\n')
		{
			if(line[i] < 96 || line[i] > 123 )
				x++;			
			i++;
		}	
	
		temp=strtok(line,car);
		if(strlen(temp) > 4 )
			insere_palavra(t,arkivo,temp,indice,max);

		for(i=0;i<x;i++)
		{
			temp=strtok(NULL,car);
			if(strlen(temp) > 4 )
				insere_palavra(t,arkivo,temp,indice,max);
		}
		x=0;			
	}				       		

	fclose(fp);
	return 1;
}

/******************************************************************************************/

int cmpstr(char arq[],char *fonte)
{
  int i=0;

	while(arq[i]!='\0' && arq[i]!='\n')
	{
		if(arq[i]!=*fonte)
			return 1;
		i++;
		fonte++;
	}
	if(strlen(fonte) > 2)
		return 1;
	else
		return 0;
}

/******************************************************************************************/

int axa_linha (trie *t, char *pref)
{

  int i=0,contador=0,x;

	while ( pref[i]!='\0' ){
		contador++;
		i++;
	}
	x=t[0].alfa[pref[0]-'a'];

	for (i=1;i<contador;i++)
		x=t[x].alfa[pref[i]-'a'];
	
	return x;
}

/******************************************************************************************/

int vazia (trie t)
{

  int i;

	for ( i=0;i<26;i++)
		if( t.alfa[i]!=0 )
			return 0;
	return 1;

}

/***********************************************************************************/

void busca(trie *t,int x)
{

  int i;
	
	if (vazia(t[x]))
	{
		if(t[i].arq0[0]!='\0')
			printf("\n%s ",t[i].arq0);
		if(t[i].arq1[0]!='\0')
			printf ("%s\n",t[i].arq1);
		if(t[i].arq2[0]!='\0')
			printf ("%s\n",t[i].arq2);
		if(t[i].arq3[0]!='\0')
			printf ("%s\n",t[i].arq3);
		if(t[i].arq4[0]!='\0')
			printf ("%s\n",t[i].arq4);
		if(t[i].arq5[0]!='\0')
			printf ("%s\n",t[i].arq5);
		if(t[i].arq6[0]!='\0')
			printf ("%s\n",t[i].arq6);
		if(t[i].arq7[0]!='\0')
			printf ("%s\n",t[i].arq7);
		if(t[i].arq8[0]!='\0')
			printf ("%s\n",t[i].arq8);
		if(t[i].arq9[0]!='\0')
			printf ("%s\n",t[i].arq9);
		return;
	}
	else
		for (i=0;i<26;i++)
			if (t[x].alfa[i]!=0)
				busca (t,t[x].alfa[i]);
				
}
