import { useState, useEffect } from "react";
import { rpc as StellarRpc } from "@stellar/stellar-sdk";
import { CONTRACT_ID, SOROBAN_RPC_URL, STELLAR_EXPERT_TX } from "@/lib/constants";

const server = new StellarRpc.Server(SOROBAN_RPC_URL, { allowHttp: false });

interface ActivityEvent {
  id: string;
  type: string;
  timestamp: string;
  details: string;
  txHash?: string;
}

function parseEventName(val: any): string {
  if (val?.switch()?.name === "Symbol" && val?.sym()) {
    return val.sym();
  }
  return "unknown";
}

function parseEventValue(val: any): string {
  if (!val) return "";
  if (val.switch()?.name === "Address" && val.address()) {
    const addr = val.address();
    return `${addr.slice(0, 8)}...${addr.slice(-4)}`;
  }
  if (val.switch()?.name === "U64" || val.switch()?.name === "I64") {
    return val.u64?.()?.toString() || val.i64?.()?.toString() || "";
  }
  if (val.switch()?.name === "I128") {
    const parts = val.i128();
    return parts ? parts.toString() : "";
  }
  if (val.switch()?.name === "U32") {
    return val.u32()?.toString() || "";
  }
  if (val.switch()?.name === "Bool") {
    return val.bool()?.toString() || "";
  }
  return "";
}

function formatEventName(symbol: string): { label: string; color: string; icon: string } {
  switch (symbol) {
    case "init": return { label: "Protocol Initialized", color: "text-purple-600 bg-purple-50", icon: "P" };
    case "new_grp": return { label: "Group Created", color: "text-blue-600 bg-blue-50", icon: "G" };
    case "contrib": return { label: "Contribution", color: "text-green-600 bg-green-50", icon: "C" };
    case "loan_req": return { label: "Loan Requested", color: "text-yellow-600 bg-yellow-50", icon: "L" };
    case "vouch": return { label: "Vouch Recorded", color: "text-orange-600 bg-orange-50", icon: "V" };
    case "disbursed": return { label: "Loan Disbursed", color: "text-emerald-600 bg-emerald-50", icon: "D" };
    case "repaid": return { label: "Loan Repaid", color: "text-green-600 bg-green-50", icon: "R" };
    case "default": return { label: "Loan Defaulted", color: "text-red-600 bg-red-50", icon: "X" };
    default: return { label: symbol, color: "text-gray-600 bg-gray-50", icon: "?" };
  }
}

export default function ActivityFeed({ compact = false }: { compact?: boolean }) {
  const [events, setEvents] = useState<ActivityEvent[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadEvents();
    const interval = setInterval(loadEvents, 15000);
    return () => clearInterval(interval);
  }, []);

  const loadEvents = async () => {
    try {
      const response = await server.getEvents({
        filters: [
          {
            type: "contract",
            contractIds: [CONTRACT_ID],
          },
        ],
        startLedger: 0,
        limit: 20,
      });

      const parsed: ActivityEvent[] = response.events.map((event: any, idx: number) => {
        const topics = event.topic || [];
        const eventName = topics.length > 0 ? parseEventName(topics[0]) : "unknown";

        const val = event.value;
        const details = val ? parseEventValue(val) : "";

        const txHash = event.txHash || "";

        return {
          id: `${event.ledger}-${idx}`,
          type: eventName,
          timestamp: event.ledgerClosedAt || "",
          details,
          txHash,
        };
      }).reverse();

      setEvents(parsed);
    } catch (e) {
      console.error("Failed to load events:", e);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        <div className="animate-pulse space-y-3">
          <div className="h-4 bg-gray-200 rounded w-1/3"></div>
          <div className="h-3 bg-gray-100 rounded w-full"></div>
          <div className="h-3 bg-gray-100 rounded w-3/4"></div>
        </div>
      </div>
    );
  }

  if (events.length === 0) {
    return (
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        <h2 className="text-lg font-bold text-slate-900 mb-3">Activity Feed</h2>
        <p className="text-sm text-gray-500">No on-chain activity yet. Be the first to create a group!</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-bold text-slate-900">Activity Feed</h2>
        <div className="flex items-center gap-1.5 text-xs text-gray-400">
          <div className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse"></div>
          Live
        </div>
      </div>
      <div className={`space-y-3 ${compact ? "max-h-64 overflow-y-auto" : ""}`}>
        {events.map((event) => {
          const { label, color, icon } = formatEventName(event.type);
          return (
            <div key={event.id} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${color}`}>
                {icon}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-gray-800">{label}</span>
                  {event.txHash && (
                    <a href={`${STELLAR_EXPERT_TX}/${event.txHash}`} target="_blank" rel="noopener noreferrer"
                      className="text-xs text-blue-500 hover:underline">
                      TX
                    </a>
                  )}
                </div>
                <div className="text-xs text-gray-500 font-mono truncate">{event.details}</div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
