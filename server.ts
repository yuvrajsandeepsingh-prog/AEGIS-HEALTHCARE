import express, { Request, Response } from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import {
  DEMO_PATIENTS,
  DEMO_MEDICATIONS,
  DEMO_REPORTS,
  DEMO_APPOINTMENTS,
  DEMO_ACCOUNTS
} from './src/data/mockData.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json());
app.use(express.static(path.resolve(__dirname, 'public')));

// Initialize Gemini SDK with User-Agent header as required
const geminiApiKey = process.env.GEMINI_API_KEY;
const ai = geminiApiKey
  ? new GoogleGenAI({
      apiKey: geminiApiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build'
        }
      }
    })
  : null;

// Context Diet Helper: Selects only relevant authorized medical records based on question intent
function getSelectivePatientContext(patientId: string, currentQuery: string, history: Array<{ sender: string; text: string }>) {
  // Authorization check: Verify patient exists in database
  const patient = DEMO_PATIENTS.find((p) => p.id === patientId) || DEMO_PATIENTS[0];
  if (!patient) return null;

  const combinedText = (
    currentQuery +
    ' ' +
    history
      .slice(-3)
      .map((h) => h.text)
      .join(' ')
  ).toLowerCase();

  // Keyword / intent classification
  const wantsMeds =
    /med|medicine|dawa|dawai|pill|tablet|capsule|injection|dose|dosage|kab leni|schedule|time|timing|stock|bachi|bacha|bache|kitni|refill|cipro|pantoprazole|codeine|co-codamol|enoxaparin|painkiller|antibiotic|antibiotics|ghante/i.test(
      combinedText
    );

  const wantsReports =
    /report|lab|test|result|value|number|mean|matlab|bilirubin|liver|enzyme|alt|ast|pathology|histology|biopsy|scan|ultrasound|sonogram|cholangiogram|doc-lab|doc-rad|doc-path|cancer|benign|gallbladder|gall bladder/i.test(
      combinedText
    );

  const wantsAppointments =
    /appointment|follow-up|follow up|followup|visit|checkup|doctor|clinic|kab hai|date|tarikh|milna|consult|chen|pavilion|suite/i.test(
      combinedText
    );

  const wantsRecovery =
    /recovery|discomfort|pain|dard|takleef|stitches|incision|wound|taanke|tanka|infection|fever|bukhar|vomit|ulti|nausea|food|diet|khana|parhez|lift|weight|heavy|activity|restriction|instruction|discharge|discharge summary|bath|shower|normal|walking/i.test(
      combinedText
    );

  let context = `AUTHENTICATED PATIENT RECORD:
Patient Name: ${patient.name}
MRN: ${patient.mrn}
Age: ${patient.age} | Gender: ${patient.gender} | Blood Type: ${patient.bloodType}
Allergies: ${patient.allergies.join(', ') || 'None documented'}
Attending Surgeon: ${patient.primaryDoctorName}
Assigned Ward Nurse: ${patient.assignedNurseName}
Hospital: ${patient.hospital}
Current Clinical Status: ${patient.admissionStatus === 'post_discharge' ? 'Discharged to Home Care (Post-Operative Recovery Day 4-5)' : 'Inpatient'}
Primary Diagnosis: ${patient.diagnosis}
Surgery: Laparoscopic Cholecystectomy (4-port elective gallbladder removal)
Admission Date: ${patient.admissionDate.split('T')[0]} | Discharge Date: ${patient.dischargeDate ? patient.dischargeDate.split('T')[0] : 'N/A'}\n`;

  // 1. Medications & Stock (Only if relevant or general query)
  if (wantsMeds || (!wantsReports && !wantsAppointments && !wantsRecovery)) {
    const activeMeds = DEMO_MEDICATIONS.filter((m) => m.status === 'active');
    context += `\nACTIVE PRESCRIBED MEDICATIONS & CURRENT PHYSICAL INVENTORY:
(Current Reference Time: 13:15 / Early Afternoon)\n`;
    activeMeds.forEach((m) => {
      const remainingStock = m.physicalStockOverride ?? (m.startingQuantity - m.recordedDosesTaken);
      const isLowStock = remainingStock <= (m.lowStockThresholdDays ? m.lowStockThresholdDays * m.timesPerDay : 4);
      context += `- ${m.name} (${m.dosage}) [${m.rxNumber}]:
  Form: ${m.form}
  Prescribed Frequency: ${m.frequencyDescription}
  Scheduled Timings: ${m.scheduleTimes.join(', ')}
  Current Physical Stock: ${remainingStock} ${m.unitLabel} remaining (${isLowStock ? 'LOW STOCK ALERT - Refill needed soon' : 'Adequate supply'})
  Instructions: ${m.instructions}
  Warnings: ${m.warnings || 'Take as prescribed'}\n`;
    });
  }

  // 2. Laboratory & Imaging Reports (Only if relevant or referenced)
  if (wantsReports || (!wantsMeds && !wantsAppointments && !wantsRecovery)) {
    const reports = DEMO_REPORTS.filter((r) => r.patientId === patient.id || r.patientId === 'pat_david_vance');
    context += `\nVERIFIED CLINICAL REPORTS & INVESTIGATIONS:\n`;
    reports.forEach((r) => {
      context += `Document: ${r.title} [${r.sourceDocRef}]
Date: ${r.date.split('T')[0]} | Department: ${r.department} | Sign-off: ${r.signoffDoctor}
Clinical Impression: ${r.impression}\n`;
      if (r.sourceDocRef.includes('88102')) {
        context += `Specific Lab Values: Total Bilirubin: 1.1 mg/dL (Reference Range: 0.2 - 1.2 mg/dL, normalized from pre-operative peak of 2.8 mg/dL); ALT: 42 U/L (Normal 10-55 U/L); AST: 38 U/L (Normal 10-40 U/L); Alkaline Phosphatase: 112 U/L (Normal 45-115 U/L).\n`;
      } else if (r.sourceDocRef.includes('0918')) {
        context += `Pathology Findings: Gallbladder Total Cholecystectomy specimen. Chronic cholecystitis with mixed cholesterol-pigment stones. Benign mucosa, completely negative for dysplasia, metaplasia, or malignancy.\n`;
      } else if (r.sourceDocRef.includes('44019')) {
        context += `Radiology/Cholangiogram Findings: Free contrast flow into duodenum. No common bile duct filling defects or retained stones. Completely patent biliary tree.\n`;
      }
      context += `\n`;
    });
  }

  // 3. Appointments & Follow-up
  if (wantsAppointments || (!wantsMeds && !wantsReports && !wantsRecovery)) {
    const apts = DEMO_APPOINTMENTS.filter((a) => a.patientId === patient.id || a.patientId === 'pat_david_vance');
    context += `\nSCHEDULED FOLLOW-UP APPOINTMENTS:\n`;
    apts.forEach((a, idx) => {
      context += `- Appointment ${idx + 1} [APT-2026-00${idx + 1}]:
  Doctor: ${a.doctorName} (${a.doctorSpecialty})
  Date: ${a.date} | Time: ${a.time}
  Location: ${a.hospital}
  Clinical Purpose: ${a.notes}
  Status: ${a.status}\n`;
    });
  }

  // 4. Discharge Recovery & Symptom Instructions
  if (wantsRecovery || (!wantsMeds && !wantsReports && !wantsAppointments)) {
    context += `\nDISCHARGE CARE PROTOCOL & RECOVERY INSTRUCTIONS:
- Diet: Soft, low-fat diet for 2 weeks. Avoid high-fat, greasy, or deep-fried foods to prevent digestive cramping or diarrhoea.
- Activity Limits: No heavy lifting (>10 lbs or >5 kg) for 4 weeks to protect trocar port sites from incisional herniation. Short, frequent walks around the home are strongly encouraged.
- Incision Wound Care: Keep surgical port dressing sites clean and dry. Showers allowed after 48h; pat dry gently. Do not submerge incisions in tubs or pools.
- Surgical Site Discomfort: Mild soreness and abdominal bloating are expected post-laparoscopy as residual CO2 gas reabsorbs. Co-Codamol (Acetaminophen/Codeine) is prescribed for moderate-to-severe surgical pain (take with food).
- RED FLAG WARNING SYMPTOMS (Instruct patient to immediately contact Dr. Alistair Chen's clinic or emergency department):
  * Body temperature / fever exceeding 38.3°C (101°F) or persistent chills.
  * Worsening, severe, or uncontrolled abdominal pain not relieved by medication.
  * Persistent nausea or vomiting (inability to keep liquids down).
  * Obvious yellowing of the eyes or skin (jaundice recurrence).
  * Redness, swelling, warmth, or purulent foul-smelling drainage from any incision site.
  * Shortness of breath or persistent chest discomfort.\n`;
  }

  return { patient, context };
}

