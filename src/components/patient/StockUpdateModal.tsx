import React, { useState } from 'react';
import {
  X,
  Package,
  Calculator,
  AlertTriangle,
  CheckCircle2,
  RefreshCw,
  Plus,
  Minus,
  Info
} from 'lucide-react';
import { PrescriptionMedication } from '../../types';
import { calculateMedicationStock, healthStore } from '../../services/healthStore';
import { MedicationThumbnail } from '../common/MedicationThumbnail';

interface StockUpdateModalProps {
  medication: PrescriptionMedication | null;
  isOpen: boolean;
  onClose: () => void;
}

export const StockUpdateModal: React.FC<StockUpdateModalProps> = ({
  medication,
  isOpen,
  onClose
}) => {
  const currentStock = medication ? calculateMedicationStock(medication).currentStock : 0;
  const [countedStock, setCountedStock] = useState<number>(currentStock);
  const [updateReason, setUpdateReason] = useState<string>('Physical count verified at home');
  const [isSuccess, setIsSuccess] = useState(false);

  React.useEffect(() => {
    if (medication) {
      setCountedStock(calculateMedicationStock(medication).currentStock);
    }
  }, [medication]);

  if (!isOpen || !medication) return null;

  const currentCalc = calculateMedicationStock(medication);

  // Live preview calculation based on input
  const previewDaily = Math.max(1, medication.timesPerDay * medication.doseQuantity);
  const previewDaysRemaining = Number((countedStock / previewDaily).toFixed(1));
  const previewIsLow = previewDaysRemaining <= medication.lowStockThresholdDays;

  const handleSave = () => {
    healthStore.updatePhysicalStock(medication.id, Math.max(0, countedStock), updateReason);
    setIsSuccess(true);
    setTimeout(() => {
      setIsSuccess(false);
      onClose();
    }, 1200);
  };

  const handleRefillAdd = (amount: number) => {
    setCountedStock((prev) => prev + amount);
    setUpdateReason(`Added pharmacy refill package (+${amount} ${medication.unitLabel})`);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-200 animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
          <div className="flex items-center gap-3">
            <MedicationThumbnail medication={medication} size="sm" />
            <div>
              <h3 className="font-bold text-slate-900 text-sm">Update & Verify Medication Stock</h3>
              <p className="text-xs text-slate-500">
                {medication.name} ({medication.dosage}) · Rx #{medication.rxNumber}
              </p>
              <p className="text-[10px] text-slate-400 italic">Illustrative thumbnail · Not actual photo</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-5">
          {isSuccess ? (
            <div className="py-8 text-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-teal-100 text-teal-700 flex items-center justify-center mx-auto animate-bounce">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h4 className="font-bold text-slate-900">Stock Updated Successfully</h4>
              <p className="text-xs text-slate-500">
                Calculations and run-out projections have been updated in your record.
              </p>
            </div>
          ) : (
            <>
              {/* Context Summary */}
              <div className="grid grid-cols-2 gap-3 p-3.5 bg-slate-50 rounded-xl text-xs border border-slate-200/80">
                <div>
                  <span className="text-slate-500 block">Prescribed Daily Rate</span>
                  <span className="font-semibold text-slate-800">
                    {previewDaily} {medication.unitLabel} / day
                  </span>
                  <span className="text-[11px] text-slate-400 block">
                    ({medication.frequencyDescription})
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block">Current System Estimate</span>
                  <span className="font-semibold text-slate-800">
                    {currentCalc.currentStock} {medication.unitLabel}
                  </span>
                  <span className="text-[11px] text-slate-400 block">
                    (~{currentCalc.daysRemaining} days remaining)
                  </span>
                </div>
              </div>

              {/* Physical Count Input */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-800">
                  Actual Physical Count ({medication.unitLabel} in your possession)
                </label>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setCountedStock((prev) => Math.max(0, prev - 1))}
                    className="p-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 active:bg-slate-200"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <div className="relative flex-1">
                    <input
                      type="number"
                      min="0"
                      value={countedStock}
                      onChange={(e) => setCountedStock(Math.max(0, parseInt(e.target.value) || 0))}
                      className="w-full text-center text-xl font-bold text-slate-900 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none"
                    />
                    <span className="absolute right-3 top-3 text-xs text-slate-400 font-medium">
                      {medication.unitLabel}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setCountedStock((prev) => prev + 1)}
                    className="p-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 active:bg-slate-200"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                {/* Quick Add Refill Buttons */}
                <div className="flex items-center gap-2 pt-1">
                  <span className="text-[11px] text-slate-500 font-medium">Refill quick adds:</span>
                  <button
                    type="button"
                    onClick={() => handleRefillAdd(14)}
                    className="px-2 py-1 bg-teal-50 hover:bg-teal-100 text-teal-800 text-xs font-medium rounded-lg border border-teal-200"
                  >
                    +14 {medication.unitLabel} (2 wks)
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRefillAdd(30)}
                    className="px-2 py-1 bg-teal-50 hover:bg-teal-100 text-teal-800 text-xs font-medium rounded-lg border border-teal-200"
                  >
                    +30 {medication.unitLabel} (1 mo)
                  </button>
                </div>
              </div>

              {/* Dynamic Calculation Live Result */}
              <div
                className={`p-4 rounded-xl border transition-all ${
                  previewIsLow
                    ? 'bg-amber-50/80 border-amber-200 text-amber-950'
                    : 'bg-emerald-50/80 border-emerald-200 text-emerald-950'
                }`}
              >
                <div className="flex items-start gap-3">
                  {previewIsLow ? (
                    <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                  ) : (
                    <Calculator className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                  )}
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-xs uppercase tracking-wide">
                        {previewIsLow ? 'Low Stock Forecast' : 'Calculated Supply Forecast'}
                      </span>
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-white/80 border border-current">
                        ~{previewDaysRemaining} Days Supply
                      </span>
                    </div>
                    <p className="text-xs leading-relaxed opacity-90">
                      At {previewDaily} {medication.unitLabel}/day, your {countedStock} {medication.unitLabel} will last until approximately{' '}
                      <span className="font-semibold underline">
                        {new Date(Date.now() + previewDaysRemaining * 86400000).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric'
                        })}
                      </span>
                      .
                    </p>
                    {previewIsLow && (
                      <p className="text-[11px] font-medium text-amber-800 pt-1">
                        ⚠️ Below 3-day buffer threshold. A low-stock alert will be maintained.
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Reason selection */}
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-800">
                  Update Reason / Note
                </label>
                <input
                  type="text"
                  value={updateReason}
                  onChange={(e) => setUpdateReason(e.target.value)}
                  className="w-full text-xs text-slate-800 px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none"
                  placeholder="e.g. Counted remaining pills at home, or Picked up pharmacy refill"
                />
              </div>

              {/* Notice */}
              <div className="flex items-center gap-2 text-[11px] text-slate-500">
                <Info className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span>
                  Physical stock updates are recorded in your clinical change history and recalculate run-out dates.
                </span>
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        {!isSuccess && (
          <div className="p-4 border-t border-slate-100 bg-slate-50/70 flex items-center justify-end gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800 hover:bg-slate-200/60 rounded-xl transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              className="px-4 py-2 text-xs font-semibold text-white bg-teal-600 hover:bg-teal-700 active:bg-teal-800 rounded-xl shadow-xs transition-colors"
            >
              Confirm & Save Stock
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
