import {
  Address,
  BASE_FEE,
  Contract,
  rpc as StellarRpc,
  TransactionBuilder,
  xdr,
  nativeToScVal,
  scValToNative,
} from "@stellar/stellar-sdk";
import { signAndSubmit } from "./freighter";
import { SOROBAN_RPC_URL, NETWORK_PASSPHRASE, CONTRACT_ID } from "./constants";

const server = new StellarRpc.Server(SOROBAN_RPC_URL, { allowHttp: false });

function checkSimError(result: any) {
  if (result && typeof result === "object" && "error" in result && result.error) {
    throw new Error(result.error);
  }
}

export async function invokeContract(fn: string, args: xdr.ScVal[], sourceAddress: string) {
  const sourceAccount = await server.getAccount(sourceAddress);
  const contract = new Contract(CONTRACT_ID);
  const operation = contract.call(fn, ...args);
  const tx = new TransactionBuilder(sourceAccount, {
    fee: BASE_FEE,
    networkPassphrase: NETWORK_PASSPHRASE,
  })
    .addOperation(operation)
    .setTimeout(30)
    .build();

  const simulated = await server.simulateTransaction(tx);
  checkSimError(simulated);

  const signedXdr = await signAndSubmit(tx.toXDR());
  const resultTx = TransactionBuilder.fromXDR(signedXdr, NETWORK_PASSPHRASE);
  const result = await server.sendTransaction(resultTx);
  return result;
}

export async function simulateContract(fn: string, args: xdr.ScVal[]) {
  const sourceAccount = await server.getAccount("GCLH6RIXRPBWMG7T65N5EUB5YZNI6GM3CS6H7B4SWDXVNAPCGUICHHBP");
  const contract = new Contract(CONTRACT_ID);
  const operation = contract.call(fn, ...args);
  const tx = new TransactionBuilder(sourceAccount, {
    fee: BASE_FEE,
    networkPassphrase: NETWORK_PASSPHRASE,
  })
    .addOperation(operation)
    .setTimeout(30)
    .build();

  const result = await server.simulateTransaction(tx);
  return result;
}

export function addressVal(addr: string) {
  return new Address(addr).toScVal();
}

export function i128Val(n: bigint | number) {
  return nativeToScVal(n, { type: "i128" });
}

export function u64Val(n: bigint | number) {
  return nativeToScVal(n, { type: "u64" });
}

export function vecVal(vals: xdr.ScVal[]) {
  return xdr.ScVal.vec(vals);
}

// ---- High-level contract calls ----

export async function getGroup(groupId: number) {
  const result = await simulateContract("get_group", [u64Val(groupId)]);
  checkSimError(result);
  const val = (result as any).result?.retval;
  return val ? scValToNative(val) : null;
}

export async function getMember(address: string) {
  const result = await simulateContract("get_member", [addressVal(address)]);
  checkSimError(result);
  const val = (result as any).result?.retval;
  return val ? scValToNative(val) : null;
}

export async function getReputation(address: string) {
  const result = await simulateContract("get_reputation", [addressVal(address)]);
  checkSimError(result);
  const val = (result as any).result?.retval;
  return val ? scValToNative(val) : null;
}

export async function getLoan(loanId: number) {
  const result = await simulateContract("get_loan", [u64Val(loanId)]);
  checkSimError(result);
  const val = (result as any).result?.retval;
  return val ? scValToNative(val) : null;
}

export async function getGroupLoans(groupId: number) {
  const result = await simulateContract("get_group_loans", [u64Val(groupId)]);
  checkSimError(result);
  const val = (result as any).result?.retval;
  return val ? scValToNative(val) : [];
}

export async function getToken() {
  const result = await simulateContract("get_token", []);
  checkSimError(result);
  const val = (result as any).result?.retval;
  return val ? scValToNative(val) : null;
}

export async function createGroup(
  caller: string,
  members: string[],
  contributionAmount: number,
  intervalSecs: number
) {
  const membersVec = vecVal(members.map((m) => addressVal(m)));
  return invokeContract(
    "create_group",
    [addressVal(caller), membersVec, i128Val(contributionAmount), u64Val(intervalSecs)],
    caller
  );
}

export async function contribute(caller: string, groupId: number) {
  return invokeContract("contribute", [addressVal(caller), u64Val(groupId)], caller);
}

export async function requestLoan(
  caller: string,
  groupId: number,
  amount: number,
  durationSecs: number
) {
  return invokeContract(
    "request_loan",
    [addressVal(caller), u64Val(groupId), i128Val(amount), u64Val(durationSecs)],
    caller
  );
}

export async function vouchForLoan(caller: string, loanId: number) {
  return invokeContract("vouch_for_loan", [addressVal(caller), u64Val(loanId)], caller);
}

export async function repayLoan(caller: string, loanId: number) {
  return invokeContract("repay_loan", [addressVal(caller), u64Val(loanId)], caller);
}

export async function checkDefault(loanId: number) {
  return invokeContract("check_default", [u64Val(loanId)], "GCLH6RIXRPBWMG7T65N5EUB5YZNI6GM3CS6H7B4SWDXVNAPCGUICHHBP");
}