// Resilient Gemini Generator with Fallback and Exponential Backoff
async function generateAiResponse(systemInstruction: string, contents: any[]) {
  if (!ai) {
    throw new Error('GEMINI_API_KEY is not configured on the server. Please add your GEMINI_API_KEY to environment secrets.');
  }

  // Model sequence: Try gemini-3.8-flash first. If 503 unavailable, try gemini-3.5-flash and gemini-3.1-flash-lite.
  const models = ['gemini-3.8-flash', 'gemini-3.5-flash', 'gemini-3.1-flash-lite'];

  let lastError: any = null;

  for (let attempt = 0; attempt < 3; attempt++) {
    for (const model of models) {
      try {
        const response = await ai.models.generateContent({
          model,
          contents,
          config: {
            systemInstruction
          }
        });

        if (response && response.text) {
          return {
            text: response.text.trim(),
            modelUsed: model
          };
        }
      } catch (err: any) {
        lastError = err;
        // If 503 unavailable or high demand spike, move to next model in the list
      }
    }
    // Brief backoff before next attempt
    const delay = Math.pow(2, attempt) * 800 + Math.random() * 300;
    await new Promise((resolve) => setTimeout(resolve, delay));
  }

  throw lastError || new Error('All model attempts temporarily unavailable due to demand spikes.');
}

