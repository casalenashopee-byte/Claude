# OpenClaw

**Substitui:** ChatGPT
**O que faz:** Roda no seu computador e aceita diferentes modelos de IA, locais ou de um provedor
**Projeto oficial:** https://github.com/openclaw/openclaw

---

## Requisitos

- Windows, Mac ou Linux
- Um modelo de IA (o menor recomendado pede 8 GB de memoria)

**Custo a parte:** o programa nao tem plano pago. O provedor do modelo pode cobrar pelo uso

---

## 1. Instale

**No Windows:** o caminho mais facil e o aplicativo Windows Hub. Se preferir o terminal:

```powershell
iwr -useb https://openclaw.ai/install.ps1 | iex
```

**No Mac:**

```bash
curl -fsSL https://openclaw.ai/install.sh | bash
```

O assistente de instalacao abre sozinho. Escolha **Quick start** e o modelo. Depois, abra a conversa no navegador:

```bash
openclaw dashboard
```

## 2. Escolha o modelo

Com um modelo local, o texto nao vai para um provedor de IA. Com um provedor externo, confira antes o preco e o uso dos dados.

## 3. Faca o teste

Comece com notas ficticias, sem conectar contas de trabalho. Copie estas e use com o primeiro prompt deste guia:

```
Reuniao sobre o lancamento da loja.
A Ana disse que a pagina fica pronta na quinta.
Ficou decidido que o e-mail sai na sexta de manha. Ninguem disse quem escreve.
O Bruno sugeriu fazer uma live. Nao decidimos.
Faltam as fotos dos produtos.
```

---

## O que conferir

- O responsavel pelo e-mail deve sair como "a definir"
- A live deve aparecer como sugestao
- "Quinta" e "sexta" devem continuar assim, porque as notas nao tem data
- Se ele inventar um nome ou mudar um prazo, ajuste as instrucoes antes de delegar uma tarefa real

## Notas importantes

- **Cuidado:** Ele pode executar acoes no seu computador. Leia a pagina de seguranca antes de conectar e-mail, arquivos ou aplicativos de mensagem
