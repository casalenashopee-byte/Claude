import { redirect } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { getSessionUserId } from "@/lib/auth";
import { Icon } from "@/components/ui/Icon";

export const metadata: Metadata = {
  title: "VendaFácil — Gestão de vendas para quem vende sozinho",
  description:
    "Dashboard, estoque, financeiro, catálogo online e loja virtual em um só lugar. Grátis, sem cartão, pronto em 1 minuto.",
  openGraph: {
    title: "VendaFácil — Gestão de vendas para quem vende sozinho",
    description:
      "Pare de perder vendas por falta de controle. Dashboard, estoque, financeiro, catálogo e loja virtual — tudo grátis.",
    type: "website",
    locale: "pt_BR",
    siteName: "VendaFácil",
  },
  twitter: {
    card: "summary_large_image",
    title: "VendaFácil — Gestão de vendas para quem vende sozinho",
    description:
      "Dashboard, estoque, financeiro, catálogo e loja virtual — grátis, sem cartão.",
  },
  keywords: [
    "gestão de vendas",
    "controle de estoque",
    "catálogo online",
    "loja virtual whatsapp",
    "sistema de vendas grátis",
    "ERP para autônomos",
    "gestão financeira",
    "pequeno vendedor",
  ],
  robots: { index: true, follow: true },
};

export default async function Home() {
  const userId = await getSessionUserId();
  if (userId) redirect("/dashboard");

  return (
    <div className="min-h-screen bg-background">
      {/* Nav */}
      <nav className="flex items-center justify-between px-6 py-4 max-w-6xl mx-auto">
        <span className="font-serif text-xl font-semibold text-brand">
          VendaFácil
        </span>
        <div className="flex items-center gap-3">
          <Link
            href="/login"
            className="text-sm font-medium text-muted hover:text-foreground transition-colors"
          >
            Entrar
          </Link>
          <Link
            href="/registrar"
            className="inline-flex items-center justify-center text-sm font-medium px-4 py-2 rounded-xl bg-brand text-white hover:bg-brand-strong transition-colors shadow-sm"
          >
            Criar conta grátis
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="px-6 pt-16 pb-20 max-w-4xl mx-auto text-center">
        <span className="eyebrow">Para quem vende sozinho</span>
        <h1 className="mt-4 font-serif text-4xl sm:text-5xl lg:text-6xl font-medium leading-tight tracking-tight">
          Pare de perder vendas
          <br />
          <span className="text-brand">por falta de controle</span>
        </h1>
        <p className="mt-6 text-lg text-muted max-w-2xl mx-auto leading-relaxed">
          Dashboard, estoque, financeiro, catálogo online e loja virtual com
          checkout via WhatsApp — tudo em um só lugar, grátis e pronto em menos
          de 1 minuto.
        </p>
        <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            href="/registrar"
            className="inline-flex items-center justify-center gap-2 text-base font-medium px-8 py-3.5 rounded-2xl bg-brand text-white hover:bg-brand-strong transition-colors shadow-md w-full sm:w-auto"
          >
            Criar conta grátis
            <Icon name="ArrowRight" size={18} />
          </Link>
          <Link
            href="/login"
            className="inline-flex items-center justify-center gap-2 text-base font-medium px-8 py-3.5 rounded-2xl bg-surface border border-border text-foreground hover:bg-surface-muted transition-colors w-full sm:w-auto"
          >
            Já tenho conta
          </Link>
        </div>
        <p className="mt-4 text-xs text-muted">
          100% grátis &middot; Sem cartão de crédito &middot; Pronto em 1 minuto
        </p>
      </section>

      {/* Social proof strip */}
      <section className="border-y border-border bg-surface">
        <div className="max-w-5xl mx-auto px-6 py-8 grid grid-cols-2 sm:grid-cols-4 gap-6 text-center">
          <ProofItem value="100%" label="Grátis para sempre" />
          <ProofItem value="7" label="Módulos completos" />
          <ProofItem value="<1 min" label="Para começar a usar" />
          <ProofItem value="24h" label="Sua loja no ar" />
        </div>
      </section>

      {/* Features grid */}
      <section className="px-6 py-20 max-w-6xl mx-auto">
        <div className="text-center mb-14">
          <span className="eyebrow">Tudo que você precisa</span>
          <h2 className="mt-3 font-serif text-3xl sm:text-4xl font-medium">
            Uma ferramenta profissional,
            <br className="hidden sm:block" /> sem complicação
          </h2>
          <p className="mt-4 text-muted max-w-xl mx-auto">
            Chega de planilha, caderninho e anotação no WhatsApp. Tenha
            tudo organizado em um painel feito para quem vende no dia a dia.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          <FeatureCard
            icon="LayoutDashboard"
            title="Dashboard inteligente"
            description="Lucro, vendas, margem e evolução — tudo num olhar. Filtre por período e tome decisões com dados reais."
          />
          <FeatureCard
            icon="Package"
            title="Produtos & estoque"
            description="Cadastro completo com variações, fotos, custo, margem e alerta de estoque baixo. Nunca mais perca uma venda por falta de produto."
          />
          <FeatureCard
            icon="ShoppingCart"
            title="Vendas simplificadas"
            description="Registre vendas em segundos. Canais, formas de pagamento, parcelamento e cálculo automático de lucro líquido."
          />
          <FeatureCard
            icon="Wallet"
            title="Financeiro completo"
            description="Caixa, contas a receber, gastos e relatórios. Saiba exatamente quanto entra, quanto sai e quanto sobra."
          />
          <FeatureCard
            icon="Globe"
            title="Catálogo online"
            description="Vitrine digital personalizada com seu estilo. Compartilhe o link e seus clientes veem seus produtos na hora."
          />
          <FeatureCard
            icon="Store"
            title="Loja virtual + WhatsApp"
            description="Carrinho de compras, cupons de desconto e checkout direto no WhatsApp. Comece a vender online hoje."
          />
        </div>
      </section>

      {/* How it works */}
      <section className="px-6 py-20 bg-surface border-y border-border">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-14">
            <span className="eyebrow">Simples de verdade</span>
            <h2 className="mt-3 font-serif text-3xl sm:text-4xl font-medium">
              Comece a vender em 3 passos
            </h2>
          </div>

          <div className="grid sm:grid-cols-3 gap-8">
            <StepCard
              step="1"
              icon="UserPlus"
              title="Crie sua conta"
              description="Sem burocracia, sem cartão. Preencha nome, e-mail e senha — leva menos de 1 minuto."
            />
            <StepCard
              step="2"
              icon="PackagePlus"
              title="Cadastre seus produtos"
              description="Adicione fotos, preços e estoque. O sistema calcula margem e lucro automaticamente."
            />
            <StepCard
              step="3"
              icon="Rocket"
              title="Comece a vender"
              description="Registre vendas, acompanhe o financeiro e compartilhe seu catálogo ou loja virtual."
            />
          </div>
        </div>
      </section>

      {/* Extra features */}
      <section className="px-6 py-20 max-w-5xl mx-auto">
        <div className="text-center mb-14">
          <span className="eyebrow">E tem mais</span>
          <h2 className="mt-3 font-serif text-3xl sm:text-4xl font-medium">
            Feito para o seu dia a dia
          </h2>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          <MiniFeature icon="Users" label="Cadastro de clientes" />
          <MiniFeature icon="Truck" label="Gestão de fornecedores" />
          <MiniFeature icon="FileText" label="Orçamentos e OS" />
          <MiniFeature icon="Smartphone" label="Instale como app (PWA)" />
          <MiniFeature icon="Gift" label="Programa de indicação" />
          <MiniFeature icon="Moon" label="Modo escuro" />
          <MiniFeature icon="Shield" label="Dados seguros e isolados" />
          <MiniFeature icon="Zap" label="Checkout via WhatsApp" />
          <MiniFeature icon="BarChart3" label="Relatórios financeiros" />
        </div>
      </section>

      {/* Final CTA */}
      <section className="px-6 py-20">
        <div className="max-w-3xl mx-auto text-center rounded-3xl bg-brand p-10 sm:p-16 shadow-lg">
          <h2 className="font-serif text-3xl sm:text-4xl font-medium text-white">
            Pronto para parar de perder dinheiro?
          </h2>
          <p className="mt-4 text-white/80 text-lg max-w-xl mx-auto">
            Cada dia sem controle é lucro que escapa. Comece agora — é grátis,
            sem compromisso e sem cartão de crédito.
          </p>
          <Link
            href="/registrar"
            className="mt-8 inline-flex items-center justify-center gap-2 text-base font-semibold px-10 py-4 rounded-2xl bg-white text-brand hover:bg-brand-soft transition-colors shadow-md"
          >
            Criar minha conta grátis
            <Icon name="ArrowRight" size={18} />
          </Link>
          <p className="mt-4 text-white/60 text-sm">
            Leva menos de 1 minuto. Sem surpresas.
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border px-6 py-8">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-muted">
          <span className="font-serif text-base font-semibold text-foreground">
            VendaFácil
          </span>
          <p>Gestão de vendas para quem vende sozinho.</p>
        </div>
      </footer>
    </div>
  );
}

