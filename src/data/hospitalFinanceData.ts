import {
  PatientInvoice,
  InvoiceBillItem,
  HospitalReceipt,
  FinancialTransaction,
  HospitalExpense,
  InsuranceClaim,
  PaymentMethod,
  PaymentStatus,
  InvoicePaymentStatus,
  ReceiptReviewStatus,
  InsuranceClaimStatus,
  ExpenseCategory,
  PatientAdvanceDeposit,
  PatientRefundRecord,
  SupplierPayable
} from '../types';
import { DEMO_PATIENTS_EXTENDED } from './hospitalDirectoryData';

// Fictional insurance providers
const INSURERS = [
  'Star Health & Allied Insurance',
  'HDFC ERGO General Insurance',
  'ICICI Lombard Health Care',
  'Care Health Insurance (Religare)',
  'Max Bupa Health Assurance',
  'Medi Assist TPA Services',
  'Bajaj Allianz Health Care',
  'The New India Assurance Co.'
];

// Reconciled invoice & finance generator for all 85+ patients
function buildFinancialDataset() {
  const invoices: PatientInvoice[] = [];
  const receipts: HospitalReceipt[] = [];
  const transactions: FinancialTransaction[] = [];
  const insuranceClaims: InsuranceClaim[] = [];

  const patients = DEMO_PATIENTS_EXTENDED;

  patients.forEach((patient, index) => {
    const invNum = 1000 + index + 1;
    const invoiceId = `inv_${invNum}`;
    const invoiceNumber = `INV-2026-0${invNum}`;
    const claimId = `clm_${2000 + index + 1}`;
    const claimNumber = `CLM-2026-0${2000 + index + 1}`;

    // Deterministic classification based on patient index
    // 0: David Vance -> Discharged, Partially paid with insurance & pending receipt
    const isDavidVance = patient.id === 'pat_david_vance';
    const profileMod = index % 10;

    let grossAmount = 0;
    const items: InvoiceBillItem[] = [];

    // Base bed / room charges
    const daysStay = patient.admissionStatus === 'admitted' ? (index % 5) + 3 : patient.admissionStatus === 'post_discharge' ? (index % 6) + 4 : 1;
    const roomRatePerDay = patient.roomNumber.includes('ICU') ? 12000 : patient.roomNumber.includes('Ward 4B') ? 4500 : patient.roomNumber.includes('Suite') ? 6000 : 3500;
    const roomTotal = roomRatePerDay * daysStay;
    items.push({
      id: `itm_${invNum}_1`,
      category: 'Room / Bed',
      description: `Inpatient Accommodation (${patient.roomNumber} × ${daysStay} days)`,
      quantity: daysStay,
      unitPrice: roomRatePerDay,
      totalAmount: roomTotal,
      date: patient.admissionDate.split('T')[0]
    });

    // Doctor Consultation fees
    const consultRate = 1800;
    const consultTotal = consultRate * daysStay;
    items.push({
      id: `itm_${invNum}_2`,
      category: 'Consultation',
      description: `Attending Physician Daily Rounds & Evaluation (${patient.primaryDoctorName})`,
      quantity: daysStay,
      unitPrice: consultRate,
      totalAmount: consultTotal,
      date: patient.admissionDate.split('T')[0]
    });

    // Diagnostics / Labs
    const labFee = 4200 + (index % 4) * 850;
    items.push({
      id: `itm_${invNum}_3`,
      category: 'Laboratory',
      description: 'Comprehensive Metabolic Panel, CBC, Coagulation Profile & C-Reactive Protein',
      quantity: 1,
      unitPrice: labFee,
      totalAmount: labFee,
      date: patient.admissionDate.split('T')[0]
    });

    // Imaging / Diagnostics
    if (index % 2 === 0 || isDavidVance) {
      const imgFee = 6500;
      items.push({
        id: `itm_${invNum}_4`,
        category: 'Imaging & Diagnostics',
        description: isDavidVance ? 'High-Resolution Abdominal Ultrasound & MRCP Biliary Surveillance' : 'High-Resolution Contrast CT Scan & Chest Radiography',
        quantity: 1,
        unitPrice: imgFee,
        totalAmount: imgFee,
        date: patient.admissionDate.split('T')[0]
      });
    }

    // Surgical & Procedures
    const hasProcedure = patient.diagnosis.includes('Surgery') || patient.diagnosis.includes('Repair') || patient.diagnosis.includes('Cholecystectomy') || patient.diagnosis.includes('Arthroplasty') || patient.diagnosis.includes('Ablation') || isDavidVance;
    if (hasProcedure) {
      const procFee = isDavidVance ? 24000 : 18000 + (index % 6) * 4000;
      items.push({
        id: `itm_${invNum}_5`,
        category: 'Surgical & Procedures',
        description: `Operating Theatre, Anesthesia & Procedure (${patient.diagnosis.split('·')[0].trim()})`,
        quantity: 1,
        unitPrice: procFee,
        totalAmount: procFee,
        date: patient.admissionDate.split('T')[0]
      });
    }

    // Pharmacy & Consumables
    const pharmaFee = 3800 + (index % 5) * 1200;
    items.push({
      id: `itm_${invNum}_6`,
      category: 'Pharmacy & Supplies',
      description: 'Inpatient Medications, IV Antibiotics, Infusions & Sterile Surgical Dressings',
      quantity: 1,
      unitPrice: pharmaFee,
      totalAmount: pharmaFee,
      date: patient.admissionDate.split('T')[0]
    });

    // Nursing & Monitoring Services
    const nursingFee = 1500 * daysStay;
    items.push({
      id: `itm_${invNum}_7`,
      category: 'Nursing & Care Services',
      description: `24/7 Clinical Nursing Monitoring & MAR Administration (${patient.assignedNurseName})`,
      quantity: daysStay,
      unitPrice: 1500,
      totalAmount: nursingFee,
      date: patient.admissionDate.split('T')[0]
    });

    grossAmount = items.reduce((sum, item) => sum + item.totalAmount, 0);

    // Discounts
    let discountAmount = 0;
    let discountReason = undefined;
    if (index % 7 === 0) {
      discountAmount = Math.round(grossAmount * 0.05);
      discountReason = 'Senior Citizen Healthcare Subsidy (5%)';
    } else if (index % 11 === 0) {
      discountAmount = 2500;
      discountReason = 'Hospital Trust Community Care Assistance';
    }

    const netAmount = grossAmount - discountAmount;

    // Has Insurance? ~55% of patients
    const hasInsurance = index % 2 === 0 || isDavidVance || profileMod === 1 || profileMod === 3;
    let insuranceResp = 0;
    let patientResp = netAmount;

    if (hasInsurance) {
      // Insurance takes 60% - 75%
      const insRatio = isDavidVance ? 0.60 : 0.65;
      insuranceResp = Math.round(netAmount * insRatio);
      patientResp = netAmount - insuranceResp;
    }

    let amountPaidByPatient = 0;
    let amountPaidByInsurance = 0;
    let refundedAmount = 0;
    let invStatus: InvoicePaymentStatus = 'Pending';
    let lastPaymentDate: string | undefined = undefined;
    const invReceiptIds: string[] = [];

    // Financial profiles based on index:
    // Profile 0 (and David Vance): Insurance approved pending settlement, patient paid partially with pending review receipt!
    // Profile 1, 2, 3: Fully paid (both patient & insurance settled)
    // Profile 4: Partially paid by patient
    // Profile 5: Overdue / Pending patient balance
    // Profile 6: Discharged settled
    // Profile 7: Refunded arrangement
    // Profile 8: Insurance pending review
    // Profile 9: Fully paid by patient directly (no insurance)

    if (isDavidVance) {
      // David Vance: Net bill e.g. ~48,000, Insurance 28,000 pending, Patient responsibility ~20,000
      // Patient paid 12,000 via UPI (receipt RCP-2026-08421 - Pending Review!)
      amountPaidByPatient = 12000;
      amountPaidByInsurance = 0; // Not received yet!
      invStatus = 'Partially Paid';
      lastPaymentDate = '2026-10-09T14:30:00Z';

      // Patient payment transaction
      const txnId = `txn_${invNum}_1`;
      transactions.push({
        id: txnId,
        transactionType: 'Patient Payment',
        amount: 12000,
        date: '2026-10-09T14:30:00Z',
        paymentMethod: 'UPI',
        status: 'Completed',
        patientId: patient.id,
        patientName: patient.name,
        invoiceId,
        invoiceNumber,
        encounterId: patient.currentEncounterId,
        receiptNumber: 'RCP-2026-08421',
        paymentReference: 'UPI/AXIS/ref_9824018239',
        payerOrPayee: 'David Vance',
        recordedBy: 'Marcus Thorne, MHA',
        notes: 'Co-pay and initial inpatient advance deposit via UPI'
      });

      // Crucial seed receipt for David Vance with 'Pending Review'!
      const rcptId = 'rcpt_vance_01';
      invReceiptIds.push(rcptId);
      receipts.push({
        id: rcptId,
        receiptNumber: 'RCP-2026-08421',
        invoiceId,
        invoiceNumber,
        transactionId: txnId,
        patientId: patient.id,
        patientName: patient.name,
        encounterId: patient.currentEncounterId,
        date: '2026-10-09T14:30:00Z',
        amount: 12000,
        paymentMethod: 'UPI',
        paymentStatus: 'Completed',
        reviewStatus: 'Pending Review', // Seeded in Pending Review for QA workflow!
        reviewHistory: [
          {
            id: 'rev_vance_init',
            previousStatus: 'Pending Review',
            newStatus: 'Pending Review',
            reviewer: 'System Billing Dispatch',
            timestamp: '2026-10-09T14:30:00Z',
            notes: 'Initial electronic receipt generated. Awaiting Hospital Finance desk review.'
          }
        ],
        payerName: 'David Vance',
        paymentReference: 'UPI: ref_9824018239',
        notes: 'Pre-discharge co-payment deposit'
      });

      // Insurance claim for Vance: Under Review / Approved pending payment
      insuranceClaims.push({
        id: claimId,
        claimNumber,
        insurerName: 'Star Health & Allied Insurance',
        policyNumberMasked: 'POL-***-84920',
        patientId: patient.id,
        patientName: patient.name,
        mrn: patient.mrn,
        encounterId: patient.currentEncounterId,
        invoiceId,
        invoiceNumber,
        totalBillAmount: netAmount,
        claimAmount: insuranceResp,
        coverageAmount: 500000,
        approvedAmount: insuranceResp,
        amountReceived: 0, // Pending settlement!
        patientResponsibility: patientResp,
        submissionDate: '2026-10-06T10:00:00Z',
        lastUpdatedDate: '2026-10-09T16:00:00Z',
        status: 'Payment Pending',
        documentChecklist: {
          policyCopyVerified: true,
          hospitalBillsAttached: true,
          dischargeSummaryAttached: true,
          itemizedPharmacyBreakdown: true,
          preAuthApprovalLetter: true
        },
        reviewNotes: 'Initial cashless pre-authorization approved for ₹' + insuranceResp.toLocaleString() + '. Awaiting final electronic fund remittance from insurer clearinghouse.',
        auditHistory: [
          {
            id: `clm_aud_${invNum}_1`,
            previousStatus: 'Submitted',
            newStatus: 'Under Review',
            updatedBy: 'Insurance Desk Lead',
            timestamp: '2026-10-07T11:00:00Z',
            reason: 'TPA documents submitted'
          },
          {
            id: `clm_aud_${invNum}_2`,
            previousStatus: 'Under Review',
            newStatus: 'Payment Pending',
            updatedBy: 'Star Health TPA Medical Adjudicator',
            timestamp: '2026-10-09T15:30:00Z',
            reason: 'Claim approved in full. Remittance cycle scheduled.'
          }
        ]
      });

    } else if (profileMod === 1 || profileMod === 2 || profileMod === 6) {
      // Fully settled (either patient only or insurance + patient)
      if (hasInsurance) {
        amountPaidByInsurance = insuranceResp;
        amountPaidByPatient = patientResp;

        // Insurance settlement transaction
        const txnIns = `txn_${invNum}_ins`;
        transactions.push({
          id: txnIns,
          transactionType: 'Insurance Settlement',
          amount: insuranceResp,
          date: '2026-10-08T11:15:00Z',
          paymentMethod: 'Insurance Settlement',
          status: 'Completed',
          patientId: patient.id,
          patientName: patient.name,
          invoiceId,
          invoiceNumber,
          encounterId: patient.currentEncounterId,
          paymentReference: `NEFT/TPA/SETTLE-${invNum}`,
          payerOrPayee: INSURERS[index % INSURERS.length],
          recordedBy: 'Finance Desk Admin',
          notes: 'Full cashless claim settlement remittance received'
        });

        // Patient co-pay transaction
        const txnPat = `txn_${invNum}_pat`;
        const method: PaymentMethod = index % 3 === 0 ? 'Credit Card' : index % 3 === 1 ? 'UPI' : 'Debit Card';
        transactions.push({
          id: txnPat,
          transactionType: 'Patient Payment',
          amount: patientResp,
          date: '2026-10-08T14:00:00Z',
          paymentMethod: method,
          status: 'Completed',
          patientId: patient.id,
          patientName: patient.name,
          invoiceId,
          invoiceNumber,
          encounterId: patient.currentEncounterId,
          receiptNumber: `RCP-2026-0${invNum}P`,
          paymentReference: `${method}: ref_${invNum}***`,
          payerOrPayee: patient.name,
          recordedBy: 'Finance Desk Admin',
          notes: 'Patient co-payment cleared in full'
        });

        const rcptId = `rcpt_${invNum}_1`;
        invReceiptIds.push(rcptId);
        receipts.push({
          id: rcptId,
          receiptNumber: `RCP-2026-0${invNum}P`,
          invoiceId,
          invoiceNumber,
          transactionId: txnPat,
          patientId: patient.id,
          patientName: patient.name,
          encounterId: patient.currentEncounterId,
          date: '2026-10-08T14:00:00Z',
          amount: patientResp,
          paymentMethod: method,
          paymentStatus: 'Completed',
          reviewStatus: 'Accepted',
          reviewedBy: 'Marcus Thorne, MHA',
          reviewedAt: '2026-10-08T16:00:00Z',
          reviewHistory: [
            {
              id: `rh_${invNum}_1`,
              previousStatus: 'Pending Review',
              newStatus: 'Accepted',
              reviewer: 'Marcus Thorne, MHA',
              timestamp: '2026-10-08T16:00:00Z',
              notes: 'Verified against bank gateway batch statement'
            }
          ],
          payerName: patient.name,
          paymentReference: `${method}: ref_${invNum}***`
        });

        insuranceClaims.push({
          id: claimId,
          claimNumber,
          insurerName: INSURERS[index % INSURERS.length],
          policyNumberMasked: `POL-***-${8000 + index}`,
          patientId: patient.id,
          patientName: patient.name,
          mrn: patient.mrn,
          encounterId: patient.currentEncounterId,
          invoiceId,
          invoiceNumber,
          totalBillAmount: netAmount,
          claimAmount: insuranceResp,
          coverageAmount: 400000,
          approvedAmount: insuranceResp,
          amountReceived: insuranceResp,
          patientResponsibility: patientResp,
          submissionDate: '2026-10-05T09:00:00Z',
          lastUpdatedDate: '2026-10-08T11:15:00Z',
          status: 'Settled',
          documentChecklist: {
            policyCopyVerified: true,
            hospitalBillsAttached: true,
            dischargeSummaryAttached: true,
            itemizedPharmacyBreakdown: true,
            preAuthApprovalLetter: true
          },
          reviewNotes: 'Claim fully processed and reconciled.',
          auditHistory: [
            {
              id: `clm_aud_${invNum}_1`,
              previousStatus: 'Approved',
              newStatus: 'Settled',
              updatedBy: 'Finance Settlement Desk',
              timestamp: '2026-10-08T11:15:00Z',
              reason: 'Electronic remittance credited to hospital treasury account'
            }
          ]
        });

      } else {
        // Self-pay fully paid
        amountPaidByPatient = netAmount;
        const txnId = `txn_${invNum}_full`;
        const method: PaymentMethod = index % 2 === 0 ? 'UPI' : 'Bank Transfer';
        transactions.push({
          id: txnId,
          transactionType: 'Patient Payment',
          amount: netAmount,
          date: '2026-10-09T10:30:00Z',
          paymentMethod: method,
          status: 'Completed',
          patientId: patient.id,
          patientName: patient.name,
          invoiceId,
          invoiceNumber,
          encounterId: patient.currentEncounterId,
          receiptNumber: `RCP-2026-0${invNum}`,
          paymentReference: `${method}: ref_${invNum}***`,
          payerOrPayee: patient.name,
          recordedBy: 'Hospital Cashier Desk',
          notes: 'Full self-pay settlement'
        });

        const rcptId = `rcpt_${invNum}_1`;
        invReceiptIds.push(rcptId);
        // Half accepted, half pending review for testing
        const revSt: ReceiptReviewStatus = index % 4 === 0 ? 'Pending Review' : 'Accepted';
        receipts.push({
          id: rcptId,
          receiptNumber: `RCP-2026-0${invNum}`,
          invoiceId,
          invoiceNumber,
          transactionId: txnId,
          patientId: patient.id,
          patientName: patient.name,
          encounterId: patient.currentEncounterId,
          date: '2026-10-09T10:30:00Z',
          amount: netAmount,
          paymentMethod: method,
          paymentStatus: 'Completed',
          reviewStatus: revSt,
          reviewedBy: revSt === 'Accepted' ? 'Finance Officer' : undefined,
          reviewedAt: revSt === 'Accepted' ? '2026-10-09T12:00:00Z' : undefined,
          reviewHistory: [
            {
              id: `rh_${invNum}_1`,
              previousStatus: 'Pending Review',
              newStatus: revSt,
              reviewer: revSt === 'Accepted' ? 'Finance Officer' : 'System Billing Dispatch',
              timestamp: '2026-10-09T10:30:00Z',
              notes: revSt === 'Accepted' ? 'Approved against counter receipt' : 'Awaiting admin audit'
            }
          ],
          payerName: patient.name,
          paymentReference: `${method}: ref_${invNum}***`
        });
      }

      invStatus = 'Paid';
      lastPaymentDate = '2026-10-09T10:30:00Z';

    } else if (profileMod === 3 || profileMod === 4) {
      // Partially Paid
      amountPaidByPatient = Math.round(patientResp * 0.45);
      const txnId = `txn_${invNum}_part`;
      const method: PaymentMethod = 'UPI';
      transactions.push({
        id: txnId,
        transactionType: 'Patient Payment',
        amount: amountPaidByPatient,
        date: '2026-10-10T11:00:00Z',
        paymentMethod: method,
        status: 'Completed',
        patientId: patient.id,
        patientName: patient.name,
        invoiceId,
        invoiceNumber,
        encounterId: patient.currentEncounterId,
        receiptNumber: `RCP-2026-0${invNum}A`,
        paymentReference: `UPI: ref_${invNum}***`,
        payerOrPayee: patient.name,
        recordedBy: 'Billing Counter',
        notes: 'Partial interim payment'
      });

      const rcptId = `rcpt_${invNum}_1`;
      invReceiptIds.push(rcptId);
      receipts.push({
        id: rcptId,
        receiptNumber: `RCP-2026-0${invNum}A`,
        invoiceId,
        invoiceNumber,
        transactionId: txnId,
        patientId: patient.id,
        patientName: patient.name,
        encounterId: patient.currentEncounterId,
        date: '2026-10-10T11:00:00Z',
        amount: amountPaidByPatient,
        paymentMethod: method,
        paymentStatus: 'Completed',
        reviewStatus: 'Pending Review', // Seeded in Pending Review
        reviewHistory: [
          {
            id: `rh_${invNum}_1`,
            previousStatus: 'Pending Review',
            newStatus: 'Pending Review',
            reviewer: 'Billing Counter',
            timestamp: '2026-10-10T11:00:00Z',
            notes: 'Interim patient receipt pending review'
          }
        ],
        payerName: patient.name,
        paymentReference: `UPI: ref_${invNum}***`
      });

      invStatus = 'Partially Paid';
      lastPaymentDate = '2026-10-10T11:00:00Z';

      if (hasInsurance) {
        insuranceClaims.push({
          id: claimId,
          claimNumber,
          insurerName: INSURERS[index % INSURERS.length],
          policyNumberMasked: `POL-***-${8000 + index}`,
          patientId: patient.id,
          patientName: patient.name,
          mrn: patient.mrn,
          encounterId: patient.currentEncounterId,
          invoiceId,
          invoiceNumber,
          totalBillAmount: netAmount,
          claimAmount: insuranceResp,
          coverageAmount: 300000,
          approvedAmount: insuranceResp,
          amountReceived: 0,
          patientResponsibility: patientResp,
          submissionDate: '2026-10-08T10:00:00Z',
          lastUpdatedDate: '2026-10-10T09:00:00Z',
          status: 'Under Review',
          documentChecklist: {
            policyCopyVerified: true,
            hospitalBillsAttached: true,
            dischargeSummaryAttached: false,
            itemizedPharmacyBreakdown: true,
            preAuthApprovalLetter: true
          },
          reviewNotes: 'Pending final clinical documentation.',
          auditHistory: []
        });
      }

    } else if (profileMod === 5) {
      // Overdue / Unpaid pending
      amountPaidByPatient = 0;
      amountPaidByInsurance = 0;
      invStatus = patient.admissionStatus === 'post_discharge' ? 'Overdue' : 'Pending';

      // Pending receipt for simulation
      const rcptId = `rcpt_${invNum}_pnd`;
      invReceiptIds.push(rcptId);
      receipts.push({
        id: rcptId,
        receiptNumber: `RCP-2026-0${invNum}PND`,
        invoiceId,
        invoiceNumber,
        transactionId: `txn_${invNum}_pending`,
        patientId: patient.id,
        patientName: patient.name,
        encounterId: patient.currentEncounterId,
        date: '2026-10-10T08:00:00Z',
        amount: Math.round(netAmount * 0.2),
        paymentMethod: 'UPI',
        paymentStatus: 'Pending', // Payment status is Pending!
        reviewStatus: 'Pending Review',
        reviewHistory: [
          {
            id: `rh_${invNum}_pnd`,
            previousStatus: 'Pending Review',
            newStatus: 'Pending Review',
            reviewer: 'System Billing Dispatch',
            timestamp: '2026-10-10T08:00:00Z',
            notes: 'Pending gateway webhook confirmation'
          }
        ],
        payerName: patient.name,
        paymentReference: 'UPI: payment_link_initiated'
      });

    } else if (profileMod === 7) {
      // Refund scenario: Patient paid e.g. 25,000, refunded 5,000 for canceled lab/service
      const initialDeposit = 25000;
      const refundAmt = 5000;
      amountPaidByPatient = initialDeposit;
      refundedAmount = refundAmt;

      const txnId1 = `txn_${invNum}_dep`;
      transactions.push({
        id: txnId1,
        transactionType: 'Patient Payment',
        amount: initialDeposit,
        date: '2026-10-07T09:00:00Z',
        paymentMethod: 'Credit Card',
        status: 'Partially Refunded',
        patientId: patient.id,
        patientName: patient.name,
        invoiceId,
        invoiceNumber,
        encounterId: patient.currentEncounterId,
        receiptNumber: `RCP-2026-0${invNum}DEP`,
        paymentReference: 'Card: **** 3812',
        payerOrPayee: patient.name,
        recordedBy: 'Admissions Counter',
        notes: 'Initial admission deposit'
      });

      const txnId2 = `txn_${invNum}_ref`;
      transactions.push({
        id: txnId2,
        transactionType: 'Refund',
        amount: refundAmt,
        date: '2026-10-09T15:00:00Z',
        paymentMethod: 'Credit Card',
        status: 'Completed',
        patientId: patient.id,
        patientName: patient.name,
        invoiceId,
        invoiceNumber,
        encounterId: patient.currentEncounterId,
        paymentReference: 'Refund-Card: **** 3812',
        payerOrPayee: patient.name,
        recordedBy: 'Finance Supervisor',
        notes: 'Refund for canceled advanced MRI imaging not performed'
      });

      const rcptId = `rcpt_${invNum}_dep`;
      invReceiptIds.push(rcptId);
      receipts.push({
        id: rcptId,
        receiptNumber: `RCP-2026-0${invNum}DEP`,
        invoiceId,
        invoiceNumber,
        transactionId: txnId1,
        patientId: patient.id,
        patientName: patient.name,
        encounterId: patient.currentEncounterId,
        date: '2026-10-07T09:00:00Z',
        amount: initialDeposit,
        paymentMethod: 'Credit Card',
        paymentStatus: 'Partially Refunded',
        reviewStatus: 'Accepted',
        reviewedBy: 'Finance Supervisor',
        reviewedAt: '2026-10-07T14:00:00Z',
        reviewHistory: [
          {
            id: `rh_${invNum}_dep`,
            previousStatus: 'Pending Review',
            newStatus: 'Accepted',
            reviewer: 'Finance Supervisor',
            timestamp: '2026-10-07T14:00:00Z',
            notes: 'Initial deposit verified'
          }
        ],
        payerName: patient.name,
        paymentReference: 'Card: **** 3812'
      });

      invStatus = 'Partially Paid';
      lastPaymentDate = '2026-10-09T15:00:00Z';

    } else if (profileMod === 8) {
      // Insurance Pending
      amountPaidByPatient = Math.round(patientResp * 0.2);
      amountPaidByInsurance = 0;
      invStatus = 'Insurance Pending';

      if (hasInsurance) {
        insuranceClaims.push({
          id: claimId,
          claimNumber,
          insurerName: INSURERS[index % INSURERS.length],
          policyNumberMasked: `POL-***-${8000 + index}`,
          patientId: patient.id,
          patientName: patient.name,
          mrn: patient.mrn,
          encounterId: patient.currentEncounterId,
          invoiceId,
          invoiceNumber,
          totalBillAmount: netAmount,
          claimAmount: insuranceResp,
          coverageAmount: 450000,
          approvedAmount: 0,
          amountReceived: 0,
          patientResponsibility: patientResp,
          submissionDate: '2026-10-10T14:00:00Z',
          lastUpdatedDate: '2026-10-11T09:30:00Z',
          status: 'Submitted',
          documentChecklist: {
            policyCopyVerified: true,
            hospitalBillsAttached: true,
            dischargeSummaryAttached: false,
            itemizedPharmacyBreakdown: true,
            preAuthApprovalLetter: false
          },
          reviewNotes: 'Initial cashless pre-authorization request submitted.',
          auditHistory: [
            {
              id: `clm_aud_${invNum}_sub`,
              previousStatus: 'Ready to Submit',
              newStatus: 'Submitted',
              updatedBy: 'Insurance Desk',
              timestamp: '2026-10-10T14:00:00Z',
              reason: 'Portal e-filing completed'
            }
          ]
        });
      }

    } else {
      // Default: Paid majority with small remaining
      amountPaidByPatient = patientResp;
      amountPaidByInsurance = 0;
      invStatus = 'Partially Paid';
      lastPaymentDate = '2026-10-10T16:00:00Z';
    }

    // Reconciled Outstanding Balance Calculation:
    // Outstanding = Net Bill - (Patient Payments - Refunds) - Insurance Received - Approved Insurance (not owed by patient)
    // Patient Outstanding = Patient Responsibility - (Patient Payments - Refunds)
    // Insurance Outstanding = Insurance Responsibility - Insurance Received
    const netPatientPaid = Math.max(0, amountPaidByPatient - refundedAmount);
    const patientOutstanding = Math.max(0, patientResp - netPatientPaid);
    const insuranceOutstanding = Math.max(0, insuranceResp - amountPaidByInsurance);
    const totalOutstandingBalance = patientOutstanding + insuranceOutstanding;

    // Push reconciled invoice
    invoices.push({
      id: invoiceId,
      invoiceNumber,
      patientId: patient.id,
      patientName: patient.name,
      mrn: patient.mrn,
      encounterId: patient.currentEncounterId,
      department: patient.diagnosis.includes('Surgery') ? 'General & HPB Surgery' : patient.diagnosis.includes('TKR') || patient.diagnosis.includes('THR') ? 'Orthopedics' : patient.diagnosis.includes('Ablation') ? 'Cardiology' : 'Internal Medicine',
      admissionDate: patient.admissionDate.split('T')[0],
      dischargeDate: patient.dischargeDate ? patient.dischargeDate.split('T')[0] : undefined,
      issueDate: patient.admissionDate.split('T')[0],
      dueDate: '2026-10-25',
      items,
      grossAmount,
      discountAmount,
      discountReason,
      netAmount,
      insuranceResponsibility: insuranceResp,
      patientResponsibility: patientResp,
      amountPaidByPatient: netPatientPaid,
      amountPaidByInsurance,
      refundedAmount,
      outstandingBalance: totalOutstandingBalance,
      status: invStatus,
      lastPaymentDate,
      receiptIds: invReceiptIds,
      claimId: hasInsurance ? claimId : undefined
    });
  });

  // Seed at least 36 historical hospital operating expenses spanning today, this week, this month, last month
  const expenses: HospitalExpense[] = [
    // Today (2026-10-11)
    {
      id: 'exp_101',
      expenseDate: '2026-10-11',
      category: 'Medical Supplies',
      description: 'Sterile Laparoscopic Trocar Packs & Titanium Suture Clips (Batch 482)',
      supplierOrPayee: 'Medtronic Surgical Supplies Ltd.',
      amount: 48500,
      paymentMethod: 'Bank Transfer',
      status: 'Completed',
      invoiceReference: 'SUPP-2026-90412',
      recordedBy: 'Marcus Thorne, MHA',
      notes: 'Urgent restocking for Surgical Theater 3 & 4'
    },
    {
      id: 'exp_102',
      expenseDate: '2026-10-11',
      category: 'Utilities & Facilities',
      description: 'Medical Oxygen Bulk Liquid Tank Refill (4,000 Liters Cryogenic)',
      supplierOrPayee: 'Linde Gas Healthcare Solutions',
      amount: 72000,
      paymentMethod: 'Bank Transfer',
      status: 'Completed',
      invoiceReference: 'OXY-OCT-2026-18',
      recordedBy: 'Facilities Director',
      notes: 'Central ICU and Operating Suite primary supply refill'
    },
    {
      id: 'exp_103',
      expenseDate: '2026-10-11',
      category: 'Pharmacy Stock',
      description: 'Emergency Crash Cart Ampoules & Low-Molecular-Weight Heparin Injections',
      supplierOrPayee: 'Sun Pharma Institutional Sales',
      amount: 34200,
      paymentMethod: 'Bank Transfer',
      status: 'Completed',
      invoiceReference: 'PHARM-2026-4412',
      recordedBy: 'Chief Pharmacist'
    },

    // This week (2026-10-06 to 2026-10-10)
    {
      id: 'exp_104',
      expenseDate: '2026-10-10',
      category: 'Laboratory Services',
      description: 'Microbiology Automated Blood Culture Bottles & Gram Staining Reagents',
      supplierOrPayee: 'bioMérieux Diagnostic India',
      amount: 28900,
      paymentMethod: 'Bank Transfer',
      status: 'Completed',
      invoiceReference: 'LAB-2026-10492',
      recordedBy: 'Lab Operations Manager'
    },
    {
      id: 'exp_105',
      expenseDate: '2026-10-09',
      category: 'Payroll & Clinical Staff',
      description: 'Locum Surgical Specialist Coverage & On-Call Anesthesiology Shift Pool',
      supplierOrPayee: 'St. Jude Clinical Staffing Services',
      amount: 145000,
      paymentMethod: 'Bank Transfer',
      status: 'Completed',
      invoiceReference: 'PAY-STJ-OCT-WK1',
      recordedBy: 'Marcus Thorne, MHA',
      notes: 'Weekend emergency surgical on-call cross-coverage stipends'
    },
    {
      id: 'exp_106',
      expenseDate: '2026-10-08',
      category: 'Equipment & Maintenance',
      description: 'Siemens 1.5T MRI Scanner Quarterly Comprehensive Preventive Maintenance',
      supplierOrPayee: 'Siemens Healthineers Service Division',
      amount: 88000,
      paymentMethod: 'Bank Transfer',
      status: 'Completed',
      invoiceReference: 'MAINT-MRI-2026-Q4',
      recordedBy: 'Biomedical Engineering Head'
    },
    {
      id: 'exp_107',
      expenseDate: '2026-10-08',
      category: 'Pharmacy Stock',
      description: 'Broad-Spectrum IV Antibiotics (Meropenem, Piperacillin-Tazobactam)',
      supplierOrPayee: 'Cipla Institutional Hospital Division',
      amount: 62400,
      paymentMethod: 'Bank Transfer',
      status: 'Completed',
      invoiceReference: 'CIP-2026-8910',
      recordedBy: 'Chief Pharmacist'
    },
    {
      id: 'exp_108',
      expenseDate: '2026-10-07',
      category: 'Medical Supplies',
      description: 'Disposable Negative Pressure Wound Therapy (NPWT) Foam Canisters',
      supplierOrPayee: '3M Health Care India',
      amount: 21500,
      paymentMethod: 'Credit Card',
      status: 'Completed',
      invoiceReference: '3M-MED-2026-77',
      recordedBy: 'Wound Care Lead'
    },
    {
      id: 'exp_109',
      expenseDate: '2026-10-06',
      category: 'Administration & Compliance',
      description: 'Hospital Bio-Medical Waste Handling & Environmental Compliance Audit Fee',
      supplierOrPayee: 'State Pollution Control Authorized Handler',
      amount: 18500,
      paymentMethod: 'Bank Transfer',
      status: 'Completed',
      invoiceReference: 'BMW-2026-1002',
      recordedBy: 'Compliance Officer'
    },
    {
      id: 'exp_110',
      expenseDate: '2026-10-06',
      category: 'Other Operating Expenses',
      description: 'Hospital Inpatient Dietary Raw Provisions & Therapeutic Meal Ingredients',
      supplierOrPayee: 'Metro Fresh Institutional Food Catering',
      amount: 32000,
      paymentMethod: 'Bank Transfer',
      status: 'Completed',
      invoiceReference: 'DIET-OCT-2026-06',
      recordedBy: 'Dietary Services Lead'
    },

    // Earlier this month (2026-10-01 to 2026-10-05)
    {
      id: 'exp_111',
      expenseDate: '2026-10-05',
      category: 'Utilities & Facilities',
      description: 'Monthly Electric Power Grid Utility Consumption (Hospital Substation)',
      supplierOrPayee: 'Municipal Power Distribution Utility',
      amount: 185000,
      paymentMethod: 'Bank Transfer',
      status: 'Completed',
      invoiceReference: 'POW-2026-OCT-MAIN',
      recordedBy: 'Facilities Director'
    },
    {
      id: 'exp_112',
      expenseDate: '2026-10-04',
      category: 'Medical Supplies',
      description: 'IV Cannulas, Infusion Sets, Syringes & Blood Collection Tubes (5,000 units)',
      supplierOrPayee: 'Becton Dickinson India Pvt Ltd',
      amount: 38400,
      paymentMethod: 'Bank Transfer',
      status: 'Completed',
      invoiceReference: 'BD-2026-9921',
      recordedBy: 'Central Stores Head'
    },
    {
      id: 'exp_113',
      expenseDate: '2026-10-03',
      category: 'Laboratory Services',
      description: 'Histopathology Automated Cassettes & Immunohistochemistry Reagent Panels',
      supplierOrPayee: 'Roche Diagnostics Solutions',
      amount: 45000,
      paymentMethod: 'Bank Transfer',
      status: 'Completed',
      invoiceReference: 'RCH-HISTO-2026-03',
      recordedBy: 'Lab Operations Manager'
    },
    {
      id: 'exp_114',
      expenseDate: '2026-10-02',
      category: 'Administration & Compliance',
      description: 'Hospital Electronic Health Record & Cloud Telemetry Software Licensing',
      supplierOrPayee: 'AegisCloud Enterprise Systems',
      amount: 55000,
      paymentMethod: 'Bank Transfer',
      status: 'Completed',
      invoiceReference: 'SaaS-AEGIS-2026-10',
      recordedBy: 'IT Infrastructure Lead'
    },
    {
      id: 'exp_115',
      expenseDate: '2026-10-01',
      category: 'Equipment & Maintenance',
      description: 'Operating Theatre Surgical Autoclave Steam Sterilizer Annual Calibration',
      supplierOrPayee: 'Tuttnauer Sterilization Services',
      amount: 27500,
      paymentMethod: 'Bank Transfer',
      status: 'Completed',
      invoiceReference: 'STER-2026-081',
      recordedBy: 'Central Sterile Supply Head'
    },

    // Last Month (September 2026)
    {
      id: 'exp_116',
      expenseDate: '2026-09-30',
      category: 'Payroll & Clinical Staff',
      description: 'Registered Nurses & Inpatient Allied Staff Monthly Salary Disbursal (Sept)',
      supplierOrPayee: 'St. Jude Metropolitan Payroll Escrow',
      amount: 520000,
      paymentMethod: 'Bank Transfer',
      status: 'Completed',
      invoiceReference: 'PAY-NURS-2026-09',
      recordedBy: 'Finance Controller'
    },
    {
      id: 'exp_117',
      expenseDate: '2026-09-28',
      category: 'Pharmacy Stock',
      description: 'Cardiovascular Medications, Antihypertensives & Antiplatelet Stock',
      supplierOrPayee: 'Torrent Pharmaceuticals Ltd.',
      amount: 58000,
      paymentMethod: 'Bank Transfer',
      status: 'Completed',
      invoiceReference: 'TOR-2026-0928',
      recordedBy: 'Chief Pharmacist'
    },
    {
      id: 'exp_118',
      expenseDate: '2026-09-25',
      category: 'Medical Supplies',
      description: 'Orthopedic Prosthetic Components & Titanium Bone Plates / Screws',
      supplierOrPayee: 'Stryker Orthopaedics India',
      amount: 112000,
      paymentMethod: 'Bank Transfer',
      status: 'Completed',
      invoiceReference: 'STRYK-2026-0925',
      recordedBy: 'Orthopedic Department Lead'
    },
    {
      id: 'exp_119',
      expenseDate: '2026-09-22',
      category: 'Utilities & Facilities',
      description: 'Hospital High-Pressure Water Supply & Effluent Treatment Plant Maintenance',
      supplierOrPayee: 'Metro Water & Environmental Board',
      amount: 24000,
      paymentMethod: 'Bank Transfer',
      status: 'Completed',
      invoiceReference: 'WTR-2026-0922',
      recordedBy: 'Facilities Director'
    },
    {
      id: 'exp_120',
      expenseDate: '2026-09-20',
      category: 'Laboratory Services',
      description: 'Specialized Reference Genetic Testing & Flow Cytometry Leukocyte Analysis',
      supplierOrPayee: 'OncoQuest Reference Laboratories',
      amount: 36000,
      paymentMethod: 'Bank Transfer',
      status: 'Completed',
      invoiceReference: 'ONCO-REF-2026-09',
      recordedBy: 'Lab Operations Manager'
    },
    {
      id: 'exp_121',
      expenseDate: '2026-09-18',
      category: 'Equipment & Maintenance',
      description: 'GE Healthcare ICU Ventilator Sensor Replacements & Flow Sensor Kits',
      supplierOrPayee: 'Wipro GE Healthcare India',
      amount: 42000,
      paymentMethod: 'Bank Transfer',
      status: 'Completed',
      invoiceReference: 'GE-VENT-2026-09',
      recordedBy: 'Biomedical Engineering Head'
    },
    {
      id: 'exp_122',
      expenseDate: '2026-09-15',
      category: 'Other Operating Expenses',
      description: 'Hospital Sterilized Linen & Patient Gowns Commercial Laundry Service',
      supplierOrPayee: 'CleanCare Healthcare Linen Services',
      amount: 28000,
      paymentMethod: 'Bank Transfer',
      status: 'Completed',
      invoiceReference: 'LINEN-2026-0915',
      recordedBy: 'Hospital Operations Lead'
    },
    {
      id: 'exp_123',
      expenseDate: '2026-09-12',
      category: 'Medical Supplies',
      description: 'Central Venous Catheters, Arterial Line Kits & Hemodialysis Tubing',
      supplierOrPayee: 'Teleflex Medical India',
      amount: 39500,
      paymentMethod: 'Bank Transfer',
      status: 'Completed',
      invoiceReference: 'TLX-2026-0912',
      recordedBy: 'ICU Core Lead'
    },
    {
      id: 'exp_124',
      expenseDate: '2026-09-10',
      category: 'Administration & Compliance',
      description: 'National Hospital Accreditation Board (NABH) Surveillance Inspection Fee',
      supplierOrPayee: 'Quality Council of India',
      amount: 45000,
      paymentMethod: 'Bank Transfer',
      status: 'Completed',
      invoiceReference: 'NABH-SURV-2026',
      recordedBy: 'Marcus Thorne, MHA'
    },
    {
      id: 'exp_125',
      expenseDate: '2026-09-08',
      category: 'Utilities & Facilities',
      description: 'Emergency Generator Diesel Fuel Tanker Delivery (1,500 Liters High-Speed Diesel)',
      supplierOrPayee: 'Bharat Petroleum Institutional Depot',
      amount: 48000,
      paymentMethod: 'Bank Transfer',
      status: 'Completed',
      invoiceReference: 'DSL-2026-0908',
      recordedBy: 'Facilities Director'
    },
    {
      id: 'exp_126',
      expenseDate: '2026-09-05',
      category: 'Pharmacy Stock',
      description: 'Inhalation Anesthetic Agents (Sevoflurane & Isoflurane Vaporizer Bottles)',
      supplierOrPayee: 'Baxter Healthcare Corporation',
      amount: 52000,
      paymentMethod: 'Bank Transfer',
      status: 'Completed',
      invoiceReference: 'BAX-ANES-2026-09',
      recordedBy: 'Chief Pharmacist'
    },
    {
      id: 'exp_127',
      expenseDate: '2026-09-02',
      category: 'Laboratory Services',
      description: 'Arterial Blood Gas (ABG) Sensor Cartridges & Calibration Solutions',
      supplierOrPayee: 'Radiometer Medical India',
      amount: 31000,
      paymentMethod: 'Bank Transfer',
      status: 'Completed',
      invoiceReference: 'ABG-2026-0902',
      recordedBy: 'Lab Operations Manager'
    },

    // A few pending expenses for verification testing
    {
      id: 'exp_128',
      expenseDate: '2026-10-11',
      category: 'Medical Supplies',
      description: 'Orthopedic Arthroscopy Cannulas & Disposable Shaver Blades (Ordered)',
      supplierOrPayee: 'Smith & Nephew Healthcare',
      amount: 36000,
      paymentMethod: 'Bank Transfer',
      status: 'Pending',
      invoiceReference: 'PO-S&N-2026-108',
      recordedBy: 'Central Stores Lead',
      notes: 'Pending delivery verification before invoice payment release'
    },
    {
      id: 'exp_129',
      expenseDate: '2026-10-10',
      category: 'Equipment & Maintenance',
      description: 'Cardiac Telemetry Monitor Battery Replacement Kits (Awaiting PO Sign-off)',
      supplierOrPayee: 'Mindray Biomedical Electronics',
      amount: 19500,
      paymentMethod: 'Bank Transfer',
      status: 'Pending',
      invoiceReference: 'PO-MIND-2026-09',
      recordedBy: 'Biomedical Engineering Head'
    }
  ];

  return {
    invoices,
    receipts,
    transactions,
    expenses,
    insuranceClaims
  };
}

