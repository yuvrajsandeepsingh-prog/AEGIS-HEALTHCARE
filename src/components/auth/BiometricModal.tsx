import React, { useState, useEffect } from 'react';
import {
  X,
  Fingerprint,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  Sparkles,
  Info,
  UserCheck
} from 'lucide-react';
import { healthStore } from '../../services/healthStore';
import { UserAccount } from '../../types';

interface BiometricModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const BiometricModal: React.FC<BiometricModalProps> = ({
  isOpen,
  onClose,
  onSuccess
}) => {
  if (!isOpen) return null;

  // Registered biometric accounts
  const biometricAccounts = healthStore
    .getAccounts()
    .filter((a) => a.hasBiometricsEnrolled);

  const [selectedAccountId, setSelectedAccountId] = useState<string>(
    biometricAccounts[0]?.id || ''
  );
  const [scanStatus, setScanStatus] = useState<
    'idle' | 'scanning' | 'verifying' | 'success' | 'failed'
  >('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const activeAccount = biometricAccounts.find((a) => a.id === selectedAccountId);

  const startSimulatedScan = () => {
    setScanStatus('scanning');
    setErrorMessage(null);

    // Step 1: Sensor prompt
    setTimeout(() => {
      setScanStatus('verifying');

      // Step 2: Cryptographic challenge
      setTimeout(() => {
        const result = healthStore.loginWithBiometrics(selectedAccountId);
        if (result.success) {
          setScanStatus('success');
          setTimeout(() => {
            onSuccess();
          }, 900);
        } else {
          setScanStatus('failed');
          setErrorMessage(result.error || 'Biometric identity match failed.');
        }
      }, 900);
    }, 1100);
  };

  const resetScan = () => {
    setScanStatus('idle');
    setErrorMessage(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden relative text-slate-900">
        
        {/* Top Header */}
        <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-gradient-to-r from-slate-50 to-white">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-teal-100 text-teal-800 flex items-center justify-center">
              <Fingerprint className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-slate-900">Biometric Identity Verification</h3>
              <p className="text-[11px] text-slate-500">Touch ID · Face ID · WebAuthn FIDO2</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Notice badge */}
        <div className="px-5 py-2.5 bg-amber-50/80 border-b border-amber-100 flex items-start gap-2 text-amber-900 text-[11px]">
          <Info className="w-3.5 h-3.5 text-amber-700 shrink-0 mt-0.5" />
          <p>
            <strong>Simulated Verification Prototype:</strong> No actual biometric fingerprints or facial templates are captured or stored. Authentication derives identity strictly from the enrolled demo account record.
          </p>
        </div>

        <div className="p-6 space-y-6">
          {/* Identity Enrolled Selection */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-700">
              Select Enrolled Biometric Identity:
            </label>
            <div className="space-y-1.5">
              {biometricAccounts.map((account) => (
                <button
                  key={account.id}
                  disabled={scanStatus !== 'idle'}
                  onClick={() => setSelectedAccountId(account.id)}
                  className={`w-full p-2.5 rounded-xl border text-left transition-all flex items-center justify-between text-xs ${
                    selectedAccountId === account.id
                      ? 'border-teal-600 bg-teal-50/80 text-teal-950 font-medium ring-1 ring-teal-500'
                      : 'border-slate-200 hover:border-slate-300 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <div className={`w-7 h-7 rounded-lg flex items-center justify-center font-bold text-xs ${
                      account.role === 'patient'
                        ? 'bg-teal-100 text-teal-800'
                        : account.role === 'doctor'
                        ? 'bg-indigo-100 text-indigo-800'
                        : 'bg-emerald-100 text-emerald-800'
                    }`}>
                      {account.name.charAt(0)}
                    </div>
                    <div>
                      <p className="font-semibold text-slate-900">{account.name}</p>
                      <p className="text-[10px] text-slate-500 font-normal">
                        Role: <span className="capitalize">{account.role}</span> · {account.title || account.department}
                      </p>
                    </div>
                  </div>
                  {selectedAccountId === account.id && (
                    <UserCheck className="w-4 h-4 text-teal-700" />
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Biometric Scan Visualizer */}
          <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col items-center justify-center text-center relative overflow-hidden">
            {/* Sensor circle */}
            <div className="relative mb-4">
              {scanStatus === 'scanning' && (
                <div className="absolute inset-0 rounded-full bg-teal-500/20 animate-ping" />
              )}
              {scanStatus === 'verifying' && (
                <div className="absolute inset-0 rounded-full border-2 border-teal-500 border-t-transparent animate-spin" />
              )}

              <div
                className={`w-20 h-20 rounded-full flex items-center justify-center transition-all ${
                  scanStatus === 'idle'
                    ? 'bg-white border-2 border-slate-300 text-slate-400 shadow-inner'
                    : scanStatus === 'scanning'
                    ? 'bg-teal-50 border-2 border-teal-500 text-teal-600 scale-105 shadow-md shadow-teal-500/20'
                    : scanStatus === 'verifying'
                    ? 'bg-indigo-50 border-2 border-indigo-500 text-indigo-600'
                    : scanStatus === 'success'
                    ? 'bg-emerald-50 border-2 border-emerald-500 text-emerald-600 scale-105'
                    : 'bg-red-50 border-2 border-red-500 text-red-600'
                }`}
              >
                {scanStatus === 'success' ? (
                  <CheckCircle2 className="w-10 h-10 text-emerald-600 animate-in zoom-in-50 duration-200" />
                ) : scanStatus === 'failed' ? (
                  <AlertCircle className="w-10 h-10 text-red-600 animate-in shake duration-200" />
                ) : (
                  <Fingerprint className="w-10 h-10" />
                )}
              </div>
            </div>

            {/* Status text */}
            <div className="space-y-1">
              <h4 className="font-bold text-sm text-slate-900">
                {scanStatus === 'idle' && 'Ready for Biometric Authentication'}
                {scanStatus === 'scanning' && 'Scanning Secure Biometric Sensor...'}
                {scanStatus === 'verifying' && 'Verifying Hardware Cryptographic Token...'}
                {scanStatus === 'success' && 'Identity Confirmed! Launching Session...'}
                {scanStatus === 'failed' && 'Biometric Verification Unsuccessful'}
              </h4>
              <p className="text-xs text-slate-500 max-w-xs">
                {scanStatus === 'idle' &&
                  `Enrolled: ${activeAccount?.name || 'Selected User'}. Click below to simulate scanner interaction.`}
                {scanStatus === 'scanning' && 'Communicating with local secure enclave...'}
                {scanStatus === 'verifying' &&
                  `Checking public key signature for role "${activeAccount?.role}".`}
                {scanStatus === 'success' &&
                  `Authenticated as ${activeAccount?.name} (${activeAccount?.role}).`}
                {scanStatus === 'failed' && (errorMessage || 'Please try again.')}
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="space-y-2">
            {scanStatus === 'idle' && (
              <button
                type="button"
                onClick={startSimulatedScan}
                className="w-full py-3 px-4 bg-teal-600 hover:bg-teal-700 text-white rounded-xl font-semibold text-xs sm:text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <Fingerprint className="w-4 h-4" />
                <span>Simulate Sensor Scan</span>
              </button>
            )}

            {scanStatus === 'failed' && (
              <button
                type="button"
                onClick={resetScan}
                className="w-full py-2.5 px-4 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-semibold text-xs transition-all cursor-pointer"
              >
                Try Scan Again
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              disabled={scanStatus === 'verifying' || scanStatus === 'success'}
              className="w-full py-2 text-xs text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
            >
              Cancel and Return to Password Login
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
