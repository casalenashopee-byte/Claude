# Tuff

**Substitui:** ClickUp
**O que faz:** Reune tarefas, documentos, chat e cronograma. A tela tem versao em portugues do Brasil
**Projeto oficial:** https://github.com/usetuff/tuff

---

## Requisitos

- Docker, Git, openssl e curl
- E o mais tecnico da lista

**Custo a parte:** nenhum no teste local. Para a equipe usar, voce paga um servidor Linux com 2 GB de memoria e um dominio

---

## 1. Abra o teste local

Com o Docker aberto, rode no terminal do Mac ou do Linux:

```bash
git clone https://github.com/usetuff/tuff.git
cd tuff
scripts/setup.sh --try
```

No fim, ele abre uma pagina no navegador para voce criar a conta. A parte do e-mail pode ser pulada no teste.

**No Windows:** A documentacao nao descreve esse caminho. O comando e um script de Linux e Mac, entao o jeito e tentar pelo WSL (Windows Subsystem for Linux).

## 2. Faca o teste

1. Crie o projeto **Lancamento** com tres tarefas
2. Em cada uma, escolha um responsavel, a **Data de inicio** e o **Prazo**. Sem as duas datas, a tarefa nao vira barra no cronograma
3. Mova um cartao para **Em andamento**
4. Abra a **Linha do tempo** e veja se a tarefa mudou de grupo
5. Escreva no chat do projeto e suba um arquivo

---

## O que conferir

- Da para achar a conversa e os arquivos sem abrir outro app?
- O teste local so abre no seu computador. Para a equipe opinar, mostre a sua tela

## Notas importantes

- **Se der certo:** O Tuff importa tarefas do ClickUp. Antes de levar a equipe, leia o guia de hospedagem: ele pede um servidor Linux com 2 GB de memoria e um dominio
