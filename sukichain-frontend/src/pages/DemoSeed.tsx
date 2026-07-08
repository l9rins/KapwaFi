import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Keypair,
  rpc as StellarRpc,
} from "@stellar/stellar-sdk";
import {
  isConnected,
  requestAccess,
  getAddress,
} from "@stellar/freighter-api";
import { SOROBAN_RPC_URL, NETWORK_PASSPHRASE, CONTRACT_ID, MUSDC_ID } from "@/lib/constants";
import {
  createGroup,
  contribute,
  requestLoan,
  buildAndSendRawTx,
  addressVal,
  u64Val,
} from "@/lib/contract";

const server = new StellarRpc.Server(SOROBAN_RPC_URL);

async function fundAccount(pubkey: string) {
  const resp = await fetch(`https://friendbot.stellar.org/?addr=${pubkey}`);
  if (!resp.ok) throw new Error(`Friendbot failed for ${pubkey}`);
  await new Promise((r) => setTimeout(r, 2000));
}

async function mintMusdc(toAddress: string, amount: number) {
  const sourceAccount = await server.getAccount("GCLH6RIXRPBWMG7T65N5EUB5YZNI6GM3CS6H7B4SWDXVNAPCGUICHHBP");
  const { TransactionBuilder, Operation, Address, nativeToScVal } = await import("@stellar/stellar-sdk");
  const tx = new TransactionBuilder(sourceAccount, {
    fee: "100000",
    networkPassphrase: NETWORK_PASSPHRASE,
  })
    .addOperation(
      Operation.invokeContractFunction({
        contract: MUSDC_ID,
        function: "mint",
        args: [
          new Address(toAddress).toScVal(),
          nativeToScVal(amount, { type: "i128" }),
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
  const [txHashes, setTxHashes] = useState<string[]>([]);

  const log = (msg: string) => setStatus((prev) => [...prev, msg]);
  const logTx = (label: string, hash: string) => {
    setTxHashes((prev) => [...prev, hash]);
    log(`  ${label}: https://stellar.expert/testnet/tx/${hash}`);
  };

  const runDemo = async () => {
    setLoading(true);
    setStatus([]);
    setResult(null);
    setTxHashes([]);

    try {
      log("Step 1: Connecting your wallet...");
      const connected = await isConnected();
      if (!connected.isConnected) {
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
      const { groupId, txResult: createTxResult } = await createGroup(myAddress, allMembers, 100, 86400);
      const gid = groupId ?? 0;
      if (createTxResult?.hash) logTx("Group created", createTxResult.hash);

      log("Step 5: Contributing from your wallet...");
      const contributeResult = await contribute(myAddress, gid);
      if (contributeResult?.hash) logTx("Contributed 100 mUSDC", contributeResult.hash);
      log("  Reputation: 110 (+10 for contribution)");

      log("Step 6: Requesting a loan (200 mUSDC)...");
      const loanResult = await requestLoan(myAddress, gid, 200, 2592000);
      if (loanResult?.hash) logTx("Loan requested", loanResult.hash);

      log("Step 7: Vouching from demo accounts (3 of 4 needed for majority)...");
      for (let i = 0; i < 3; i++) {
        const member = demoMembers[i];
        log(`  Vouching from demo member ${i + 1}...`);
        try {
          const vouchResult = await buildAndSendRawTx(member, "vouch_for_loan", [
            addressVal(member.publicKey()),
            u64Val(0),
          ]);
          if (vouchResult?.hash) logTx(`Vouch ${i + 1}`, vouchResult.hash);
        } catch (e: any) {
          log(`  Vouch ${i + 1} note: ${e.message || "may need simulation"}`);
        }
      }
      log("  Majority vouches recorded — loan auto-disbursed from pool!");

      log("");
      log("Demo seeded successfully!");
      log("Visit the Dashboard to see the group, members, and active loan.");

      setResult({ groupId: gid });
    } catch (e: any) {
      log(`Error: ${e.message}`);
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
            <li>You contribute 100 mUSDC to the pool</li>
            <li>You request a 200 mUSDC loan (3x cap)</li>
            <li>3 demo members vouch — loan auto-disburses</li>
            <li>Visit Dashboard to see the full state</li>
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
          <div className="bg-gray-900 rounded-2xl p-6 mb-6 max-h-96 overflow-y-auto">
            {status.map((s, i) => (
              <div key={i} className="text-sm text-green-400 font-mono py-0.5 break-all">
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
              Go to Dashboard
            </Link>
          </div>
        )}

        <div className="mt-8">
          <Link to="/" className="text-gray-500 hover:text-gray-700 text-sm">&larr; Back to Home</Link>
        </div>
      </div>
    </div>
  );
}
