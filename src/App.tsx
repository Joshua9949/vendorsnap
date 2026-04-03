import type { CSSProperties, FormEvent } from "react";
import { useMemo, useState } from "react";
import {
  ArrowRightLeft,
  Building2,
  CheckCircle2,
  ClipboardList,
  LoaderCircle,
  PackageCheck,
  ShieldCheck,
  Wallet,
} from "lucide-react";
import { appConfig } from "./appConfig";
import type { WalletDiagnostics } from "./lib/genlayer";
import { connectWallet, extractCaseId, getCase, getLatestCaseId, submitCase } from "./lib/genlayer";

type Decision = {
  headline: string;
  verdict: "APPROVE" | "REVIEW" | "REJECT";
  score: number;
  reasons: string[];
  next_action: string;
  proof_of_advantage: string;
  app: string;
  mode: string;
};

const contractAddress = import.meta.env.VITE_CONTRACT_ADDRESS as `0x${string}` | undefined;

function parseDecision(raw: unknown): Decision | null {
  if (typeof raw !== "string") {
    return null;
  }

  try {
    return JSON.parse(raw) as Decision;
  } catch {
    return null;
  }
}

function providerLabel(diagnostics: WalletDiagnostics | null) {
  return diagnostics?.providerLabel ?? "Waiting";
}

function verdictTone(result: Decision | null) {
  switch (result?.verdict) {
    case "APPROVE":
      return "bg-cyan-500 text-white";
    case "REJECT":
      return "bg-slate-900 text-white";
    default:
      return "bg-amber-300 text-black";
  }
}