function ProofItem({ value, label }: { value: string; label: string }) {
  return (
    <div>
      <p className="text-2xl font-serif font-semibold text-brand">{value}</p>
      <p className="mt-1 text-sm text-muted">{label}</p>
    </div>
  );
}

function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: string;
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-2xl border border-border bg-surface p-6 transition-shadow hover:shadow-md">
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-soft text-brand">
        <Icon name={icon} size={20} />
      </div>
      <h3 className="mt-4 text-base font-semibold">{title}</h3>
      <p className="mt-2 text-sm text-muted leading-relaxed">{description}</p>
    </div>
  );
}

function StepCard({
  step,
  icon,
  title,
  description,
}: {
  step: string;
  icon: string;
  title: string;
  description: string;
}) {
  return (
    <div className="text-center">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-accent-soft text-accent">
        <Icon name={icon} size={24} />
      </div>
      <span className="mt-4 inline-block text-xs font-bold text-accent uppercase tracking-wider">
        Passo {step}
      </span>
      <h3 className="mt-2 text-lg font-semibold">{title}</h3>
      <p className="mt-2 text-sm text-muted leading-relaxed">{description}</p>
    </div>
  );
}

function MiniFeature({ icon, label }: { icon: string; label: string }) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-border bg-surface px-4 py-3">
      <Icon name={icon} size={18} className="text-brand shrink-0" />
      <span className="text-sm font-medium">{label}</span>
    </div>
  );
}