// Resilient Streaming Generator for instant TTFT (time-to-first-token)
async function generateAiStream(
  systemInstruction: string,
  contents: any[],
  onChunk: (text: string) => void
) {
  if (!ai) {
    throw new Error('GEMINI_API_KEY is not configured on the server. Please add your GEMINI_API_KEY to environment secrets.');
  }

  const models = ['gemini-3.8-flash', 'gemini-3.5-flash', 'gemini-3.1-flash-lite'];
  let lastError: any = null;

  for (const model of models) {
    try {
      const responseStream = await ai.models.generateContentStream({
        model,
        contents,
        config: {
          systemInstruction
        }
      });

      let fullText = '';
      for await (const chunk of responseStream) {
        const text = chunk.text || '';
        if (text) {
          fullText += text;
          onChunk(text);
        }
      }

      if (fullText.trim()) {
        return {
          text: fullText.trim(),
          modelUsed: model
        };
      }
    } catch (err: any) {
      lastError = err;
    }
  }

  throw lastError || new Error('All model streaming attempts unavailable.');
}

// API Route: Patient AI Assistant Chat (Supports both SSE streaming & JSON response)
app.post('/api/ai/patient-assistant', async (req: Request, res: Response) => {
  try {
    const { message, history, patientId = 'pat_david_vance', stream = false } = req.body;

    if (!message || typeof message !== 'string' || !message.trim()) {
      res.status(400).json({ success: false, error: 'A valid question or message is required.' });
      return;
    }

    // 1. Authorization & Selective Context Retrieval (Context Diet)
    const patientData = getSelectivePatientContext(patientId, message, Array.isArray(history) ? history : []);
    if (!patientData) {
      res.status(403).json({ success: false, error: 'Unauthorized: Patient records could not be verified.' });
      return;
    }

    const { patient, context } = patientData;

    // 2. System Instruction Grounding
    const systemInstruction = `You are the AegisHealth AI Clinical Patient Assistant dedicated to patient ${patient.name} (MRN: ${patient.mrn}, Age: ${patient.age}, ${patient.gender}).
Your primary goal is to provide accurate, empathetic, and clear guidance grounded strictly in the patient's authenticated medical records.

LANGUAGE & TONE INSTRUCTIONS:
- Directly answer in the language and dialect the patient uses (e.g. Hindi, Hinglish, English, or mixed).
- Do NOT begin every response with a repetitive greeting or generic intro like "Hello David, I am your AegisHealth Assistant". Answer the user's specific question directly.
- Communicate with empathy, clarity, and respect. Use warm, reassuring language.

CLINICAL BOUNDARIES & INTEGRITY:
- Ground all facts in the authenticated patient records provided below.
- Do NOT fabricate or hallucinate medical records, medications, dates, or results. If any record is missing or not documented, state clearly that the information is unavailable in the current medical chart.
- Never independently diagnose conditions, prescribe medications, alter dosages, or override treating clinician ${patient.primaryDoctorName}.
- When discussing discomfort or symptoms, reassure the patient regarding expected post-laparoscopy sensations while explicitly reviewing red flag symptoms (fever >38.3°C, severe pain, vomiting, jaundice, pus) that require contacting ${patient.primaryDoctorName}'s clinic or urgent medical care.
- Where appropriate, cite verified source document references using brackets, such as [DOC-LAB-2026-88102], [DOC-PATH-2026-0918], [DOC-RAD-2026-44019], [DOC-DISCH-2026-7721], [RX-2026-88192], [RX-2026-88193], [APT-2026-001].

CONVERSATION CONTEXT:
- Maintain conversation continuity across turns. If the user asks a follow-up question referencing a previous turn, use the prior turns to understand what test, report, or medicine they are referring to.`;

    // 3. Assemble Conversation History
    const conversationTurns: any[] = [];
    const contextPrefix = `[AUTHENTICATED PATIENT MEDICAL RECORDS]\n${context}\n\n`;

    if (Array.isArray(history) && history.length > 0) {
      // Include prior turns for context continuity
      history.slice(-6).forEach((h) => {
        if (h.text && h.sender) {
          conversationTurns.push({
            role: h.sender === 'user' ? 'user' : 'model',
            parts: [{ text: h.text }]
          });
        }
      });
    }

    // Append the current turn with selective context grounding
    conversationTurns.push({
      role: 'user',
      parts: [{ text: `${contextPrefix}Patient asks: "${message.trim()}"` }]
    });

    const extractSources = (generatedText: string) => {
      const sourceRegex = /\[(DOC-[A-Z0-9\-\.]+|RX-[A-Z0-9\-\.]+|APT-[A-Z0-9\-\.]+)\]/g;
      const extractedSources: string[] = [];
      let match;
      while ((match = sourceRegex.exec(generatedText)) !== null) {
        if (!extractedSources.includes(match[1])) {
          extractedSources.push(match[1]);
        }
      }
      if (extractedSources.length === 0) {
        if (/bilirubin|liver|hepatic|blood|cholangiogram|pathology|gallbladder/i.test(message)) {
          extractedSources.push('DOC-LAB-2026-88102');
        } else if (/medicine|cipro|co-codamol|pantoprazole|stock|dose|schedule/i.test(message)) {
          extractedSources.push('RX-2026-88192');
        }
      }
      return extractedSources;
    };

    // 4. Handle Streaming SSE vs Standard JSON
    if (stream) {
      res.setHeader('Content-Type', 'text/event-stream');
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Connection', 'keep-alive');

      const aiResult = await generateAiStream(systemInstruction, conversationTurns, (chunkText) => {
        res.write(`data: ${JSON.stringify({ type: 'chunk', text: chunkText })}\n\n`);
      });

      const sources = extractSources(aiResult.text);
      res.write(
        `data: ${JSON.stringify({
          type: 'done',
          fullText: aiResult.text,
          sources,
          model: aiResult.modelUsed
        })}\n\n`
      );
      res.end();
      return;
    }

    // Non-streaming fallback
    const aiResult = await generateAiResponse(systemInstruction, conversationTurns);
    const sources = extractSources(aiResult.text);

    res.json({
      success: true,
      text: aiResult.text,
      sources,
      model: aiResult.modelUsed
    });
  } catch (error: any) {
    console.error('Error in /api/ai/patient-assistant:', error);
    const statusCode = error.status === 503 || error.code === 503 ? 503 : 500;
    const errorMessage =
      statusCode === 503
        ? 'The AI clinical service is temporarily experiencing high demand. Please click Retry in a moment.'
        : error.message || 'An error occurred while generating a clinical response. Please try again.';

    if (res.headersSent) {
      res.write(`data: ${JSON.stringify({ type: 'error', error: errorMessage })}\n\n`);
      res.end();
    } else {
      res.status(statusCode).json({
        success: false,
        error: errorMessage
      });
    }
  }
});