const SEED_DATA = buildFinancialDataset();

export const DEMO_PATIENT_INVOICES: PatientInvoice[] = SEED_DATA.invoices;
export const DEMO_RECEIPTS: HospitalReceipt[] = SEED_DATA.receipts;
export const DEMO_TRANSACTIONS: FinancialTransaction[] = SEED_DATA.transactions;
export const DEMO_EXPENSES: HospitalExpense[] = SEED_DATA.expenses;
export const DEMO_INSURANCE_CLAIMS: InsuranceClaim[] = SEED_DATA.insuranceClaims;

export const DEMO_ADVANCE_DEPOSITS: PatientAdvanceDeposit[] = [
  {
    id: 'adv_01',
    patientId: 'pat_david_vance',
    patientName: 'David Vance',
    encounterId: 'enc_stjude_2026_10492',
    date: '2026-10-06T09:00:00Z',
    amount: 15000,
    paymentMethod: 'UPI',
    transactionId: 'txn_adv_vance_01',
    receiptNumber: 'RCP-ADV-2026-081',
    status: 'Applied',
    amountApplied: 15000,
    remainingAmount: 0,
    invoiceIdAppliedTo: 'inv_1001',
    notes: 'Pre-admission admission security deposit applied to final bill'
  },
  {
    id: 'adv_02',
    patientId: 'pat_elena_garza',
    patientName: 'Elena Garza',
    encounterId: 'enc_stjude_2026_10501',
    date: '2026-10-08T11:30:00Z',
    amount: 20000,
    paymentMethod: 'Debit Card',
    transactionId: 'txn_adv_garza_02',
    receiptNumber: 'RCP-ADV-2026-082',
    status: 'Partially Applied',
    amountApplied: 10000,
    remainingAmount: 10000,
    invoiceIdAppliedTo: 'inv_1002',
    notes: 'Surgical reservation deposit; ₹10,000 active buffer'
  },
  {
    id: 'adv_03',
    patientId: 'pat_deepak_joshi',
    patientName: 'Deepak Joshi',
    encounterId: 'enc_stjude_2026_10713',
    date: '2026-10-08T05:00:00Z',
    amount: 50000,
    paymentMethod: 'Bank Transfer',
    transactionId: 'txn_adv_joshi_03',
    receiptNumber: 'RCP-ADV-2026-083',
    status: 'Active',
    amountApplied: 0,
    remainingAmount: 50000,
    notes: 'ICU critical admission retainer deposit'
  },
  {
    id: 'adv_04',
    patientId: 'pat_suresh_menon',
    patientName: 'Suresh Menon',
    encounterId: 'enc_stjude_2026_10715',
    date: '2026-10-06T16:00:00Z',
    amount: 35000,
    paymentMethod: 'Credit Card',
    transactionId: 'txn_adv_menon_04',
    receiptNumber: 'RCP-ADV-2026-084',
    status: 'Active',
    amountApplied: 0,
    remainingAmount: 35000,
    notes: 'Orthopedic joint implant advance deposit'
  }
];

