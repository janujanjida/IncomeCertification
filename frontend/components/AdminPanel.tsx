"use client";

import { useState } from "react";
import { ethers } from "ethers";
import { FhevmInstance } from "@/fhevm/fhevmTypes";

const InfoCard = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div className="bg-white rounded-xl border border-slate-200 shadow-sm">
    <div className="px-6 py-4 border-b border-slate-200">
      <h3 className="text-lg font-semibold text-slate-900">{title}</h3>
    </div>
    <div className="px-6 py-4">
      {children}
    </div>
  </div>
);

type IncomeCertType = {
  contractAddress: string | undefined;
  isDeployed: boolean | undefined;
  isAdmin: boolean;
  adminAddress: string | undefined;
  userAddress: string | undefined;
  thresholdSet: boolean | undefined;
  setThreshold: (threshold: number) => void;
  isSettingThreshold: boolean;
  message: string;
};

export const AdminPanel = ({
  incomeCert,
  fhevmInstance,
  chainId,
  ethersSigner,
}: {
  incomeCert: IncomeCertType;
  fhevmInstance: FhevmInstance | undefined;
  chainId: number | undefined;
  ethersSigner: ethers.JsonRpcSigner | undefined;
}) => {
  const [threshold, setThreshold] = useState<string>("3000");

  // Show loading state while checking admin status
  if (incomeCert.adminAddress === undefined || incomeCert.userAddress === undefined) {
    return (
      <div className="min-h-screen flex items-center justify-center p-8">
        <div className="max-w-2xl w-full">
          <InfoCard title="Loading">
            <div className="text-center py-8">
              <svg className="animate-spin mx-auto h-12 w-12 text-indigo-600 mb-4" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <p className="text-slate-600">Checking admin status...</p>
            </div>
          </InfoCard>
        </div>
      </div>
    );
  }

  // Check if user is admin by comparing addresses directly
  const userAddr = incomeCert.userAddress?.toLowerCase() || "";
  const adminAddr = incomeCert.adminAddress?.toLowerCase() || "";
  const isActuallyAdmin = userAddr === adminAddr && userAddr !== "" && adminAddr !== "";

  if (!isActuallyAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center p-8">
        <div className="max-w-2xl w-full">
          <InfoCard title="Access Denied">
            <div className="text-center py-8">
              <svg className="mx-auto h-16 w-16 text-red-500 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              <h2 className="text-2xl font-bold text-slate-900 mb-2">Admin Access Required</h2>
              <p className="text-slate-600 mb-4">
                You are not authorized to access the admin panel. Only the contract admin can set verification thresholds.
              </p>
              <div className="bg-slate-50 rounded-lg p-4 mt-4 text-left space-y-2">
                <p className="text-sm">
                  <span className="font-semibold text-slate-700">Admin Address:</span>{" "}
                  <span className="font-mono text-slate-900">{incomeCert.adminAddress || "Not available"}</span>
                </p>
                <p className="text-sm">
                  <span className="font-semibold text-slate-700">Your Address:</span>{" "}
                  <span className="font-mono text-slate-900">{incomeCert.userAddress || "Not connected"}</span>
                </p>
                <p className="text-sm">
                  <span className="font-semibold text-slate-700">Addresses Match:</span>{" "}
                  <span className={isActuallyAdmin ? "text-emerald-600 font-semibold" : "text-red-600 font-semibold"}>
                    {isActuallyAdmin ? "Yes" : "No"}
                  </span>
                </p>
              </div>
            </div>
          </InfoCard>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8">
      {/* Header */}
      <div className="bg-purple-600 rounded-2xl shadow-xl p-8 text-white mb-4 mx-8">
        <h1 className="text-4xl font-bold mb-3">
          Admin Panel
        </h1>
        <p className="text-purple-100 text-lg">
          Manage verification thresholds and system settings
        </p>
      </div>

      {/* Status Message - Fixed at top */}
      {incomeCert.message && (
        <div className="mx-8 mb-6">
          <div className="max-w-6xl mx-auto bg-white rounded-xl border border-purple-200 shadow-sm p-6">
            <div className="flex items-start">
              <div className="flex-shrink-0">
                <svg className="h-6 w-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div className="ml-3 flex-1">
                <h3 className="text-sm font-semibold text-slate-900 mb-1">Current Status</h3>
                <p className="text-sm text-slate-700">{incomeCert.message}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="max-w-4xl mx-auto px-8 space-y-6">
        {/* Admin Info */}
        <InfoCard title="Admin Information">
          <div className="space-y-2">
            <div className="flex justify-between items-center py-2">
              <span className="text-sm font-medium text-slate-600">Admin Address</span>
              <span className="text-sm font-mono text-slate-900">{incomeCert.adminAddress || "Loading..."}</span>
            </div>
            <div className="flex justify-between items-center py-2">
              <span className="text-sm font-medium text-slate-600">Your Address</span>
              <span className="text-sm font-mono text-slate-900">{incomeCert.userAddress || "Not connected"}</span>
            </div>
            <div className="flex justify-between items-center py-2">
              <span className="text-sm font-medium text-slate-600">Threshold Status</span>
              <span className={`px-3 py-1 rounded-lg text-sm font-semibold ${
                incomeCert.thresholdSet
                  ? "bg-emerald-100 text-emerald-700"
                  : "bg-amber-100 text-amber-700"
              }`}>
                {incomeCert.thresholdSet ? "Set" : "Not Set"}
              </span>
            </div>
          </div>
        </InfoCard>

        {/* Set Threshold */}
        <InfoCard title="Set Verification Threshold">
          <p className="text-slate-600 mb-6">
            Set the minimum salary threshold for income verification. All users will be verified against this threshold.
          </p>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Minimum Required Salary Threshold
              </label>
              <p className="text-xs text-slate-500 mb-2">
                Enter the minimum salary threshold to verify against. Example: 3000 (to check if salary ≥ $3,000/month) or 5000 (to check if salary ≥ $5,000/month)
              </p>
              <input
                type="number"
                className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white text-slate-900"
                value={threshold}
                onChange={(e) => setThreshold(e.target.value)}
                placeholder="Enter threshold amount (e.g., 3000)"
              />
            </div>
            <button
              className={`w-full py-4 px-6 rounded-xl font-semibold transition-all duration-200 ${
                incomeCert.isDeployed && fhevmInstance && ethersSigner && !incomeCert.isSettingThreshold
                  ? "bg-purple-600 text-white hover:bg-purple-700 shadow-lg hover:shadow-xl"
                  : "bg-slate-200 text-slate-500 cursor-not-allowed"
              }`}
              disabled={!incomeCert.isDeployed || !fhevmInstance || !ethersSigner || incomeCert.isSettingThreshold}
              onClick={() => {
                const t = parseInt(threshold);
                if (!isNaN(t) && t > 0) {
                  incomeCert.setThreshold(t);
                }
              }}
            >
              {incomeCert.isSettingThreshold ? (
                <span className="flex items-center justify-center">
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Setting Threshold...
                </span>
              ) : (
                "Set Verification Threshold"
              )}
            </button>
          </div>
        </InfoCard>
      </div>
    </div>
  );
};

