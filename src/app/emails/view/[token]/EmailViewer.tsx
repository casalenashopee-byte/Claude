"use client";

import { useState, useEffect, useCallback, useRef } from "react";

type EmailData = {
  folder: string;
  from?: string;
  subject?: string;
  text?: string;
  html?: string;
  receivedAt?: string;
};

type ViewResponse = {
  success: boolean;
  label: string;
  folder: string;
  data: EmailData[];
  error?: string;
};

export function EmailViewer({ token }: { token: string }) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [label, setLabel] = useState("");
  const [emails, setEmails] = useState<EmailData[]>([]);
  const [allEmails, setAllEmails] = useState<EmailData[]>([]);
  const [selected, setSelected] = useState<EmailData | null>(null);
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const fetchEmails = useCallback(async () => {
    try {
      const res = await fetch(`/api/hotmail007/view/${token}`);
      const data: ViewResponse = await res.json();
      if (!data.success) {
        setError(data.error || "Link inválido ou expirado");
        return;
      }
      setLabel(data.label);
      setEmails(data.data);
      setAllEmails((prev) => {
        const existingKeys = new Set(
          prev.map((e) => `${e.folder}|${e.receivedAt}|${e.from}|${e.subject}`)
        );
        const newOnes = data.data.filter(
          (e) => !existingKeys.has(`${e.folder}|${e.receivedAt}|${e.from}|${e.subject}`)
        );
        return newOnes.length > 0 ? [...newOnes, ...prev] : prev;
      });
      setLastUpdate(new Date());
    } catch {
      setError("Erro ao carregar emails");
    }
    setLoading(false);
  }, [token]);

  useEffect(() => {
    fetchEmails();
  }, [fetchEmails]);

  useEffect(() => {
    if (autoRefresh) {
      intervalRef.current = setInterval(fetchEmails, 5000);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [autoRefresh, fetchEmails]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8F7F4] flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-[#1F6F4A] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-sm text-gray-500">Carregando emails...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[#F8F7F4] flex items-center justify-center">
        <div className="bg-white rounded-2xl border border-gray-200 p-8 max-w-md text-center">
          <div className="w-12 h-12 rounded-full bg-red-50 flex items-center justify-center mx-auto mb-3">
            <svg className="w-6 h-6 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
          <h2 className="text-lg font-semibold text-gray-900 mb-1">Link inválido</h2>
          <p className="text-sm text-gray-500">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F7F4]">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-4 py-3">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-lg font-semibold text-gray-900">
              {label}
            </h1>
            <p className="text-xs text-gray-500">
              {allEmails.length} email(s) capturados
              {lastUpdate && (
                <> &middot; Atualizado: {lastUpdate.toLocaleTimeString("pt-BR")}</>
              )}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={autoRefresh}
                onChange={(e) => setAutoRefresh(e.target.checked)}
                className="w-4 h-4 rounded border-gray-300 text-[#1F6F4A] focus:ring-[#1F6F4A]"
              />
              <span className="text-xs text-gray-600">Auto-refresh 5s</span>
            </label>
            <div className={`w-2 h-2 rounded-full ${autoRefresh ? "bg-green-500 animate-pulse" : "bg-gray-400"}`} />
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-6xl mx-auto p-4">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Email List */}
          <div className="lg:col-span-1 space-y-2">
            {allEmails.length === 0 ? (
              <div className="bg-white rounded-2xl border border-gray-200 p-8 text-center">
                <svg className="w-10 h-10 mx-auto text-gray-300 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0l-2.5-2.5M4 13l2.5-2.5" />
                </svg>
                <p className="text-sm text-gray-500">Nenhum email recebido ainda</p>
                <p className="text-xs text-gray-400 mt-1">A página atualiza automaticamente</p>
              </div>
            ) : (
              allEmails.map((email, i) => (
                <button
                  key={`${email.folder}-${email.receivedAt}-${i}`}
                  onClick={() => setSelected(email)}
                  className={`w-full text-left rounded-xl border p-3 transition-colors ${
                    selected === email
                      ? "border-[#1F6F4A] bg-[#1F6F4A]/5"
                      : "border-gray-200 bg-white hover:bg-gray-50"
                  }`}
                >
                  <p className="text-sm font-medium text-gray-900 truncate">
                    {email.from || "Desconhecido"}
                  </p>
                  <p className="text-sm text-gray-600 truncate mt-0.5">
                    {email.subject || "(sem assunto)"}
                  </p>
                  <div className="flex items-center gap-2 mt-1">
                    {email.receivedAt && (
                      <span className="text-[10px] text-gray-400">
                        {new Date(email.receivedAt).toLocaleString("pt-BR", {
                          day: "2-digit",
                          month: "2-digit",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    )}
                    <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded ${
                      email.folder === "inbox"
                        ? "bg-[#1F6F4A]/10 text-[#1F6F4A]"
                        : "bg-amber-100 text-amber-700"
                    }`}>
                      {email.folder === "inbox" ? "Inbox" : "Junk"}
                    </span>
                  </div>
                </button>
              ))
            )}
          </div>

          {/* Email Detail */}
          <div className="lg:col-span-2">
            {selected ? (
              <div className="bg-white rounded-2xl border border-gray-200 p-5">
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div className="min-w-0">
                    <h3 className="text-base font-semibold text-gray-900">
                      {selected.subject || "(sem assunto)"}
                    </h3>
                    <p className="text-sm text-gray-500 mt-1">
                      De: {selected.from || "Desconhecido"}
                    </p>
                    {selected.receivedAt && (
                      <p className="text-xs text-gray-400 mt-0.5">
                        Recebido: {new Date(selected.receivedAt).toLocaleString("pt-BR")}
                      </p>
                    )}
                  </div>
                  <span className={`text-xs font-medium px-2 py-1 rounded-lg shrink-0 ${
                    selected.folder === "inbox"
                      ? "bg-[#1F6F4A]/10 text-[#1F6F4A]"
                      : "bg-amber-100 text-amber-700"
                  }`}>
                    {selected.folder === "inbox" ? "Inbox" : "Junk"}
                  </span>
                </div>
                <div className="border-t border-gray-200 pt-4">
                  {selected.html ? (
                    <iframe
                      srcDoc={selected.html}
                      className="w-full min-h-[400px] rounded-lg border border-gray-200 bg-white"
                      sandbox=""
                      title="Email content"
                    />
                  ) : (
                    <div className="whitespace-pre-wrap text-sm text-gray-700 bg-gray-50 rounded-lg p-4">
                      {selected.text || "(sem conteúdo)"}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-2xl border border-gray-200 p-8 flex items-center justify-center min-h-[300px]">
                <div className="text-center">
                  <svg className="w-10 h-10 mx-auto text-gray-300 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 19V5a2 2 0 012-2h14a2 2 0 012 2v14M3 19l6.75-4.5M21 19l-6.75-4.5M3 5l9 6 9-6" />
                  </svg>
                  <p className="text-sm text-gray-500">Selecione um email para visualizar</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="text-center py-4">
        <p className="text-xs text-gray-400">
          Visualizador de email &middot; Link permanente
        </p>
      </div>
    </div>
  );
}