export const DEMO_REFUNDS: PatientRefundRecord[] = [
  {
    id: 'ref_rec_01',
    originalPaymentId: 'txn_1008_dep',
    originalReceiptNumber: 'RCP-2026-01008DEP',
    patientId: 'pat_marcus_brody',
    patientName: 'Dr. Marcus Brody-Patient',
    invoiceId: 'inv_1008',
    invoiceNumber: 'INV-2026-01008',
    refundAmount: 5000,
    reason: 'Canceled special contrast MRI procedure not performed',
    refundMethod: 'Credit Card',
    status: 'Completed',
    requestedDate: '2026-10-08T10:00:00Z',
    completedDate: '2026-10-09T15:00:00Z',
    reviewedBy: 'Marcus Thorne, MHA',
    reviewerNotes: 'Verified cancellation log from Radiology Department'
  },
  {
    id: 'ref_rec_02',
    originalPaymentId: 'txn_1018_dep',
    originalReceiptNumber: 'RCP-2026-01018DEP',
    patientId: 'pat_clint_barton',
    patientName: 'Clinton Barton',
    invoiceId: 'inv_1018',
    invoiceNumber: 'INV-2026-01018',
    refundAmount: 3500,
    reason: 'Duplicate lab charge adjustment',
    refundMethod: 'UPI',
    status: 'Completed',
    requestedDate: '2026-10-09T12:00:00Z',
    completedDate: '2026-10-10T14:30:00Z',
    reviewedBy: 'Marcus Thorne, MHA',
    reviewerNotes: 'Approved upon receipt of reconciled Lab information'
  },
  {
    id: 'ref_rec_03',
    originalPaymentId: 'txn_1028_dep',
    originalReceiptNumber: 'RCP-2026-01028DEP',
    patientId: 'pat_bruce_banner',
    patientName: 'Robert Bruce Banner',
    invoiceId: 'inv_1028',
    invoiceNumber: 'INV-2026-01028',
    refundAmount: 8000,
    reason: 'Discharge settlement excess deposit refund',
    refundMethod: 'Bank Transfer',
    status: 'Processing',
    requestedDate: '2026-10-10T16:00:00Z',
    reviewedBy: 'Finance Supervisor',
    reviewerNotes: 'Awaiting bank clearance batch'
  }
];

