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

type StockProduct = {
  productId: number;
  productName: string;
  stock: number;
  price: number;
  description?: string;
};

type Order = {
  orderNo: string;
  productName: string;
  quantity: number;
  amount: number;
  status: number;
  createTime: string;
  accounts?: string[];
};

type OrderDetail = {
  orderNo: string;
  productName: string;
  quantity: number;
  amount: number;
  status: number;
  createTime: string;
  accounts: string[];
};

type MainTab = "emails" | "store" | "orders";

const STORAGE_KEY = "hotmail007_config";
const EMAILS_KEY = "hotmail007_emails";

const ORDER_STATUS: Record<number, { label: string; tone: "brand" | "accent" | "danger" | "warning" | "neutral" }> = {
  0: { label: "Pendente", tone: "neutral" },
  1: { label: "Processando", tone: "accent" },
  2: { label: "Concluído", tone: "brand" },
  3: { label: "Parcial", tone: "warning" },
  4: { label: "Falhou", tone: "danger" },
  5: { label: "Reembolsado", tone: "neutral" },
};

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

  const [mainTab, setMainTab] = useState<MainTab>("emails");
  const [stock, setStock] = useState<StockProduct[]>([]);
  const [stockLoading, setStockLoading] = useState(false);
  const [orders, setOrders] = useState<Order[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [ordersPage, setOrdersPage] = useState(1);
  const [buyingProductId, setBuyingProductId] = useState<number | null>(null);
  const [buyQuantity, setBuyQuantity] = useState(1);
  const [buyLoading, setBuyLoading] = useState(false);
  const [buyResult, setBuyResult] = useState<{ success: boolean; message: string; orderNo?: string } | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<OrderDetail | null>(null);
  const [orderDetailLoading, setOrderDetailLoading] = useState(false);
  const [addingFromOrder, setAddingFromOrder] = useState(false);

  const [emailLinks, setEmailLinks] = useState<Array<{
    id: string;
    token: string;
    label: string;
    folder: string;
    createdAt: string;
  }>>([]);
  const [linksLoading, setLinksLoading] = useState(false);
  const [linkCreating, setLinkCreating] = useState(false);
  const [linkAccountIdx, setLinkAccountIdx] = useState<number>(-1);
  const [linkFolder, setLinkFolder] = useState<string>("both");
  const [copiedToken, setCopiedToken] = useState<string | null>(null);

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

  const fetchStock = useCallback(async () => {
    if (!clientKey) return;
    setStockLoading(true);
    try {
      const data = await api("/open/stock", { clientKey });
      if (data.success && data.data) {
        setStock(Array.isArray(data.data) ? data.data : []);
      }
    } catch {}
    setStockLoading(false);
  }, [clientKey]);

  const fetchOrders = useCallback(async (page = 1) => {
    if (!clientKey) return;
    setOrdersLoading(true);
    try {
      const data = await api("/open/orders", {
        clientKey,
        pageNum: String(page),
        pageSize: "20",
      });
      if (data.success && data.data) {
        setOrders(Array.isArray(data.data) ? data.data : data.data.list || []);
      }
    } catch {}
    setOrdersLoading(false);
  }, [clientKey]);

  const fetchOrderDetail = useCallback(async (orderNo: string) => {
    if (!clientKey) return;
    setOrderDetailLoading(true);
    try {
      const data = await api("/open/order/detail", { clientKey, orderNo });
      if (data.success && data.data) {
        setSelectedOrder(data.data);
      }
    } catch {}
    setOrderDetailLoading(false);
  }, [clientKey]);

  const handleBuy = useCallback(async (productId: number) => {
    if (!clientKey || buyLoading) return;
    setBuyLoading(true);
    setBuyResult(null);
    try {
      const data = await api("/open/buy", {
        clientKey,
        productId: String(productId),
        quantity: String(buyQuantity),
      });
      if (data.success) {
        setBuyResult({
          success: true,
          message: `Compra realizada! Pedido: ${data.data?.orderNo || "processando"}`,
          orderNo: data.data?.orderNo,
        });
        fetchBalance();
        fetchStock();
        if (data.data?.orderNo) {
          setTimeout(() => fetchOrderDetail(data.data.orderNo), 2000);
        }
      } else {
        setBuyResult({
          success: false,
          message: data.message || data.error || "Falha na compra",
        });
      }
    } catch (e) {
      setBuyResult({ success: false, message: `Erro: ${String(e)}` });
    }
    setBuyLoading(false);
  }, [clientKey, buyQuantity, buyLoading, fetchBalance, fetchStock, fetchOrderDetail]);

  const addAccountsFromOrder = useCallback((orderAccounts: string[]) => {
    setAddingFromOrder(true);
    const newEntries: AccountEntry[] = [];
    for (const acc of orderAccounts) {
      const alreadyExists = accounts.some((a) => a.credential === acc);
      if (!alreadyExists) {
        newEntries.push({
          credential: acc,
          label: acc.split(":")[0],
        });
      }
    }
    if (newEntries.length > 0) {
      const updated = [...accounts, ...newEntries];
      setAccounts(updated);
      saveConfig({ clientKey, accounts: updated });
    }
    setTimeout(() => setAddingFromOrder(false), 1500);
  }, [accounts, clientKey]);

  const fetchLinks = useCallback(async () => {
    setLinksLoading(true);
    try {
      const res = await fetch("/api/hotmail007/links");
      const data = await res.json();
      if (data.success) setEmailLinks(data.data || []);
    } catch {}
    setLinksLoading(false);
  }, []);

  const createLink = useCallback(async () => {
    if (linkAccountIdx < 0 || !accounts[linkAccountIdx]) return;
    setLinkCreating(true);
    try {
      const acc = accounts[linkAccountIdx];
      const res = await fetch("/api/hotmail007/links", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clientKey,
          credential: acc.credential,
          label: acc.label,
          folder: linkFolder,
        }),
      });
      const data = await res.json();
      if (data.success) {
        fetchLinks();
        setLinkAccountIdx(-1);
      }
    } catch {}
    setLinkCreating(false);
  }, [linkAccountIdx, accounts, clientKey, linkFolder, fetchLinks]);

  const deleteLink = useCallback(async (id: string) => {
    try {
      await fetch("/api/hotmail007/links", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      setEmailLinks((prev) => prev.filter((l) => l.id !== id));
    } catch {}
  }, []);

  const copyLinkUrl = useCallback((token: string) => {
    const url = `${window.location.origin}/emails/view/${token}`;
    navigator.clipboard.writeText(url);
    setCopiedToken(token);
    setTimeout(() => setCopiedToken(null), 2000);
  }, []);

  useEffect(() => {
    if (connected && mainTab === "store") fetchStock();
    if (connected && mainTab === "orders") fetchOrders(ordersPage);
  }, [connected, mainTab, fetchStock, fetchOrders, ordersPage]);

  useEffect(() => {
    if (connected && showConfig) fetchLinks();
  }, [connected, showConfig, fetchLinks]);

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

      {/* Main Tabs */}
      <Card className="!p-0">
        <div className="flex border-b border-border">
          {([
            { key: "emails" as const, label: "E-mails", icon: "Mail" },
            { key: "store" as const, label: "Loja", icon: "ShoppingCart" },
            { key: "orders" as const, label: "Pedidos", icon: "Package" },
          ]).map((tab) => (
            <button
              key={tab.key}
              onClick={() => setMainTab(tab.key)}
              className={`flex items-center gap-1.5 px-5 py-3 text-sm font-medium transition-colors border-b-2 -mb-px ${
                mainTab === tab.key
                  ? "border-brand text-brand-strong"
                  : "border-transparent text-muted hover:text-foreground hover:bg-surface-muted"
              }`}
            >
              <Icon name={tab.icon} size={15} />
              {tab.label}
            </button>
          ))}
          <div className="flex-1" />
          <div className="flex items-center gap-2 px-3">
            {mainTab === "emails" && (
              <>
                <div className="flex items-center gap-1.5">
                  <span className={`w-2 h-2 rounded-full ${polling ? "bg-green-500 animate-pulse" : "bg-red-400"}`} />
                  <span className="text-xs text-muted">
                    {polling ? `${pollInterval}s` : "Off"}
                  </span>
                </div>
                {unreadCount > 0 && <Badge tone="brand">{unreadCount}</Badge>}
                <Button
                  size="sm"
                  variant={polling ? "danger" : "primary"}
                  onClick={polling ? stopPolling : startPolling}
                >
                  <Icon name={polling ? "Pause" : "Play"} size={14} />
                </Button>
              </>
            )}
            <Button size="sm" variant="ghost" onClick={() => setShowConfig(!showConfig)}>
              <Icon name="Settings" size={14} />
            </Button>
          </div>
        </div>

        <div className="p-4">
          {/* Config Panel */}
          {showConfig && (
            <Card className="mb-4 border-dashed">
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
                    <label className="block text-sm font-medium mb-2">
                      Contas cadastradas ({accounts.length})
                    </label>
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
                {/* Links Permanentes */}
                <div className="border-t border-border pt-4">
                  <label className="block text-sm font-semibold mb-1">
                    Links permanentes
                  </label>
                  <p className="text-xs text-muted mb-3">
                    Gere um link exclusivo para cada conta. Quem tiver o link vê os emails daquela conta, mesmo que você remova do painel.
                  </p>

                  {accounts.length > 0 && (
                    <div className="flex gap-2 mb-3 flex-wrap">
                      <select
                        value={linkAccountIdx}
                        onChange={(e) => setLinkAccountIdx(Number(e.target.value))}
                        className="flex-1 min-w-[180px] rounded-lg border border-border bg-surface-muted px-3 py-1.5 text-xs focus:outline-none"
                      >
                        <option value={-1}>Selecione uma conta...</option>
                        {accounts.map((acc, i) => (
                          <option key={i} value={i}>{acc.label}</option>
                        ))}
                      </select>
                      <select
                        value={linkFolder}
                        onChange={(e) => setLinkFolder(e.target.value)}
                        className="rounded-lg border border-border bg-surface-muted px-3 py-1.5 text-xs focus:outline-none"
                      >
                        <option value="both">Inbox + Junk</option>
                        <option value="inbox">Apenas Inbox</option>
                        <option value="junkemail">Apenas Junk</option>
                      </select>
                      <Button
                        size="sm"
                        onClick={createLink}
                        disabled={linkAccountIdx < 0 || linkCreating}
                      >
                        {linkCreating ? (
                          <Icon name="Loader2" size={14} className="animate-spin" />
                        ) : (
                          <Icon name="Link" size={14} />
                        )}
                        Gerar link
                      </Button>
                    </div>
                  )}

                  {linksLoading ? (
                    <p className="text-xs text-muted">Carregando links...</p>
                  ) : emailLinks.length > 0 ? (
                    <div className="space-y-1.5">
                      {emailLinks.map((link) => (
                        <div
                          key={link.id}
                          className="flex items-center justify-between gap-2 rounded-lg bg-surface-muted px-3 py-2"
                        >
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-medium truncate">{link.label}</p>
                            <p className="text-[10px] text-muted truncate font-mono">
                              /emails/view/{link.token.slice(0, 12)}...
                            </p>
                          </div>
                          <Badge tone="neutral" className="!text-[10px] shrink-0">
                            {link.folder === "both" ? "Ambos" : link.folder === "inbox" ? "Inbox" : "Junk"}
                          </Badge>
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              onClick={() => copyLinkUrl(link.token)}
                              className="text-muted hover:text-foreground p-1"
                              title="Copiar link"
                            >
                              <Icon
                                name={copiedToken === link.token ? "Check" : "Copy"}
                                size={14}
                              />
                            </button>
                            <button
                              onClick={() => deleteLink(link.id)}
                              className="text-danger hover:text-danger/80 p-1"
                              title="Excluir link"
                            >
                              <Icon name="Trash2" size={14} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-muted">Nenhum link criado ainda</p>
                  )}
                </div>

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

          {/* ========== EMAIL TAB ========== */}
          {mainTab === "emails" && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <div className="lg:col-span-1 space-y-3">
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
                          sandbox=""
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
          )}

          {/* ========== STORE TAB ========== */}
          {mainTab === "store" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-semibold">Produtos disponíveis</h3>
                  <p className="text-xs text-muted">Compre contas de email e elas serão adicionadas automaticamente</p>
                </div>
                <Button size="sm" variant="ghost" onClick={fetchStock}>
                  <Icon name="RefreshCw" size={14} />
                  Atualizar
                </Button>
              </div>

              {buyResult && (
                <div className={`rounded-xl p-3 text-sm ${
                  buyResult.success
                    ? "bg-brand-soft/50 text-brand-strong border border-brand/30"
                    : "bg-danger-soft text-danger border border-danger/30"
                }`}>
                  <div className="flex items-center gap-2">
                    <Icon name={buyResult.success ? "CheckCircle" : "XCircle"} size={16} />
                    <span>{buyResult.message}</span>
                  </div>
                  {buyResult.success && buyResult.orderNo && (
                    <button
                      onClick={() => {
                        setMainTab("orders");
                        fetchOrderDetail(buyResult.orderNo!);
                        setBuyResult(null);
                      }}
                      className="mt-2 text-xs underline hover:no-underline"
                    >
                      Ver pedido &rarr;
                    </button>
                  )}
                </div>
              )}

              {stockLoading ? (
                <Card className="!p-8 text-center">
                  <Icon name="Loader2" size={24} className="mx-auto text-muted mb-2 animate-spin" />
                  <p className="text-sm text-muted">Carregando produtos...</p>
                </Card>
              ) : stock.length === 0 ? (
                <Card className="!p-8 text-center">
                  <Icon name="Package" size={32} className="mx-auto text-muted mb-2" />
                  <p className="text-sm text-muted">Nenhum produto disponível no momento</p>
                </Card>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
                  {stock.map((product) => (
                    <Card key={product.productId} className="!p-4 flex flex-col">
                      <div className="flex-1">
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <h4 className="text-sm font-semibold">{product.productName}</h4>
                          <Badge tone={product.stock > 0 ? "brand" : "danger"}>
                            {product.stock > 0 ? `${product.stock} un.` : "Esgotado"}
                          </Badge>
                        </div>
                        {product.description && (
                          <p className="text-xs text-muted mb-3">{product.description}</p>
                        )}
                        <div className="flex items-baseline gap-1 mb-3">
                          <span className="text-lg font-bold text-brand-strong">
                            ${product.price.toFixed(2)}
                          </span>
                          <span className="text-xs text-muted">/ unidade</span>
                        </div>
                      </div>

                      {product.stock > 0 && (
                        <div className="space-y-2 pt-2 border-t border-border">
                          {buyingProductId === product.productId ? (
                            <>
                              <div className="flex items-center gap-2">
                                <label className="text-xs text-muted whitespace-nowrap">Qtd:</label>
                                <input
                                  type="number"
                                  min={1}
                                  max={product.stock}
                                  value={buyQuantity}
                                  onChange={(e) => setBuyQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                                  className="w-16 rounded-lg border border-border bg-surface-muted px-2 py-1 text-sm text-center focus:outline-none focus:ring-2 focus:ring-brand/40"
                                />
                                <span className="text-xs text-muted flex-1">
                                  = ${(product.price * buyQuantity).toFixed(2)}
                                </span>
                              </div>
                              <div className="flex gap-2">
                                <Button
                                  size="sm"
                                  className="flex-1"
                                  onClick={() => handleBuy(product.productId)}
                                  disabled={buyLoading}
                                >
                                  {buyLoading ? (
                                    <Icon name="Loader2" size={14} className="animate-spin" />
                                  ) : (
                                    <Icon name="CreditCard" size={14} />
                                  )}
                                  {buyLoading ? "Comprando..." : "Confirmar"}
                                </Button>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => {
                                    setBuyingProductId(null);
                                    setBuyQuantity(1);
                                  }}
                                >
                                  <Icon name="X" size={14} />
                                </Button>
                              </div>
                            </>
                          ) : (
                            <Button
                              size="sm"
                              variant="primary"
                              className="w-full"
                              onClick={() => {
                                setBuyingProductId(product.productId);
                                setBuyQuantity(1);
                                setBuyResult(null);
                              }}
                            >
                              <Icon name="ShoppingCart" size={14} />
                              Comprar
                            </Button>
                          )}
                        </div>
                      )}
                    </Card>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ========== ORDERS TAB ========== */}
          {mainTab === "orders" && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              {/* Orders List */}
              <div className="lg:col-span-1 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold">Histórico de pedidos</h3>
                  <Button size="sm" variant="ghost" onClick={() => fetchOrders(ordersPage)}>
                    <Icon name="RefreshCw" size={14} />
                  </Button>
                </div>

                {ordersLoading ? (
                  <Card className="!p-8 text-center">
                    <Icon name="Loader2" size={24} className="mx-auto text-muted mb-2 animate-spin" />
                    <p className="text-sm text-muted">Carregando pedidos...</p>
                  </Card>
                ) : orders.length === 0 ? (
                  <Card className="!p-8 text-center">
                    <Icon name="Package" size={32} className="mx-auto text-muted mb-2" />
                    <p className="text-sm text-muted">Nenhum pedido encontrado</p>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="mt-2"
                      onClick={() => setMainTab("store")}
                    >
                      Ir para a Loja
                    </Button>
                  </Card>
                ) : (
                  <div className="space-y-1.5 max-h-[60vh] overflow-y-auto pr-1">
                    {orders.map((order) => {
                      const st = ORDER_STATUS[order.status] || ORDER_STATUS[0];
                      return (
                        <button
                          key={order.orderNo}
                          onClick={() => fetchOrderDetail(order.orderNo)}
                          className={`w-full text-left rounded-xl border p-3 transition-colors ${
                            selectedOrder?.orderNo === order.orderNo
                              ? "border-brand bg-brand-soft/50"
                              : "border-border bg-surface hover:bg-surface-muted"
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0 flex-1">
                              <p className="text-sm font-medium truncate">{order.productName}</p>
                              <div className="flex items-center gap-2 mt-1">
                                <span className="text-xs text-muted">
                                  {order.quantity}x &middot; ${order.amount?.toFixed(2)}
                                </span>
                                <Badge tone={st.tone} className="!text-[10px] !px-1.5 !py-0">
                                  {st.label}
                                </Badge>
                              </div>
                              <span className="text-[10px] text-muted">
                                {new Date(order.createTime).toLocaleString("pt-BR")}
                              </span>
                            </div>
                            <Icon name="ChevronRight" size={14} className="text-muted mt-1" />
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}

                <div className="flex items-center justify-center gap-2">
                  <Button
                    size="sm"
                    variant="ghost"
                    disabled={ordersPage <= 1}
                    onClick={() => setOrdersPage((p) => Math.max(1, p - 1))}
                  >
                    <Icon name="ChevronLeft" size={14} />
                  </Button>
                  <span className="text-xs text-muted">Página {ordersPage}</span>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setOrdersPage((p) => p + 1)}
                    disabled={orders.length < 20}
                  >
                    <Icon name="ChevronRight" size={14} />
                  </Button>
                </div>
              </div>

              {/* Order Detail */}
              <div className="lg:col-span-2">
                {orderDetailLoading ? (
                  <Card className="h-full flex items-center justify-center min-h-[300px]">
                    <Icon name="Loader2" size={32} className="text-muted animate-spin" />
                  </Card>
                ) : selectedOrder ? (
                  <Card className="h-full">
                    <div className="flex items-start justify-between gap-3 mb-4">
                      <div>
                        <h3 className="text-base font-semibold">{selectedOrder.productName}</h3>
                        <p className="text-xs text-muted mt-0.5">Pedido: {selectedOrder.orderNo}</p>
                      </div>
                      <Badge tone={(ORDER_STATUS[selectedOrder.status] || ORDER_STATUS[0]).tone}>
                        {(ORDER_STATUS[selectedOrder.status] || ORDER_STATUS[0]).label}
                      </Badge>
                    </div>

                    <div className="grid grid-cols-3 gap-3 mb-4">
                      <div className="rounded-lg bg-surface-muted p-3">
                        <p className="text-xs text-muted mb-0.5">Quantidade</p>
                        <p className="text-sm font-semibold">{selectedOrder.quantity}</p>
                      </div>
                      <div className="rounded-lg bg-surface-muted p-3">
                        <p className="text-xs text-muted mb-0.5">Total</p>
                        <p className="text-sm font-semibold">${selectedOrder.amount?.toFixed(2)}</p>
                      </div>
                      <div className="rounded-lg bg-surface-muted p-3">
                        <p className="text-xs text-muted mb-0.5">Data</p>
                        <p className="text-sm font-semibold">
                          {new Date(selectedOrder.createTime).toLocaleDateString("pt-BR")}
                        </p>
                      </div>
                    </div>

                    {selectedOrder.accounts && selectedOrder.accounts.length > 0 && (
                      <div className="border-t border-border pt-4">
                        <div className="flex items-center justify-between mb-3">
                          <h4 className="text-sm font-semibold">
                            Contas recebidas ({selectedOrder.accounts.length})
                          </h4>
                          <Button
                            size="sm"
                            variant="primary"
                            onClick={() => addAccountsFromOrder(selectedOrder.accounts)}
                            disabled={addingFromOrder}
                          >
                            {addingFromOrder ? (
                              <>
                                <Icon name="Check" size={14} />
                                Adicionadas!
                              </>
                            ) : (
                              <>
                                <Icon name="UserPlus" size={14} />
                                Adicionar todas ao painel
                              </>
                            )}
                          </Button>
                        </div>
                        <div className="space-y-1.5 max-h-[40vh] overflow-y-auto">
                          {selectedOrder.accounts.map((acc, i) => {
                            const email = acc.split(":")[0];
                            const isAdded = accounts.some((a) => a.credential === acc);
                            return (
                              <div
                                key={i}
                                className="flex items-center justify-between gap-2 rounded-lg bg-surface-muted px-3 py-2"
                              >
                                <div className="min-w-0 flex-1">
                                  <p className="text-sm font-medium truncate">{email}</p>
                                  <p className="text-[10px] text-muted truncate font-mono">{acc}</p>
                                </div>
                                <div className="flex items-center gap-1.5 shrink-0">
                                  {isAdded ? (
                                    <Badge tone="brand" className="!text-[10px]">
                                      <Icon name="Check" size={10} />
                                      Adicionada
                                    </Badge>
                                  ) : (
                                    <Button
                                      size="sm"
                                      variant="ghost"
                                      onClick={() => {
                                        const entry: AccountEntry = { credential: acc, label: email };
                                        const updated = [...accounts, entry];
                                        setAccounts(updated);
                                        saveConfig({ clientKey, accounts: updated });
                                      }}
                                    >
                                      <Icon name="Plus" size={12} />
                                    </Button>
                                  )}
                                  <button
                                    onClick={() => navigator.clipboard.writeText(acc)}
                                    className="text-muted hover:text-foreground"
                                    title="Copiar credencial"
                                  >
                                    <Icon name="Copy" size={14} />
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {(!selectedOrder.accounts || selectedOrder.accounts.length === 0) &&
                      selectedOrder.status < 2 && (
                      <div className="border-t border-border pt-4 text-center">
                        <Icon name="Clock" size={24} className="mx-auto text-muted mb-2" />
                        <p className="text-sm text-muted">
                          Aguardando processamento...
                        </p>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="mt-2"
                          onClick={() => fetchOrderDetail(selectedOrder.orderNo)}
                        >
                          <Icon name="RefreshCw" size={14} />
                          Verificar novamente
                        </Button>
                      </div>
                    )}
                  </Card>
                ) : (
                  <Card className="h-full flex items-center justify-center min-h-[300px]">
                    <div className="text-center">
                      <Icon name="Package" size={40} className="mx-auto text-muted mb-3" />
                      <p className="text-sm text-muted">Selecione um pedido para ver os detalhes</p>
                    </div>
                  </Card>
                )}
              </div>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}
