"use client";

import { useFhevm } from "../fhevm/useFhevm";
import { useInMemoryStorage } from "../hooks/useInMemoryStorage";
import { useMetaMaskEthersSigner } from "../hooks/metamask/useMetaMaskEthersSigner";
import { useIncomeCertification } from "@/hooks/useIncomeCertification";
import { useState } from "react";
import { UserSteps } from "./UserSteps";
import { AdminPanel } from "./AdminPanel";

type ViewType = "user" | "admin";

export const IncomeCertificationDemo = () => {
  const { storage: fhevmDecryptionSignatureStorage } = useInMemoryStorage();
  const {
    provider,
    chainId,
    accounts,
    isConnected,
    connect,
    ethersSigner,
    ethersReadonlyProvider,
    sameChain,
    sameSigner,
    initialMockChains,
  } = useMetaMaskEthersSigner();

  const {
    instance: fhevmInstance,
    status: fhevmStatus,
    error: fhevmError,
  } = useFhevm({
    provider,
    chainId,
    initialMockChains,
    enabled: true,
  });

  const incomeCert = useIncomeCertification({
    instance: fhevmInstance,
    fhevmDecryptionSignatureStorage,
    eip1193Provider: provider,
    chainId,
    ethersSigner,
    ethersReadonlyProvider,
    sameChain,
    sameSigner,
  });

  const [currentView, setCurrentView] = useState<ViewType>("user");

  if (!isConnected) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="max-w-md w-full">
          <div className="bg-white rounded-2xl shadow-xl p-8 text-center border border-slate-200">
            <div className="w-16 h-16 bg-indigo-600 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>
            <h1 className="text-3xl font-bold text-slate-900 mb-3">
              Income Certification
            </h1>
            <p className="text-slate-600 mb-8 leading-relaxed">
              Verify your income privately using fully homomorphic encryption. Your salary data stays encrypted end-to-end.
            </p>
            <button
              className="w-full bg-indigo-600 text-white font-semibold py-4 px-6 rounded-xl hover:bg-indigo-700 transition-all duration-200 shadow-lg hover:shadow-xl"
              onClick={connect}
            >
              Connect Wallet
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (chainId !== undefined && incomeCert.isDeployed === false) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="max-w-2xl w-full">
          <div className="bg-white rounded-2xl shadow-xl p-8 border border-red-200">
            <div className="flex items-start">
              <div className="flex-shrink-0">
                <svg className="h-8 w-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
              <div className="ml-4">
                <h2 className="text-2xl font-bold text-slate-900 mb-2">Contract Not Deployed</h2>
                <p className="text-slate-700 mb-4">
                  The Income Certification contract is not deployed on the current network (Chain ID: {chainId}).
                </p>
                <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
                  <p className="text-sm text-slate-600 font-medium mb-2">To deploy the contract:</p>
                  <code className="text-sm text-indigo-600 block">npx hardhat deploy --network localhost</code>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Sidebar */}
      <div className="w-64 bg-white border-r border-slate-200 shadow-sm">
        <div className="p-6">
          <h2 className="text-xl font-bold text-slate-900 mb-6">Navigation</h2>
          <nav className="space-y-2">
            <button
              onClick={() => setCurrentView("user")}
              className={`w-full text-left px-4 py-3 rounded-lg transition-colors ${
                currentView === "user"
                  ? "bg-indigo-600 text-white"
                  : "text-slate-700 hover:bg-slate-100"
              }`}
            >
              User Portal
            </button>
            <button
              onClick={() => setCurrentView("admin")}
              className={`w-full text-left px-4 py-3 rounded-lg transition-colors ${
                currentView === "admin"
                  ? "bg-indigo-600 text-white"
                  : "text-slate-700 hover:bg-slate-100"
              }`}
            >
              Admin Panel
            </button>
          </nav>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-auto">
        {currentView === "user" ? (
          <UserSteps
            incomeCert={incomeCert}
            fhevmInstance={fhevmInstance}
            fhevmStatus={fhevmStatus}
            fhevmError={fhevmError}
            chainId={chainId}
            ethersSigner={ethersSigner}
          />
        ) : (
          <AdminPanel
            incomeCert={incomeCert}
            fhevmInstance={fhevmInstance}
            chainId={chainId}
            ethersSigner={ethersSigner}
          />
        )}
      </div>
    </div>
  );
};