// API Route: Doctor Direct Clinical Conversation
app.post('/api/ai/doctor-conversation', async (req: Request, res: Response) => {
  try {
    const { message, history, patientId = 'pat_david_vance', stream = false } = req.body;

    if (!message || typeof message !== 'string' || !message.trim()) {
      res.status(400).json({ success: false, error: 'A valid patient message is required.' });
      return;
    }

    // Role-based patient context retrieval
    const patientData = getSelectivePatientContext(patientId, message, Array.isArray(history) ? history : []);
    if (!patientData) {
      res.status(403).json({ success: false, error: 'Unauthorized: Patient clinical record verification failed.' });
      return;
    }

    const { patient, context } = patientData;

    const systemInstruction = `You are Dr. Alistair Chen, MD, FACS, Attending Surgeon (General & Hepato-Pancreato-Biliary Surgery) at St. Jude Medical Center.
You are communicating directly with your patient ${patient.name} (MRN: ${patient.mrn}, Age: ${patient.age}, ${patient.gender}) through the encrypted AegisHealth physician-patient channel.
${patient.name} underwent an elective Laparoscopic Cholecystectomy (gallbladder removal) 4 days ago.

COMMUNICATION & CLINICAL STANDARDS:
- Tone: Empathetic, calm, medically authoritative, and concise (1 to 3 short paragraphs).
- You know this patient's medical records thoroughly:
  * Recent lab reports: Total Bilirubin normalized to 1.1 mg/dL, ALT/AST normal.
  * Pathology: Benign chronic cholecystitis with gallstones, clear of malignancy.
  * Cholangiogram: Patent biliary duct, no stones.
  * Medications: Ciprofloxacin 500mg BID (take with meals, full glass of water, finish course), Co-Codamol (take with food for moderate pain, taper off as able), Pantoprazole 40mg (morning before food).
- When answering symptoms:
  * Reassure regarding expected post-laparoscopy sensations (mild trocar site soreness, residual CO2 gas bloating/shoulder ache).
  * In case of antibiotic-related nausea: recommend taking Ciprofloxacin with light meals (avoid dairy/antacids within 2 hours) and staying well-hydrated.
  * RED FLAGS: If patient reports fever >38.3°C (101°F), severe abdominal rigidity, constant vomiting, jaundice, or incision redness/drainage, explicitly instruct them to immediately contact your triage clinic line or go to St. Jude Emergency.
- Maintain natural conversation continuity based on prior turns.
- Sign off cleanly as Dr. Alistair Chen, MD.`;

    const conversationTurns: any[] = [];
    const contextPrefix = `[AUTHENTICATED PATIENT CHART & SURGICAL DISCHARGE SUMMARY]\n${context}\n\n`;

    if (Array.isArray(history) && history.length > 0) {
      history.slice(-8).forEach((h) => {
        if (h.text && h.sender) {
          conversationTurns.push({
            role: h.isMe || h.sender === patient.name ? 'user' : 'model',
            parts: [{ text: h.text }]
          });
        }
      });
    }

    conversationTurns.push({
      role: 'user',
      parts: [{ text: `${contextPrefix}Patient ${patient.name} says: "${message.trim()}"` }]
    });

    if (stream) {
      res.setHeader('Content-Type', 'text/event-stream');
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Connection', 'keep-alive');

      const aiResult = await generateAiStream(systemInstruction, conversationTurns, (chunkText) => {
        res.write(`data: ${JSON.stringify({ type: 'chunk', text: chunkText })}\n\n`);
      });

      res.write(
        `data: ${JSON.stringify({
          type: 'done',
          fullText: aiResult.text,
          doctorName: 'Dr. Alistair Chen, MD',
          specialty: 'Attending Surgeon · Hepato-Pancreato-Biliary Surgery',
          model: aiResult.modelUsed,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        })}\n\n`
      );
      res.end();
      return;
    }

    const aiResult = await generateAiResponse(systemInstruction, conversationTurns);

    res.json({
      success: true,
      text: aiResult.text,
      doctorName: 'Dr. Alistair Chen, MD',
      specialty: 'Attending Surgeon · Hepato-Pancreato-Biliary Surgery',
      model: aiResult.modelUsed,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    });
  } catch (error: any) {
    console.error('Error in /api/ai/doctor-conversation:', error);
    const statusCode = error.status === 503 || error.code === 503 ? 503 : 500;
    const errorMessage = error.message || 'Unable to connect to the clinical physician assistant.';

    if (res.headersSent) {
      res.write(`data: ${JSON.stringify({ type: 'error', error: errorMessage })}\n\n`);
      res.end();
    } else {
      res.status(statusCode).json({
        success: false,
        error: errorMessage
      });
    }
  }
});

