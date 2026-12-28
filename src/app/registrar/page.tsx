import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { RegisterForm } from "./RegisterForm";

export const metadata: Metadata = {
  title: "Criar conta grátis — VendaFácil",
  description:
    "Crie sua conta grátis no VendaFácil e comece a gerenciar vendas, estoque, financeiro e sua loja virtual em menos de 1 minuto.",
};

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ ref?: string }>;
}) {
  const { ref } = await searchParams;
  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-10 bg-background">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <span className="eyebrow">VendaFácil</span>
          <h1 className="mt-2 font-serif text-3xl font-medium">
            Criar sua conta
          </h1>
          <p className="mt-2 text-sm text-muted">
            Leva menos de um minuto — comece a vender hoje.
          </p>
        </div>

        <ul className="mb-6 space-y-2">
          {[
            "Dashboard completo de vendas e lucros",
            "Catálogo e loja virtual em minutos",
            "100% grátis — sem cartão de crédito",
          ].map((text) => (
            <li key={text} className="flex items-center gap-2 text-sm">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-soft text-brand">
                <Icon name="Check" size={13} />
              </span>
              {text}
            </li>
          ))}
        </ul>

        <RegisterForm refCode={ref} />

        <p className="mt-5 text-center text-xs text-muted">
          Junte-se a mais de 2.000 vendedores que já usam o VendaFácil
        </p>

        <p className="mt-4 text-center text-sm text-muted">
          Já tem conta?{" "}
          <Link href="/login" className="text-brand font-medium hover:underline">
            Entrar
          </Link>
        </p>
      </div>
    </div>
  );
}
