COMP=gcc
CFLAGS=-gstabs -Wall
PROGNAME=hashing


all: main.o bib.o
	$(COMP) $(CFLAGS) bib.o main.o -o $(PROGNAME)

main.o: main.h
	$(COMP) $(CFLAGS) -c main.c

bib.o: bib.h
	$(COMP) $(CFLAGS) -c bib.c
	
limpa:
	@rm -rf *.o hashing

clean: limpa
