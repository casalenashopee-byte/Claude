# FewChat

**Substitui:** ManyChat
**O que faz:** Envia uma mensagem quando alguem comenta uma palavra-chave na sua publicacao do Instagram
**Projeto oficial:** https://github.com/jasonc00person/fewchat

---

## Requisitos

- Conta profissional do Instagram ligada a uma Pagina do Facebook
- Conta na Cloudflare
- Um app registrado na Meta
- Node.js 22 ou mais novo e Git
- O projeto pede para separar uns 45 minutos

**Custo a parte:** ~US$ 5 por mes (plano Workers Paid da Cloudflare). Instalar e testar e gratis

---

## 1. Instale

Abra o terminal (no Windows, o PowerShell) e rode um comando por vez. A instalacao faz tres perguntas e cria o arquivo **MY-SETUP.md**, com cada clique que falta no site da Meta.

```bash
git clone https://github.com/jasonc00person/fewchat.git
cd fewchat
npm run setup
```

**Variacao com Claude Code:**
```
Na pasta fewchat, no Claude Code:

Leia o README deste projeto e faca a instalacao comigo, passo a passo, em portugues.
Explique cada etapa antes de rodar. Quando precisar de um clique meu na Cloudflare
ou na Meta, pare e me diga onde clicar.
Meu Instagram: [seu @]
```

## 2. Faca o teste

1. No painel, abra **Automation** e clique em **New Automation**
2. Escolha o modelo **Comment keyword → DM link** e uma publicacao de teste
3. Defina **CLONES** como palavra-chave e escreva a DM com o link do material
4. Clique em **Publish**
5. Com outra conta, comente "oi". Nada deve chegar
6. Com a mesma conta, comente "CLONES". A DM deve chegar na caixa de entrada

---

## Notas importantes

- **Ordem do teste:** Cada pessoa recebe a automacao uma vez so. Se voce comentar CLONES primeiro, o teste do "oi" nao prova nada
- **Palavra inteira:** "clone", sem o S, nao aciona. Se quiser aceitar as duas, cadastre as duas, separadas por virgula
- **Ja usa o ManyChat?** Nao deixe a mesma palavra ativa nas duas ferramentas