export const DEMO_SUPPLIER_PAYABLES: SupplierPayable[] = [
  {
    id: 'sp_01',
    supplierName: 'Medtronic Surgical Supplies Ltd.',
    supplierInvoiceNumber: 'INV-MEDT-2026-88',
    invoiceDate: '2026-09-28',
    dueDate: '2026-10-28',
    amountDue: 185000,
    amountPaid: 85000,
    outstandingPayable: 100000,
    status: 'Partially Paid',
    category: 'Medical Supplies',
    notes: 'Surgical staplers & laparoscopic mesh'
  },
  {
    id: 'sp_02',
    supplierName: 'Linde Gas Healthcare Solutions',
    supplierInvoiceNumber: 'INV-LINDE-2026-10',
    invoiceDate: '2026-10-01',
    dueDate: '2026-10-15',
    amountDue: 72000,
    amountPaid: 0,
    outstandingPayable: 72000,
    status: 'Pending',
    category: 'Utilities & Facilities',
    notes: 'Cryogenic liquid medical oxygen monthly bulk tank invoice'
  },
  {
    id: 'sp_03',
    supplierName: 'Smith & Nephew Healthcare',
    supplierInvoiceNumber: 'INV-SN-2026-44',
    invoiceDate: '2026-09-15',
    dueDate: '2026-10-05',
    amountDue: 64000,
    amountPaid: 0,
    outstandingPayable: 64000,
    status: 'Overdue',
    category: 'Medical Supplies',
    notes: 'Overdue arthroscopy consumable blades invoice'
  },
  {
    id: 'sp_04',
    supplierName: 'Sun Pharma Institutional Sales',
    supplierInvoiceNumber: 'INV-SUN-OCT-01',
    invoiceDate: '2026-10-05',
    dueDate: '2026-11-05',
    amountDue: 92000,
    amountPaid: 92000,
    outstandingPayable: 0,
    status: 'Paid',
    category: 'Pharmacy Stock',
    notes: 'Monthly bulk intravenous antibiotics order'
  },
  {
    id: 'sp_05',
    supplierName: 'Wipro GE Healthcare India',
    supplierInvoiceNumber: 'INV-GE-AMC-2026',
    invoiceDate: '2026-10-02',
    dueDate: '2026-10-25',
    amountDue: 120000,
    amountPaid: 60000,
    outstandingPayable: 60000,
    status: 'Partially Paid',
    category: 'Equipment & Maintenance',
    notes: 'Quarterly Comprehensive Maintenance Contract for MRI & CT'
  }
];