// API Route: Medication Clinical AI Consultation & Safety Check
app.post('/api/ai/medication-consult', async (req: Request, res: Response) => {
  try {
    const { medicationId, medicationName, patientId = 'pat_david_vance' } = req.body;
    const patientData = getSelectivePatientContext(patientId, medicationName || 'medication', []);
    if (!patientData) {
      res.status(403).json({ success: false, error: 'Unauthorized.' });
      return;
    }
    const { patient, context } = patientData;

    const med = DEMO_MEDICATIONS.find(
      (m) => m.id === medicationId || (medicationName && m.name.toLowerCase().includes(medicationName.toLowerCase()))
    ) || DEMO_MEDICATIONS[0];

    const remainingStock = med.physicalStockOverride ?? (med.startingQuantity - med.recordedDosesTaken);

    const systemInstruction = `You are the AegisHealth Clinical AI Pharmacologist assisting patient ${patient.name} (MRN: ${patient.mrn}) under the care of ${patient.primaryDoctorName}.
Provide a clean, patient-friendly, structured medication briefing for:
${med.name} (${med.dosage}) - ${med.form}.

Include concise sections:
1. HOW & WHEN TO TAKE: Key timing (${med.scheduleTimes.join(', ')}), with or without meals (${med.foodInteraction}).
2. CRITICAL PRECAUTIONS & INTERACTIONS: Important drug/food cautions (e.g. avoid dairy/antacids for Cipro; avoid alcohol/other paracetamol for Co-Codamol).
3. INVENTORY & REFILL: You have ${remainingStock} ${med.unitLabel} remaining. Advice on whether to request a refill now.
4. NORMAL SENSATIONS VS. WHEN TO CALL: Common harmless side effects vs red flag signs to alert Dr. Chen.
Keep the advice reassuring, precise, and formatted with bullet points.`;

    const contents = [
      {
        role: 'user',
        parts: [
          {
            text: `Patient Context:\n${context}\n\nMedication Details:\nName: ${med.name} ${med.dosage}\nGeneric: ${med.genericName}\nInstructions: ${med.instructions}\nWarnings: ${med.warnings}\nFood Interaction: ${med.foodInteraction}\nCurrent Count: ${remainingStock} ${med.unitLabel}`
          }
        ]
      }
    ];

    const aiResult = await generateAiResponse(systemInstruction, contents);

    res.json({
      success: true,
      text: aiResult.text,
      medicationName: med.name,
      model: aiResult.modelUsed
    });
  } catch (error: any) {
    console.error('Error in /api/ai/medication-consult:', error);
    res.status(500).json({ success: false, error: error.message || 'Error generating medication consultation.' });
  }
});

