"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { Card, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Icon } from "@/components/ui/Icon";

type Email = {
  id: string;
  from: string;
  subject: string;
  html: string;
  text: string;
  receivedAt: string;
  folder: "inbox" | "junkemail";
  account: string;
  read: boolean;
};

type AccountEntry = {
  credential: string;
  label: string;
};

type BalanceInfo = {
  email: string;
  balance: number;
  vipLevel: number;
  vipName: string;
};

const STORAGE_KEY = "hotmail007_config";
const EMAILS_KEY = "hotmail007_emails";

function loadConfig(): { clientKey: string; accounts: AccountEntry[] } {
  if (typeof window === "undefined") return { clientKey: "", accounts: [] };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return { clientKey: "", accounts: [] };
}

function saveConfig(cfg: { clientKey: string; accounts: AccountEntry[] }) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(cfg));
}

function loadEmails(): Email[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(EMAILS_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return [];
}

function saveEmails(emails: Email[]) {
  localStorage.setItem(EMAILS_KEY, JSON.stringify(emails));
}

function emailId(e: { from: string; subject: string; receivedAt: string; folder: string; account: string }) {
  return `${e.account}|${e.folder}|${e.receivedAt}|${e.from}|${e.subject}`;
}

async function api(endpoint: string, params: Record<string, string>) {
  const sp = new URLSearchParams({ endpoint, ...params });
  const res = await fetch(`/api/hotmail007?${sp.toString()}`);
  return res.json();
}

export function EmailPanel() {
  const [clientKey, setClientKey] = useState("");
  const [accounts, setAccounts] = useState<AccountEntry[]>([]);
  const [connected, setConnected] = useState(false);
  const [balance, setBalance] = useState<BalanceInfo | null>(null);
  const [emails, setEmails] = useState<Email[]>([]);
  const [selectedEmail, setSelectedEmail] = useState<Email | null>(null);
  const [activeFolder, setActiveFolder] = useState<"all" | "inbox" | "junkemail">("all");
  const [search, setSearch] = useState("");
  const [polling, setPolling] = useState(false);
  const [lastPoll, setLastPoll] = useState<Date | null>(null);
  const [error, setError] = useState("");
  const [newAccountCred, setNewAccountCred] = useState("");
  const [newAccountLabel, setNewAccountLabel] = useState("");
  const [activeAccount, setActiveAccount] = useState<string>("all");
  const [pollInterval, setPollInterval] = useState(3);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const [showConfig, setShowConfig] = useState(false);

  useEffect(() => {
    const cfg = loadConfig();
    if (cfg.clientKey) {
      setClientKey(cfg.clientKey);
      setAccounts(cfg.accounts);
      setConnected(true);
    }
    setEmails(loadEmails());
  }, []);

  const fetchBalance = useCallback(async () => {
    if (!clientKey) return;
    try {
      const data = await api("/open/balance", { clientKey });
      if (data.success && data.data) setBalance(data.data);
    } catch {}
  }, [clientKey]);

  const fetchEmails = useCallback(async () => {
    if (!clientKey || accounts.length === 0) return;

    const folders: Array<"inbox" | "junkemail"> = ["inbox", "junkemail"];
    const newEmails: Email[] = [];

    for (const acc of accounts) {
      for (const folder of folders) {
        try {
          const data = await api("/open/mail/latest", {
            clientKey,
            account: acc.credential,
            folder,
          });
          if (data.success && data.data && data.data.from) {
            const email: Email = {
              id: emailId({ ...data.data, folder, account: acc.credential }),
              from: data.data.from,
              subject: data.data.subject || "(sem assunto)",
              html: data.data.html || "",
              text: data.data.text || "",
              receivedAt: data.data.receivedAt || new Date().toISOString(),
              folder,
              account: acc.credential,
              read: false,
            };
            newEmails.push(email);
          }
        } catch {}
      }
    }

    if (newEmails.length > 0) {
      setEmails((prev) => {
        const existingIds = new Set(prev.map((e) => e.id));
        const toAdd = newEmails.filter((e) => !existingIds.has(e.id));
        if (toAdd.length === 0) return prev;
        const updated = [...toAdd, ...prev];
        saveEmails(updated);
        return updated;
      });
    }
    setLastPoll(new Date());
  }, [clientKey, accounts]);

  const startPolling = useCallback(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    setPolling(true);
    fetchEmails();
    fetchBalance();
    intervalRef.current = setInterval(() => {
      fetchEmails();
    }, pollInterval * 1000);
  }, [fetchEmails, fetchBalance, pollInterval]);

  const stopPolling = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setPolling(false);
  }, []);

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  useEffect(() => {
    if (connected && accounts.length > 0 && clientKey) {
      startPolling();
    }
    return () => stopPolling();
  }, [connected, accounts.length, clientKey, startPolling, stopPolling]);

  const handleConnect = () => {
    if (!clientKey.trim()) {
      setError("Informe a Client Key");
      return;
    }
    saveConfig({ clientKey, accounts });
    setConnected(true);
    setError("");
  };

  const handleAddAccount = () => {
    if (!newAccountCred.trim()) return;
    const entry: AccountEntry = {
      credential: newAccountCred.trim(),
      label: newAccountLabel.trim() || newAccountCred.split(":")[0],
    };
    const updated = [...accounts, entry];
    setAccounts(updated);
    saveConfig({ clientKey, accounts: updated });
    setNewAccountCred("");
    setNewAccountLabel("");
  };

  const handleRemoveAccount = (idx: number) => {
    const updated = accounts.filter((_, i) => i !== idx);
    setAccounts(updated);
    saveConfig({ clientKey, accounts: updated });
  };

  const markAsRead = (id: string) => {
    setEmails((prev) => {
      const updated = prev.map((e) => (e.id === id ? { ...e, read: true } : e));
      saveEmails(updated);
      return updated;
    });
  };

  const handleDisconnect = () => {
    stopPolling();
    setConnected(false);
    setClientKey("");
    setAccounts([]);
    setBalance(null);
    localStorage.removeItem(STORAGE_KEY);
  };

  const clearEmails = () => {
    setEmails([]);
    setSelectedEmail(null);
    localStorage.removeItem(EMAILS_KEY);
  };

  const getAccountLabel = (cred: string) => {
    const acc = accounts.find((a) => a.credential === cred);
    return acc?.label || cred.split(":")[0];
  };

  const filteredEmails = emails.filter((e) => {
    if (activeFolder !== "all" && e.folder !== activeFolder) return false;
    if (activeAccount !== "all" && e.account !== activeAccount) return false;
    if (search) {
      const q = search.toLowerCase();
      return (
        e.from.toLowerCase().includes(q) ||
        e.subject.toLowerCase().includes(q) ||
        e.text.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const unreadCount = emails.filter((e) => !e.read).length;
  const inboxCount = emails.filter((e) => e.folder === "inbox").length;
  const junkCount = emails.filter((e) => e.folder === "junkemail").length;

  if (!connected) {
    return (
      <Card className="max-w-lg mx-auto mt-8">
        <CardTitle title="Conectar ao Hotmail007" hint="Insira sua API Key para começar" />
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Client Key (API Key)</label>
            <input
              type="password"
              value={clientKey}
              onChange={(e) => setClientKey(e.target.value)}
              placeholder="Sua client key do hotmail007.com"
              className="w-full rounded-xl border border-border bg-surface-muted px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand/40"
            />
          </div>
          {error && <p className="text-sm text-danger">{error}</p>}
          <Button onClick={handleConnect} className="w-full">Conectar</Button>
          <p className="text-xs text-muted text-center">
            A key fica salva apenas no seu navegador (localStorage)
          </p>
        </div>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card className="!p-4">
          <div className="flex items-center gap-2 text-muted text-xs font-medium mb-1">
            <Icon name="Wallet" size={14} />
            Saldo
          </div>
          <p className="text-lg font-semibold">
            {balance ? `$${balance.balance.toFixed(2)}` : "..."}
          </p>
          {balance?.vipName && (
            <Badge tone="accent" className="mt-1">{balance.vipName}</Badge>
          )}
        </Card>
        <Card className="!p-4">
          <div className="flex items-center gap-2 text-muted text-xs font-medium mb-1">
            <Icon name="Mail" size={14} />
            Total
          </div>
          <p className="text-lg font-semibold">{emails.length}</p>
        </Card>
        <Card className="!p-4">
          <div className="flex items-center gap-2 text-muted text-xs font-medium mb-1">
            <Icon name="Inbox" size={14} />
            Inbox
          </div>
          <p className="text-lg font-semibold">{inboxCount}</p>
        </Card>
        <Card className="!p-4">
          <div className="flex items-center gap-2 text-muted text-xs font-medium mb-1">
            <Icon name="AlertTriangle" size={14} />
            Junk
          </div>
          <p className="text-lg font-semibold">{junkCount}</p>
        </Card>
      </div>

      {/* Controls */}
      <Card className="!p-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5">
            <span className={`w-2 h-2 rounded-full ${polling ? "bg-green-500 animate-pulse" : "bg-red-400"}`} />
            <span className="text-xs text-muted">
              {polling ? `Polling a cada ${pollInterval}s` : "Parado"}
            </span>
          </div>
          {lastPoll && (
            <span className="text-xs text-muted">
              Atualizado: {lastPoll.toLocaleTimeString("pt-BR")}
            </span>
          )}
          <div className="flex-1" />
          {unreadCount > 0 && (
            <Badge tone="brand">{unreadCount} novo(s)</Badge>
          )}
          <Button
            size="sm"
            variant={polling ? "danger" : "primary"}
            onClick={polling ? stopPolling : startPolling}
          >
            <Icon name={polling ? "Pause" : "Play"} size={14} />
            {polling ? "Parar" : "Iniciar"}
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setShowConfig(!showConfig)}>
            <Icon name="Settings" size={14} />
          </Button>
        </div>
      </Card>

      {/* Config Panel */}
      {showConfig && (
        <Card>
          <CardTitle title="Configurações" />
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Intervalo de polling (segundos)</label>
              <div className="flex gap-2">
                {[1, 3, 5, 10].map((s) => (
                  <Button
                    key={s}
                    size="sm"
                    variant={pollInterval === s ? "primary" : "outline"}
                    onClick={() => {
                      setPollInterval(s);
                      if (polling) {
                        stopPolling();
                        setTimeout(() => startPolling(), 100);
                      }
                    }}
                  >
                    {s}s
                  </Button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Adicionar conta</label>
              <p className="text-xs text-muted mb-2">
                Formato: email:password:refreshToken:clientId
              </p>
              <input
                value={newAccountLabel}
                onChange={(e) => setNewAccountLabel(e.target.value)}
                placeholder="Nome/label da conta (opcional)"
                className="w-full rounded-xl border border-border bg-surface-muted px-4 py-2 text-sm mb-2 focus:outline-none focus:ring-2 focus:ring-brand/40"
              />
              <div className="flex gap-2">
                <input
                  value={newAccountCred}
                  onChange={(e) => setNewAccountCred(e.target.value)}
                  placeholder="email:password:refreshToken:clientId"
                  className="flex-1 rounded-xl border border-border bg-surface-muted px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand/40"
                />
                <Button size="sm" onClick={handleAddAccount}>
                  <Icon name="Plus" size={14} />
                </Button>
              </div>
            </div>
            {accounts.length > 0 && (
              <div>
                <label className="block text-sm font-medium mb-2">Contas cadastradas</label>
                <div className="space-y-1.5">
                  {accounts.map((acc, i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between gap-2 rounded-lg bg-surface-muted px-3 py-2"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium truncate">{acc.label}</p>
                        <p className="text-xs text-muted truncate">{acc.credential.split(":")[0]}</p>
                      </div>
                      <button
                        onClick={() => handleRemoveAccount(i)}
                        className="text-danger hover:text-danger/80 shrink-0"
                      >
                        <Icon name="Trash2" size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
            <div className="flex gap-2 pt-2 border-t border-border">
              <Button size="sm" variant="ghost" onClick={clearEmails}>
                <Icon name="Trash" size={14} />
                Limpar emails
              </Button>
              <Button size="sm" variant="danger" onClick={handleDisconnect}>
                <Icon name="LogOut" size={14} />
                Desconectar
              </Button>
            </div>
          </div>
        </Card>
      )}

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Email List */}
        <div className="lg:col-span-1 space-y-3">
          {/* Filters */}
          <Card className="!p-3 space-y-2">
            <div className="relative">
              <Icon name="Search" size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar por remetente, assunto..."
                className="w-full rounded-lg border border-border bg-surface-muted pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand/40"
              />
            </div>
            <div className="flex gap-1">
              {(["all", "inbox", "junkemail"] as const).map((f) => (
                <button
                  key={f}
                  onClick={() => setActiveFolder(f)}
                  className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
                    activeFolder === f
                      ? "bg-brand-soft text-brand-strong"
                      : "text-muted hover:bg-surface-muted"
                  }`}
                >
                  {f === "all" ? "Todos" : f === "inbox" ? "Inbox" : "Junk"}
                </button>
              ))}
            </div>
            {accounts.length > 1 && (
              <select
                value={activeAccount}
                onChange={(e) => setActiveAccount(e.target.value)}
                className="w-full rounded-lg border border-border bg-surface-muted px-3 py-1.5 text-xs focus:outline-none"
              >
                <option value="all">Todas as contas</option>
                {accounts.map((acc, i) => (
                  <option key={i} value={acc.credential}>
                    {acc.label}
                  </option>
                ))}
              </select>
            )}
          </Card>

          {/* Email Items */}
          <div className="space-y-1 max-h-[60vh] overflow-y-auto pr-1">
            {filteredEmails.length === 0 ? (
              <Card className="!p-8 text-center">
                <Icon name="Inbox" size={32} className="mx-auto text-muted mb-2" />
                <p className="text-sm text-muted">
                  {accounts.length === 0
                    ? "Adicione uma conta nas configurações"
                    : "Nenhum email encontrado"}
                </p>
              </Card>
            ) : (
              filteredEmails.map((email) => (
                <button
                  key={email.id}
                  onClick={() => {
                    setSelectedEmail(email);
                    markAsRead(email.id);
                  }}
                  className={`w-full text-left rounded-xl border p-3 transition-colors ${
                    selectedEmail?.id === email.id
                      ? "border-brand bg-brand-soft/50"
                      : email.read
                      ? "border-border bg-surface hover:bg-surface-muted"
                      : "border-brand/30 bg-brand-soft/20 hover:bg-brand-soft/40"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        {!email.read && (
                          <span className="w-1.5 h-1.5 rounded-full bg-brand shrink-0" />
                        )}
                        <p className={`text-sm truncate ${!email.read ? "font-semibold" : ""}`}>
                          {email.from}
                        </p>
                      </div>
                      <p className="text-sm text-foreground/80 truncate mt-0.5">
                        {email.subject}
                      </p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-[10px] text-muted">
                          {new Date(email.receivedAt).toLocaleString("pt-BR", {
                            day: "2-digit",
                            month: "2-digit",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                        <Badge
                          tone={email.folder === "inbox" ? "brand" : "warning"}
                          className="!text-[10px] !px-1.5 !py-0"
                        >
                          {email.folder === "inbox" ? "Inbox" : "Junk"}
                        </Badge>
                        {accounts.length > 1 && (
                          <span className="text-[10px] text-muted truncate">
                            {getAccountLabel(email.account)}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>

        {/* Email Detail */}
        <div className="lg:col-span-2">
          {selectedEmail ? (
            <Card className="h-full">
              <div className="flex items-start justify-between gap-3 mb-4">
                <div className="min-w-0">
                  <h3 className="text-base font-semibold">{selectedEmail.subject}</h3>
                  <div className="flex items-center gap-2 mt-1">
                    <p className="text-sm text-muted">De: {selectedEmail.from}</p>
                    <Badge
                      tone={selectedEmail.folder === "inbox" ? "brand" : "warning"}
                    >
                      {selectedEmail.folder === "inbox" ? "Inbox" : "Junk"}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted mt-0.5">
                    Recebido: {new Date(selectedEmail.receivedAt).toLocaleString("pt-BR")}
                  </p>
                  {accounts.length > 1 && (
                    <p className="text-xs text-muted">
                      Conta: {getAccountLabel(selectedEmail.account)}
                    </p>
                  )}
                </div>
                <button
                  onClick={() => setSelectedEmail(null)}
                  className="text-muted hover:text-foreground"
                >
                  <Icon name="X" size={18} />
                </button>
              </div>
              <div className="border-t border-border pt-4">
                {selectedEmail.html ? (
                  <iframe
                    srcDoc={selectedEmail.html}
                    className="w-full min-h-[400px] rounded-lg border border-border bg-white"
                    sandbox="allow-same-origin"
                    title="Email content"
                  />
                ) : (
                  <div className="whitespace-pre-wrap text-sm text-foreground/90 bg-surface-muted rounded-lg p-4">
                    {selectedEmail.text || "(sem conteúdo)"}
                  </div>
                )}
              </div>
            </Card>
          ) : (
            <Card className="h-full flex items-center justify-center min-h-[300px]">
              <div className="text-center">
                <Icon name="MailOpen" size={40} className="mx-auto text-muted mb-3" />
                <p className="text-sm text-muted">Selecione um email para visualizar</p>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
