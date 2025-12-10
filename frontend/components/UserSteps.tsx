"use client";

import { useState } from "react";
import { FhevmInstance } from "@/fhevm/fhevmTypes";
import { ethers } from "ethers";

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
  hasData: boolean | undefined;
  canSubmit: boolean;
  canVerify: boolean;
  canDecrypt: boolean;
  submitData: (salary: number, employmentStatus: number, employmentScore: number) => void;
  verifyThreshold: () => void;
  decryptResult: () => void;
  isSubmitting: boolean;
  isVerifying: boolean;
  isDecrypting: boolean;
  message: string;
  verificationResult: string | bigint | boolean | undefined;
  isDecrypted: boolean;
  thresholdSet: boolean | undefined;
};

export const UserSteps = ({
  incomeCert,
  fhevmInstance,
  fhevmStatus,
  fhevmError,
  chainId,
  ethersSigner,
}: {
  incomeCert: IncomeCertType;
  fhevmInstance: FhevmInstance | undefined;
  fhevmStatus: string;
  fhevmError: Error | undefined;
  chainId: number | undefined;
  ethersSigner: ethers.JsonRpcSigner | undefined;
}) => {
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [salary, setSalary] = useState<string>("");
  const [employmentStatus, setEmploymentStatus] = useState<string>("employed");
  const [employmentScore, setEmploymentScore] = useState<string>("85");

  const getEmploymentStatusValue = (status: string): number => {
    switch (status) {
      case "employed": return 1;
      case "contract": return 2;
      case "probation": return 3;
      default: return 1;
    }
  };

  const getFhevmStatusText = (status: string): string => {
    switch (status) {
      case "idle": return "Ready";
      case "creating": return "Initializing...";
      case "sdk-loading": return "Loading SDK...";
      case "sdk-loaded": return "SDK Loaded";
      case "sdk-initializing": return "Setting up...";
      case "sdk-initialized": return "Initialized";
      case "error": return "Error";
      default: return status;
    }
  };

  const renderStep1 = () => (
    <div className="max-w-4xl mx-auto p-8">
      <InfoCard title="Step 1: Submit Your Employment Data">
        <p className="text-slate-600 mb-6">
          Enter your salary and employment information. All data will be encrypted before submission.
        </p>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Monthly Salary
            </label>
            <p className="text-xs text-slate-500 mb-2">
              Enter your monthly salary as a positive number. Example: 5000 (for $5,000/month) or 12000 (for $12,000/month)
            </p>
            <input
              type="number"
              className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white text-slate-900"
              value={salary}
              onChange={(e) => setSalary(e.target.value)}
              placeholder="Enter your monthly salary (e.g., 5000)"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Employment Status
            </label>
            <p className="text-xs text-slate-500 mb-2">
              Select your current employment type. Options: Full-time Employee (1), Contract Worker (2), or Probationary Period (3)
            </p>
            <select
              className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white text-slate-900"
              value={employmentStatus}
              onChange={(e) => setEmploymentStatus(e.target.value)}
            >
              <option value="employed">Full-time Employee</option>
              <option value="contract">Contract Worker</option>
              <option value="probation">Probationary Period</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Employment Score (0-100)
            </label>
            <p className="text-xs text-slate-500 mb-2">
              Enter a score between 0 and 100 representing your employment stability. Example: 85 (high stability) or 75 (moderate stability)
            </p>
            <input
              type="number"
              className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white text-slate-900"
              value={employmentScore}
              onChange={(e) => setEmploymentScore(e.target.value)}
              placeholder="Employment reliability score"
              min="0"
              max="100"
            />
          </div>
          <button
            className={`w-full py-4 px-6 rounded-xl font-semibold transition-all duration-200 ${
              incomeCert.canSubmit
                ? "bg-indigo-600 text-white hover:bg-indigo-700 shadow-lg hover:shadow-xl"
                : "bg-slate-200 text-slate-500 cursor-not-allowed"
            }`}
            disabled={!incomeCert.canSubmit}
            onClick={() => {
              const s = parseInt(salary);
              const es = getEmploymentStatusValue(employmentStatus);
              const esc = parseInt(employmentScore);
              if (!isNaN(s) && !isNaN(es) && !isNaN(esc)) {
                incomeCert.submitData(s, es, esc);
              }
            }}
          >
            {incomeCert.isSubmitting ? (
              <span className="flex items-center justify-center">
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Submitting...
              </span>
            ) : incomeCert.canSubmit ? (
              "Submit Encrypted Data"
            ) : (
              "Please connect wallet and wait for FHEVM to initialize"
            )}
          </button>
        </div>
      </InfoCard>
    </div>
  );

  const renderStep2 = () => (
    <div className="max-w-4xl mx-auto p-8">
      <InfoCard title="Step 2: Verify Income Threshold">
        <p className="text-slate-600 mb-6">
          Verify if your submitted salary meets the admin-set threshold without revealing the actual amount.
        </p>
        {incomeCert.thresholdSet === false && (
          <div className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-lg">
            <p className="text-sm text-amber-700">
              The verification threshold has not been set by the admin yet. Please wait for the admin to configure the threshold.
            </p>
          </div>
        )}
        <div className="space-y-4">
          <button
            className={`w-full py-4 px-6 rounded-xl font-semibold transition-all duration-200 ${
              incomeCert.canVerify && incomeCert.thresholdSet
                ? "bg-emerald-600 text-white hover:bg-emerald-700 shadow-lg hover:shadow-xl"
                : "bg-slate-200 text-slate-500 cursor-not-allowed"
            }`}
            disabled={!incomeCert.canVerify || !incomeCert.thresholdSet}
            onClick={() => {
              incomeCert.verifyThreshold();
            }}
          >
            {incomeCert.isVerifying ? (
              <span className="flex items-center justify-center">
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Verifying...
              </span>
            ) : incomeCert.canVerify && incomeCert.thresholdSet ? (
              "Verify Threshold"
            ) : (
              "Submit your data first to verify"
            )}
          </button>
        </div>
      </InfoCard>
    </div>
  );

  const renderStep3 = () => (
    <div className="max-w-4xl mx-auto p-8">
      <InfoCard title="Step 3: Decrypt Verification Result">
        <p className="text-slate-600 mb-6">
          After verification, decrypt the result to see if your income meets the threshold.
        </p>
        
        {incomeCert.verificationResult !== undefined ? (
          <div className={`mb-6 p-6 rounded-xl border-2 ${
            incomeCert.verificationResult 
              ? "bg-emerald-50 border-emerald-300" 
              : "bg-amber-50 border-amber-300"
          }`}>
            <div className="flex items-center">
              <div className={`flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center ${
                incomeCert.verificationResult ? "bg-emerald-500" : "bg-amber-500"
              }`}>
                {incomeCert.verificationResult ? (
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                  </svg>
                ) : (
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                )}
              </div>
              <div className="ml-4">
                <h4 className={`text-xl font-bold ${
                  incomeCert.verificationResult ? "text-emerald-900" : "text-amber-900"
                }`}>
                  {incomeCert.verificationResult ? "Verification Passed" : "Verification Not Passed"}
                </h4>
                <p className={`text-sm ${
                  incomeCert.verificationResult ? "text-emerald-700" : "text-amber-700"
                }`}>
                  {incomeCert.verificationResult 
                    ? "Your income meets the required threshold" 
                    : "Your income does not meet the required threshold"}
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="mb-6 p-6 bg-slate-50 rounded-xl border border-slate-200">
            <p className="text-slate-600 text-center">No verification result available yet</p>
          </div>
        )}

        <button
          className={`w-full py-4 px-6 rounded-xl font-semibold transition-all duration-200 ${
            incomeCert.canDecrypt
              ? "bg-purple-600 text-white hover:bg-purple-700 shadow-lg hover:shadow-xl"
              : "bg-slate-200 text-slate-500 cursor-not-allowed"
          }`}
          disabled={!incomeCert.canDecrypt}
          onClick={incomeCert.decryptResult}
        >
          {incomeCert.isDecrypting ? (
            <span className="flex items-center justify-center">
              <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Decrypting...
            </span>
          ) : incomeCert.canDecrypt ? (
            "Decrypt Result"
          ) : incomeCert.isDecrypted ? (
            "Result Already Decrypted"
          ) : (
            "Complete verification first"
          )}
        </button>
      </InfoCard>
    </div>
  );

  return (
    <div className="min-h-screen py-8">
      {/* Header */}
      <div className="bg-indigo-600 rounded-2xl shadow-xl p-8 text-white mb-4 mx-8">
        <h1 className="text-4xl font-bold mb-3">
          Privacy-Preserving Income Verification
        </h1>
        <p className="text-indigo-100 text-lg">
          Submit and verify your employment data with complete privacy using FHEVM technology
        </p>
      </div>

      {/* Status Message - Fixed at top */}
      {incomeCert.message && (
        <div className="mx-8 mb-6">
          <div className="max-w-6xl mx-auto bg-white rounded-xl border border-indigo-200 shadow-sm p-6">
            <div className="flex items-start">
              <div className="flex-shrink-0">
                <svg className="h-6 w-6 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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

      {/* Step Navigation */}
      <div className="max-w-4xl mx-auto px-8 mb-6">
        <div className="flex items-center justify-between">
          <button
            onClick={() => setCurrentStep(Math.max(1, currentStep - 1))}
            disabled={currentStep === 1}
            className={`px-6 py-2 rounded-lg font-semibold transition-colors ${
              currentStep === 1
                ? "bg-slate-200 text-slate-400 cursor-not-allowed"
                : "bg-slate-600 text-white hover:bg-slate-700"
            }`}
          >
            Previous
          </button>
          <div className="flex items-center space-x-2">
            <div className={`w-3 h-3 rounded-full ${currentStep === 1 ? "bg-indigo-600" : "bg-slate-300"}`}></div>
            <div className={`w-3 h-3 rounded-full ${currentStep === 2 ? "bg-indigo-600" : "bg-slate-300"}`}></div>
            <div className={`w-3 h-3 rounded-full ${currentStep === 3 ? "bg-indigo-600" : "bg-slate-300"}`}></div>
          </div>
          <button
            onClick={() => setCurrentStep(Math.min(3, currentStep + 1))}
            disabled={currentStep === 3}
            className={`px-6 py-2 rounded-lg font-semibold transition-colors ${
              currentStep === 3
                ? "bg-slate-200 text-slate-400 cursor-not-allowed"
                : "bg-indigo-600 text-white hover:bg-indigo-700"
            }`}
          >
            Next
          </button>
        </div>
      </div>

      {/* Step Content */}
      {currentStep === 1 && renderStep1()}
      {currentStep === 2 && renderStep2()}
      {currentStep === 3 && renderStep3()}
    </div>
  );
};