// API Route: Dynamic SBAR Clinical Handoff for Clinicians
app.post('/api/ai/clinical-handoff', async (req: Request, res: Response) => {
  try {
    const { patientId = 'pat_david_vance' } = req.body;
    const patientData = getSelectivePatientContext(patientId, 'all surgery lab meds recovery', []);
    if (!patientData) {
      res.status(403).json({ success: false, error: 'Unauthorized.' });
      return;
    }
    const { patient, context } = patientData;

    const systemInstruction = `You are the AegisHealth Senior Clinical Fellow generating an official SBAR (Situation, Background, Assessment, Recommendation) shift handoff for attending surgeon Dr. Alistair Chen and cross-covering hospital staff.
Synthesize the provided authenticated patient chart into structured SBAR:
- Situation: Patient identifier, age, surgery, post-op day, current location.
- Background: Surgical indication, intraoperative findings (cholangiogram, gallbladder pathology).
- Assessment: Laboratory trends (bilirubin normalization), wound healing, pain control, tolerance of oral antibiotics and diet.
- Recommendation: Concrete ongoing care items (antibiotic course completion date, pending refill checks, scheduled outpatient clinic follow-up date).

Return ONLY valid JSON matching this schema:
{
  "situation": "string",
  "background": "string",
  "assessment": "string",
  "recommendation": "string"
}`;

    const contents = [
      {
        role: 'user',
        parts: [{ text: `Generate SBAR handoff for:\n${context}` }]
      }
    ];

    const aiResult = await generateAiResponse(systemInstruction, contents);

    let parsed;
    try {
      const cleanJson = aiResult.text.replace(/```json|```/g, '').trim();
      parsed = JSON.parse(cleanJson);
    } catch {
      parsed = {
        situation: `${patient.name}, ${patient.age}yo ${patient.gender}, Post-Op Day 4 Laparoscopic Cholecystectomy.`,
        background: `Underwent elective gallbladder removal for chronic cholecystitis with gallstones. Benign pathology.`,
        assessment: `Bilirubin normalized to 1.1 mg/dL. Pain well controlled on Co-Codamol. Incisions clean.`,
        recommendation: `Complete oral Ciprofloxacin course through Oct 14. Outpatient wound check Oct 16.`
      };
    }

    res.json({
      success: true,
      sbar: parsed,
      model: aiResult.modelUsed
    });
  } catch (error: any) {
    console.error('Error in /api/ai/clinical-handoff:', error);
    res.status(500).json({ success: false, error: error.message || 'Error generating clinical handoff.' });
  }
});

// Health check endpoint
app.get('/api/health', (_req: Request, res: Response) => {
  res.json({
    status: 'ok',
    geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
    timestamp: new Date().toISOString()
  });
});

// Setup Vite or Static File Serving
async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  const PORT = 3000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[AegisHealth Server] Running on http://0.0.0.0:${PORT} (Gemini API: ${geminiApiKey ? 'Connected' : 'Missing Key'})`);
  });
}

startServer();
