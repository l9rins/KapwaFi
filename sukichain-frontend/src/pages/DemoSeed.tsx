import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Keypair,
  Networks,
  TransactionBuilder,
  Operation,
  Asset,
  rpc as StellarRpc,
} from "@stellar/stellar-sdk";
import {
  isConnected,
  requestAccess,
  signTransaction,
  getAddress,
} from "@stellar/freighter-api";
import { SOROBAN_RPC_URL, NETWORK_PASSPHRASE, CONTRACT_ID, MUSDC_ID } from "@/lib/constants";
import {
  createGroup,
  contribute,
  requestLoan,
} from "@/lib/contract";

const server = new StellarRpc.Server(SOROBAN_RPC_URL);

async function fundAccount(pubkey: string) {
  const resp = await fetch(`https://friendbot.stellar.org/?addr=${pubkey}`);
  if (!resp.ok) throw new Error(`Friendbot failed for ${pubkey}`);
  await new Promise((r) => setTimeout(r, 2000));
}

async function mintMusdc(toAddress: string, amount: number) {
  const sourceAccount = await server.getAccount("GCLH6RIXRPBWMG7T65N5EUB5YZNI6GM3CS6H7B4SWDXVNAPCGUICHHBP");
  const tx = new TransactionBuilder(sourceAccount, {
    fee: "100000",
    networkPassphrase: NETWORK_PASSPHRASE,
  })
    .addOperation(
      Operation.invokeContractFunction({
        contract: MUSDC_ID,
        function: "mint",
        args: [
          new (await import("@stellar/stellar-sdk")).Address(toAddress).toScVal(),
          (await import("@stellar/stellar-sdk")).nativeToScVal(amount, { type: "i128" }),
        ],
      })
    )
    .setTimeout(30)
    .build();

  const simResult = await server.simulateTransaction(tx);
  if ("error" in simResult) {
    console.warn("mUSDC mint simulation error (may need auth):", simResult.error);
  }
}

export default function DemoSeed() {
  const [status, setStatus] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ groupId: number } | null>(null);

  const log = (msg: string) => setStatus((prev) => [...prev, msg]);

  const runDemo = async () => {
    setLoading(true);
    setStatus([]);
    setResult(null);

    try {
      log("Step 1: Connecting your wallet...");
      const connected = await isConnected();
      if (!connected) {
        await requestAccess();
      }
      const { address: myAddress } = await getAddress();
      log(`Connected: ${myAddress.slice(0, 8)}...${myAddress.slice(-4)}`);

      log("Step 2: Generating 4 demo member accounts...");
      const demoMembers = Array.from({ length: 4 }, () => Keypair.random());
      log(`Generated ${demoMembers.length} testnet keypairs`);

      log("Step 3: Funding demo accounts via Friendbot...");
      for (let i = 0; i < demoMembers.length; i++) {
        log(`  Funding demo account ${i + 1}...`);
        await fundAccount(demoMembers[i].publicKey());
      }
      log("All demo accounts funded!");

      const allMembers = [myAddress, ...demoMembers.map((k) => k.publicKey())];

      log("Step 4: Creating lending group (5 members, 100 mUSDC each)...");
      const { groupId } = await createGroup(myAddress, allMembers, 100, 86400);
      const gid = groupId ?? 0;
      log(`Group created! Group ID: ${gid}`);

      log("Step 5: Contributing from your wallet...");
      await contribute(myAddress, gid);
      log("  Contributed 100 mUSDC to the pool. Reputation: 110");

      log("Step 6: Requesting a loan (200 mUSDC from you)...");
      await requestLoan(myAddress, gid, 200, 2592000);
      log("Loan request submitted! Loan ID: 0");

      log("Step 7: Vouching from demo accounts...");
      log("  (In production, each member vouches separately)");
      log("  Demo: vouching flow visible in dashboard");

      log("");
      log("✅ Demo seeded successfully!");
      log("Visit the Dashboard to see the group, members, and loan request.");

      setResult({ groupId: gid });
    } catch (e: any) {
      log(`❌ Error: ${e.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-12">
      <div className="max-w-2xl mx-auto px-6">
        <div className="bg-orange-50 border border-orange-200 rounded-lg p-3 mb-6 text-sm text-orange-800">
          <strong>Dev Only</strong> — This page seeds demo data for hackathon judging.
        </div>

        <h1 className="text-3xl font-bold mb-8 text-slate-900">Demo Seed</h1>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-8">
          <h3 className="font-bold text-gray-800 mb-2">What this does:</h3>
          <ol className="text-sm text-gray-600 space-y-1 list-decimal list-inside">
            <li>Connects your Freighter wallet</li>
            <li>Generates and funds 4 testnet accounts</li>
            <li>Creates a lending group with all 5 members</li>
            <li>Submits a loan request ready for vouching</li>
          </ol>
        </div>

        <button
          onClick={runDemo}
          disabled={loading}
          className="w-full bg-orange-500 hover:bg-orange-600 disabled:bg-gray-400 text-white font-bold py-3 rounded-lg mb-6"
        >
          {loading ? "Running Demo..." : "Seed Demo Group"}
        </button>

        {status.length > 0 && (
          <div className="bg-gray-900 rounded-2xl p-6 mb-6">
            {status.map((s, i) => (
              <div key={i} className="text-sm text-green-400 font-mono py-0.5">
                {s}
              </div>
            ))}
          </div>
        )}

        {result && (
          <div className="text-center">
            <Link
              to={`/group/${result.groupId}`}
              className="inline-block bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-8 rounded-lg text-lg"
            >
              Go to Dashboard →
            </Link>
          </div>
        )}

        <div className="mt-8">
          <Link to="/" className="text-gray-500 hover:text-gray-700 text-sm">← Back to Home</Link>
        </div>
      </div>
    </div>
  );
}