export default function App() {
  const [client, setClient] = useState<any>(null);
  const [walletAddress, setWalletAddress] = useState<`0x${string}` | null>(null);
  const [walletDiagnostics, setWalletDiagnostics] = useState<WalletDiagnostics | null>(null);
  const [primaryInput, setPrimaryInput] = useState(appConfig.primaryPlaceholder);
  const [secondaryInput, setSecondaryInput] = useState(appConfig.secondaryPlaceholder);
  const [result, setResult] = useState<Decision | null>(null);
  const [status, setStatus] = useState("Connect your wallet to open the procurement comparison board.");
  const [isBusy, setIsBusy] = useState(false);

  const themeStyle = useMemo(
    () =>
      ({
        "--accent": appConfig.theme.accent,
        "--accent-soft": appConfig.theme.accentSoft,
        "--surface": appConfig.theme.surface,
        "--ink": appConfig.theme.ink,
      }) as CSSProperties,
    [],
  );

  async function onConnect() {
    try {
      setStatus("Checking wallet access and switching to Studionet...");
      const wallet = await connectWallet();
      setClient(wallet.client);
      setWalletAddress(wallet.walletAddress);
      setWalletDiagnostics(wallet.diagnostics);
      setStatus("Procurement wallet ready. You can compare the vendor package now.");

      if (contractAddress) {
        try {
          const latestCaseId = await getLatestCaseId(wallet.client, contractAddress, wallet.walletAddress);
          const raw = await getCase(wallet.client, contractAddress, Number(latestCaseId));
          const parsed = parseDecision(raw);
          if (parsed) {
            setResult(parsed);
          }
        } catch {
          // Fresh wallets can have no previous result.
        }
      }
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Wallet connection failed.");
    }
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!client || !walletAddress) {
      setStatus("Connect your wallet first.");
      return;
    }

    if (!contractAddress) {
      setStatus("Missing VITE_CONTRACT_ADDRESS. Deploy the contract first.");
      return;
    }

    try {
      setIsBusy(true);
      setStatus("Submitting vendor comparison to Studionet...");
      const receipt = await submitCase(client, contractAddress, primaryInput, secondaryInput);
      const caseId = extractCaseId(receipt);

      if (caseId === null) {
        throw new Error("Transaction landed but the case id was not readable from the receipt.");
      }

      setStatus("Consensus accepted. Reading the stored result...");
      const raw = await getCase(client, contractAddress, caseId);
      const parsed = parseDecision(raw);

      if (!parsed) {
        throw new Error("The contract returned a result that could not be parsed.");
      }

      setResult(parsed);
      setStatus("Comparison decision stored onchain.");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Submission failed.");
    } finally {
      setIsBusy(false);
    }
  }

  return (
    <main
      style={themeStyle}
      className="min-h-screen bg-[linear-gradient(180deg,#eafcff_0%,#f6fdfe_100%)] px-4 py-6 text-[var(--ink)] sm:px-6"
    >
      <div className="mx-auto flex max-w-7xl flex-col gap-6">
        <section className="overflow-hidden rounded-[36px] border border-[#b7edf7] bg-white shadow-[0_30px_90px_rgba(8,145,178,0.1)]">
          <div className="border-b border-[#d8f3f8] bg-[linear-gradient(135deg,#ecfeff,#d8f7fb)] p-6 lg:p-8">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="max-w-4xl space-y-4">
                <div className="inline-flex items-center gap-2 rounded-full border border-[#9bd9e4] bg-white/80 px-3 py-1 text-xs uppercase tracking-[0.22em] text-[#0c697e]">
                  <PackageCheck className="h-4 w-4" />
                  Procurement comparison board
                </div>
                <div className="space-y-3">
                  <p className="text-sm uppercase tracking-[0.22em] text-[#0c697e]">Vendor scoring</p>
                  <h1 className="text-4xl font-semibold leading-tight text-[#0b2530] sm:text-6xl">{appConfig.name}</h1>
                  <p className="max-w-3xl text-lg text-[#24515d]">{appConfig.oneLiner}</p>
                  <p className="max-w-3xl text-sm leading-7 text-[#3d6b75]">{appConfig.pitch}</p>
                </div>
              </div>

              <div className="grid min-w-[280px] gap-3 sm:grid-cols-2">
                <div className="rounded-[26px] border border-[#b7edf7] bg-white px-4 py-4">
                  <p className="text-[11px] uppercase tracking-[0.18em] text-[#5e8d96]">Provider</p>
                  <p className="mt-2 text-sm font-medium text-[#13313a]">{providerLabel(walletDiagnostics)}</p>
                </div>
                <div className="rounded-[26px] border border-[#b7edf7] bg-white px-4 py-4">
                  <p className="text-[11px] uppercase tracking-[0.18em] text-[#5e8d96]">Chain</p>
                  <p className="mt-2 text-sm font-medium text-[#13313a]">{walletDiagnostics?.currentChainId ?? "Waiting for detection"}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="grid gap-0 lg:grid-cols-[1.08fr_0.92fr]">
            <div className="border-b border-[#d8f3f8] p-6 lg:border-b-0 lg:border-r lg:p-8">
              <div className="space-y-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm uppercase tracking-[0.18em] text-[#5e8d96]">Live compare</p>
                    <h2 className="mt-2 text-3xl font-semibold text-[#0b2530]">Buyer worksheet</h2>
                  </div>
                  <ArrowRightLeft className="h-5 w-5 text-[#0891b2]" />
                </div>

                <div className="grid gap-4 xl:grid-cols-[1.08fr_0.92fr]">
                  <div className="rounded-[30px] border border-[#cfeef4] bg-[#fbfeff] p-5">
                    <div className="mb-4 flex items-center justify-between">
                      <div>
                        <p className="text-[11px] uppercase tracking-[0.18em] text-[#5e8d96]">Vendor package</p>
                        <p className="mt-2 text-xl font-semibold text-[#10313a]">Proposal view</p>
                      </div>
                      <Building2 className="h-5 w-5 text-[#0891b2]" />
                    </div>

                    <div className="space-y-3">
                      {[
                        "14-day onboarding",
                        "SOC2 and 99.95% uptime",
                        "Shared Slack support",
                        "Usage-based pricing",
                      ].map(line => (
                        <div key={line} className="rounded-[22px] bg-[#ecfbfe] px-4 py-3 text-sm text-[#224f59]">
                          {line}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-[30px] border border-[#cfeef4] bg-[#0f2c35] p-5 text-white">
                    <div className="mb-4 flex items-center justify-between">
                      <div>
                        <p className="text-[11px] uppercase tracking-[0.18em] text-white/45">Sourcing brief</p>
                        <p className="mt-2 text-xl font-semibold">Must-haves</p>
                      </div>
                      <ClipboardList className="h-5 w-5 text-[#79e7ff]" />
                    </div>

                    <div className="space-y-3">
                      {[
                        { label: "Sub-30 day launch", hit: true },
                        { label: "Fixed annual budget option", hit: false },
                        { label: "Audit logs", hit: true },
                        { label: "Multi-region hosting", hit: false },
                      ].map(item => (
                        <div key={item.label} className="flex items-center justify-between rounded-[22px] border border-white/10 bg-white/5 px-4 py-3 text-sm">
                          <span>{item.label}</span>
                          <span className={`rounded-full px-3 py-1 text-xs uppercase tracking-[0.16em] ${item.hit ? "bg-[#79e7ff] text-[#06242b]" : "bg-white/10 text-white/65"}`}>
                            {item.hit ? "Match" : "Gap"}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="rounded-[30px] border border-[#cfeef4] bg-white p-5">
                  <div className="mb-4 flex items-center justify-between">
                    <div>
                      <p className="text-[11px] uppercase tracking-[0.18em] text-[#5e8d96]">Coverage map</p>
                      <p className="mt-2 text-xl font-semibold text-[#10313a]">Requirement alignment</p>
                    </div>
                    <ShieldCheck className="h-5 w-5 text-[#0891b2]" />
                  </div>

                  <div className="grid gap-3 sm:grid-cols-4">
                    {[
                      { label: "Launch speed", value: 88 },
                      { label: "Security", value: 84 },
                      { label: "Budget fit", value: 52 },
                      { label: "Enterprise ops", value: 61 },
                    ].map(item => (
                      <div key={item.label} className="rounded-[22px] bg-[#f5fcfd] p-4">
                        <p className="text-[11px] uppercase tracking-[0.16em] text-[#5e8d96]">{item.label}</p>
                        <p className="mt-2 text-lg font-semibold text-[#10313a]">{item.value}/100</p>
                        <div className="mt-3 h-2 rounded-full bg-[#d9f4f8]">
                          <div className="h-2 rounded-full bg-[#0891b2]" style={{ width: `${item.value}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-[#fbfeff] p-6 lg:p-8">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <p className="text-sm uppercase tracking-[0.18em] text-[#5e8d96]">Wallet + write</p>
                  <Wallet className="h-5 w-5 text-[#0891b2]" />
                </div>

                <button
                  type="button"
                  onClick={onConnect}
                  className="flex w-full items-center justify-center gap-2 rounded-[24px] bg-[#0891b2] px-4 py-4 font-semibold text-white transition hover:translate-y-[-1px]"
                >
                  <Wallet className="h-4 w-4" />
                  {walletAddress ? "Buyer wallet connected" : "Connect wallet"}
                </button>

                <div className="rounded-[24px] border border-[#cfeef4] bg-white p-4 text-sm text-[#3d6b75]">
                  <p className="font-medium text-[#10313a]">Status</p>
                  <p className="mt-2 leading-6">{status}</p>
                </div>

                <div className="rounded-[24px] border border-[#cfeef4] bg-white p-4 text-sm text-[#3d6b75]">
                  <p className="font-medium text-[#10313a]">Contract</p>
                  <p className="mono mt-2 break-all text-xs text-[#587f88]">{contractAddress ?? "Deploy first"}</p>
                </div>

                {walletAddress ? (
                  <div className="rounded-[24px] border border-[#cfeef4] bg-white p-4 text-sm text-[#3d6b75]">
                    <p className="font-medium text-[#10313a]">Active wallet</p>
                    <p className="mono mt-2 break-all text-xs text-[#587f88]">{walletAddress}</p>
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        </section>

        <section className="grid gap-6 lg:grid-cols-[0.96fr_1.04fr]">
          <form
            onSubmit={onSubmit}
            className="space-y-5 rounded-[34px] border border-[#cfeef4] bg-white p-6 shadow-[0_20px_60px_rgba(8,145,178,0.08)]"
          >
            <div className="space-y-2">
              <p className="text-sm uppercase tracking-[0.18em] text-[#5e8d96]">Sourcing input</p>
              <h2 className="text-3xl font-semibold text-[#0b2530]">Load the package and brief</h2>
              <p className="text-sm leading-6 text-[#3d6b75]">{appConfig.task}</p>
            </div>

            <label className="block space-y-2">
              <span className="text-sm font-semibold text-[#10313a]">{appConfig.primaryLabel}</span>
              <textarea
                value={primaryInput}
                onChange={event => setPrimaryInput(event.target.value)}
                rows={10}
                className="w-full rounded-[26px] border border-[#cfeef4] bg-[#fbfeff] px-4 py-4 text-sm text-[#10313a] outline-none transition focus:border-[#0891b2]"
              />
            </label>

            <label className="block space-y-2">
              <span className="text-sm font-semibold text-[#10313a]">{appConfig.secondaryLabel}</span>
              <textarea
                value={secondaryInput}
                onChange={event => setSecondaryInput(event.target.value)}
                rows={8}
                className="w-full rounded-[26px] border border-[#cfeef4] bg-[#fbfeff] px-4 py-4 text-sm text-[#10313a] outline-none transition focus:border-[#0891b2]"
              />
            </label>

            <button
              type="submit"
              disabled={isBusy}
              className="flex w-full items-center justify-center gap-2 rounded-[26px] bg-[#0f2c35] px-4 py-4 text-base font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isBusy ? <LoaderCircle className="h-5 w-5 animate-spin" /> : <ArrowRightLeft className="h-5 w-5" />}
              {isBusy ? "Running consensus..." : "Write procurement decision"}
            </button>
          </form>

          <section className="rounded-[34px] border border-[#cfeef4] bg-white p-6 shadow-[0_20px_60px_rgba(8,145,178,0.08)]">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm uppercase tracking-[0.18em] text-[#5e8d96]">Result board</p>
                <h2 className="mt-2 text-3xl font-semibold text-[#0b2530]">Latest vendor memo</h2>
              </div>
              {result ? (
                <span className={`rounded-full px-3 py-2 text-xs font-semibold uppercase tracking-[0.18em] ${verdictTone(result)}`}>
                  {result.verdict}
                </span>
              ) : null}
            </div>

            {result ? (
              <div className="mt-6 space-y-5">
                <div className="rounded-[28px] border border-[#cfeef4] bg-[#fbfeff] p-5">
                  <div className="flex flex-wrap items-center gap-3">
                    <p className="text-2xl font-semibold text-[#10313a]">{result.headline}</p>
                    <span className="rounded-full bg-[#0f2c35] px-3 py-1 text-xs uppercase tracking-[0.18em] text-white">
                      Score {result.score}/100
                    </span>
                  </div>
                  <p className="mt-3 text-sm leading-7 text-[#3d6b75]">{result.next_action}</p>
                </div>

                <div className="grid gap-3">
                  {result.reasons.map(reason => (
                    <div key={reason} className="rounded-[24px] border border-[#cfeef4] bg-white px-4 py-4 text-sm leading-6 text-[#224f59]">
                      {reason}
                    </div>
                  ))}
                </div>

                <div className="rounded-[28px] bg-[#0f2c35] p-5 text-white">
                  <p className="text-xs uppercase tracking-[0.18em] text-white/50">Why GenLayer</p>
                  <p className="mt-3 text-sm leading-7 text-white/78">{result.proof_of_advantage}</p>
                </div>
              </div>
            ) : (
              <div className="mt-6 grid gap-4">
                <div className="rounded-[28px] border border-dashed border-[#b7edf7] bg-[#fbfeff] p-5">
                  <p className="text-lg font-semibold text-[#10313a]">No memo stored yet</p>
                  <p className="mt-2 text-sm leading-6 text-[#3d6b75]">
                    Connect the buyer wallet, submit the proposal and sourcing brief, and the comparison memo will appear here.
                  </p>
                </div>

                <div className="grid gap-3 sm:grid-cols-3">
                  {[
                    { label: "Fit review", value: "Capabilities vs must-haves" },
                    { label: "Decision type", value: "Approve / review / reject" },
                    { label: "Stored proof", value: "Reasons + next step" },
                  ].map(item => (
                    <div key={item.label} className="rounded-[24px] border border-[#cfeef4] bg-white px-4 py-4">
                      <p className="text-[11px] uppercase tracking-[0.16em] text-[#5e8d96]">{item.label}</p>
                      <p className="mt-2 text-sm font-medium text-[#224f59]">{item.value}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>
        </section>
      </div>
    </main>
  );
}
