import type { PatientRecord } from '../types/hospital';

export interface VitalParam {
  name: string;
  value: string;
  prevValue: string;
  unit: string;
  ref: string;
  status: 'Normal' | 'Abnormal';
  flag: string;
}

export interface LabParam {
  name: string;
  value: string;
  prevValue: string;
  unit: string;
  ref: string;
  status: 'Normal' | 'Abnormal';
  flag: string;
}

export interface RxItem {
  sno: number;
  med: string;
  sub: string;
  dosage: string;
  freq: string;
  freqSub: string;
  duration: string;
  instructions: string;
}

export interface RadStudy {
  name: string;
  modality: string;
  summary: string;
  impression: string;
  status: 'Normal' | 'Abnormal';
  flag: string;
  time: string;
}

export interface EmrAlertItem {
  id: string;
  title: string;
  level: 'Critical' | 'Warning' | 'Info';
  badge: string;
  desc: string;
  acknowledged: boolean;
}

export interface PatientEMRProfile {
  bp: string;
  pulse: string;
  weight: string;
  temp: string;
  bmi: string;
  spo2: string;
  vitalsParams: VitalParam[];
  labPanelTitle: string;
  labParams: LabParam[];
  rxId: string;
  prescriptions: RxItem[];
  radiologyStudies: RadStudy[];
  alerts: EmrAlertItem[];
  visitEvents: { title: string; desc: string; date: string }[];
  nextAppointment: { date: string; detail: string; badge: string };
  initialMessage: { sender: string; text: string; time: string };
}

export function getPatientEMRProfile(patient: PatientRecord): PatientEMRProfile {
  const key = patient.name.toLowerCase();

  if (key.includes('arun')) {
    return {
      bp: '104/68',
      pulse: '108',
      weight: '72',
      temp: '98.8 °F',
      bmi: '23.4',
      spo2: '95',
      vitalsParams: [
        { name: 'Blood Pressure', value: '104/68', prevValue: '96/60', unit: 'mmHg', ref: 'Ref: 90/60 - 120/80', status: 'Normal', flag: 'Stabilizing' },
        { name: 'Pulse Rate', value: '108', prevValue: '118', unit: 'bpm', ref: 'Ref: 60 - 100', status: 'Abnormal', flag: 'High' },
        { name: 'SpO2', value: '95', prevValue: '92', unit: '%', ref: 'Ref: 95 - 100', status: 'Normal', flag: 'On 2L O2' },
        { name: 'Temperature', value: '98.8', prevValue: '98.4', unit: '°F', ref: 'Ref: 97.0 - 99.5', status: 'Normal', flag: 'Normal' },
        { name: 'Respiratory Rate', value: '22', prevValue: '24', unit: 'breaths/min', ref: 'Ref: 12 - 20', status: 'Abnormal', flag: 'Elevated' },
        { name: 'GCS Score', value: '15/15', prevValue: '15/15', unit: 'score', ref: 'Ref: 15 (Alert)', status: 'Normal', flag: 'Normal' },
        { name: 'Pain Score (VAS)', value: '7/10', prevValue: '9/10', unit: 'scale', ref: 'Ref: 0 - 3', status: 'Abnormal', flag: 'High' },
        { name: 'Weight / BMI', value: '23.4', prevValue: '23.4', unit: 'kg/m² (72 kg)', ref: 'Ref: 18.5 - 24.9', status: 'Normal', flag: 'Normal' },
      ],
      labPanelTitle: 'Polytrauma Panel & CBC',
      labParams: [
        { name: 'Hemoglobin (Hb)', value: '10.4', prevValue: '11.2', unit: 'g/dL', ref: 'Ref: 12.0 - 15.5', status: 'Abnormal', flag: 'Low' },
        { name: 'D-Dimer', value: '740', prevValue: '690', unit: 'ng/mL', ref: 'Ref: < 500', status: 'Abnormal', flag: 'High' },
        { name: 'WBC Count', value: '12.1', prevValue: '11.4', unit: '10^3/µL', ref: 'Ref: 4.5 - 11.0', status: 'Abnormal', flag: 'High' },
        { name: 'Serum Lactate', value: '2.1', prevValue: '2.6', unit: 'mmol/L', ref: 'Ref: 0.5 - 2.2', status: 'Normal', flag: 'Normal' },
        { name: 'Platelet Count', value: '205', prevValue: '215', unit: '10^3/µL', ref: 'Ref: 150 - 400', status: 'Normal', flag: 'Normal' },
        { name: 'INR', value: '1.10', prevValue: '1.08', unit: 'ratio', ref: 'Ref: 0.8 - 1.2', status: 'Normal', flag: 'Normal' },
      ],
      rxId: 'RX-0842',
      prescriptions: [
        { sno: 1, med: 'Inj. Paracetamol 1g IV', sub: 'Acute polytrauma analgesia.', dosage: '100 ml IV', freq: '1 - 0 - 1', freqSub: 'Every 8 hours', duration: '5 Days', instructions: 'Infuse over 15 mins.' },
        { sno: 2, med: 'Inj. Ceftriaxone 1g IV', sub: 'Prophylactic antibiotic cover.', dosage: '1 Vial', freq: '1 - 0 - 1', freqSub: 'BD (12 hourly)', duration: '5 Days', instructions: 'Administer slow IV.' },
        { sno: 3, med: 'Inj. Tetanus Toxoid 0.5 ml', sub: 'Post-RTA tetanus prophylaxis.', dosage: '0.5 ml IM', freq: 'STAT', freqSub: 'Single dose', duration: '1 Day', instructions: 'Given at ER intake.' },
      ],
      radiologyStudies: [
        { name: 'X-Ray – Right Femur (AP/Lat)', modality: 'Digital X-Ray', summary: 'Displaced mid-shaft fracture', impression: 'ORIF – Femur scheduled in OT-1; Thomas splint applied.', status: 'Abnormal', flag: 'Finding', time: '10:26 AM' },
        { name: 'X-Ray – Chest (PA View)', modality: 'Digital X-Ray', summary: 'Mild right chest contusion', impression: 'No pneumothorax or hemothorax.', status: 'Normal', flag: 'Cleared', time: '10:30 AM' },
        { name: 'Ultrasound – FAST (Trauma)', modality: 'Bedside USG', summary: 'Negative for free fluid', impression: 'No intraperitoneal hemorrhage detected.', status: 'Normal', flag: 'Normal', time: '10:34 AM' },
      ],
      alerts: [
        { id: 'ar-1', title: 'Neuro-Vascular Limb Check', level: 'Critical', badge: 'CRITICAL RED FLAG', desc: 'Monitor right dorsalis pedis pulse & capillary refill every 2 hrs pre-ORIF.', acknowledged: false },
        { id: 'ar-2', title: 'Repeat Hemoglobin in 4 hrs', level: 'Warning', badge: 'WARNING MONITOR', desc: 'Hb 10.4 g/dL post-RTA; 2 units PRBC crossmatched & on standby.', acknowledged: false },
        { id: 'ar-3', title: 'NPO for Emergency ORIF', level: 'Info', badge: 'CLINICAL PRECAUTION', desc: 'Keep NPO for OT-1 Femur Fixation.', acknowledged: false },
      ],
      visitEvents: [
        { title: 'Resuscitation Bay 1 Intake', desc: '2 wide-bore IVs secured; fluid resuscitation started.', date: '21 Dec 2026' },
        { title: 'Orthopedic Splinting', desc: 'Right femur immobilized in Thomas splint by Dr. Vivek.', date: '21 Dec 2026' },
        { title: 'OT-1 Pre-Op Clearance', desc: 'Crossmatch ready; scheduled for ORIF – Femur.', date: '21 Dec 2026' },
      ],
      nextAppointment: { date: 'Tue, 22 Dec', detail: 'Post-Op ICU Review – 09:00 AM', badge: 'Hemoglobin & Drain Check' },
      initialMessage: { sender: 'Dr. Vivek Nair', text: 'Keep 2 units PRBC ready for OT-1 ORIF – Femur.', time: '10:35 AM' },
    };
  }

  if (key.includes('meena')) {
    return {
      bp: '134/86',
      pulse: '74',
      weight: '61',
      temp: '98.4 °F',
      bmi: '22.8',
      spo2: '98',
      vitalsParams: [
        { name: 'Blood Pressure', value: '134/86', prevValue: '140/90', unit: 'mmHg', ref: 'Ref: 90/60 - 120/80', status: 'Abnormal', flag: 'Elevated' },
        { name: 'Pulse Rate', value: '74', prevValue: '70', unit: 'bpm', ref: 'Ref: 60 - 100', status: 'Normal', flag: 'Normal' },
        { name: 'SpO2', value: '98', prevValue: '97', unit: '%', ref: 'Ref: 95 - 100', status: 'Normal', flag: 'Normal' },
        { name: 'Temperature', value: '98.4', prevValue: '98.4', unit: '°F', ref: 'Ref: 97.0 - 99.5', status: 'Normal', flag: 'Normal' },
        { name: 'GCS Score', value: '14/15', prevValue: '13/15', unit: 'score', ref: 'Ref: 15 (Alert)', status: 'Abnormal', flag: 'Monitor' },
        { name: 'Pupil Reaction', value: '3mm PERL', prevValue: '3mm PERL', unit: 'bilateral', ref: 'Equal & reactive', status: 'Normal', flag: 'Normal' },
        { name: 'Pain Score (VAS)', value: '5/10', prevValue: '6/10', unit: 'scale', ref: 'Ref: 0 - 3', status: 'Abnormal', flag: 'Moderate' },
        { name: 'Weight / BMI', value: '22.8', prevValue: '22.8', unit: 'kg/m² (61 kg)', ref: 'Ref: 18.5 - 24.9', status: 'Normal', flag: 'Normal' },
      ],
      labPanelTitle: 'Neuro-Trauma Baseline Panel',
      labParams: [
        { name: 'Hemoglobin (Hb)', value: '12.6', prevValue: '12.8', unit: 'g/dL', ref: 'Ref: 12.0 - 15.5', status: 'Normal', flag: 'Normal' },
        { name: 'Serum Sodium (Na+)', value: '137', prevValue: '138', unit: 'mEq/L', ref: 'Ref: 135 - 145', status: 'Normal', flag: 'Normal' },
        { name: 'INR', value: '1.02', prevValue: '1.04', unit: 'ratio', ref: 'Ref: 0.8 - 1.2', status: 'Normal', flag: 'Normal' },
        { name: 'Platelet Count', value: '248', prevValue: '250', unit: '10^3/µL', ref: 'Ref: 150 - 400', status: 'Normal', flag: 'Normal' },
        { name: 'Random Glucose', value: '148', prevValue: '152', unit: 'mg/dL', ref: 'Ref: 70 - 140', status: 'Abnormal', flag: 'Mild High' },
        { name: 'Serum Creatinine', value: '0.8', prevValue: '0.8', unit: 'mg/dL', ref: 'Ref: 0.6 - 1.2', status: 'Normal', flag: 'Normal' },
      ],
      rxId: 'RX-0843',
      prescriptions: [
        { sno: 1, med: 'Inj. Levetiracetam 500 mg IV', sub: 'Post-head injury seizure prophylaxis.', dosage: '500 mg IV', freq: '1 - 0 - 1', freqSub: 'BD (12 hourly)', duration: '7 Days', instructions: 'Infuse over 15 mins.' },
        { sno: 2, med: 'Inj. Mannitol 20% 100 ml', sub: 'Intracranial pressure control.', dosage: '100 ml IV', freq: '1 - 1 - 1', freqSub: 'TID', duration: '3 Days', instructions: 'Head-end elevation 30°.' },
        { sno: 3, med: 'Inj. Ondansetron 4 mg IV', sub: 'Antiemetic cover.', dosage: '4 mg IV', freq: 'SOS', freqSub: 'If nausea', duration: '3 Days', instructions: 'Slow IV push.' },
      ],
      radiologyStudies: [
        { name: 'CT Scan – Head (Plain)', modality: '64-Slice CT', summary: 'Small right frontal subdural rim', impression: 'Neurosurgery review for 02:00 PM Craniotomy / close neuro-obs.', status: 'Abnormal', flag: 'Finding', time: '10:32 AM' },
        { name: 'CT Cervical Spine', modality: '64-Slice CT', summary: 'No cervical fracture', impression: 'Vertebral alignment preserved.', status: 'Normal', flag: 'Normal', time: '10:35 AM' },
      ],
      alerts: [
        { id: 'me-1', title: 'Hourly GCS & Pupil Charting', level: 'Critical', badge: 'CRITICAL RED FLAG', desc: 'GCS 14/15 after brief LOC; escalate immediately if GCS drops >= 2 points.', acknowledged: false },
        { id: 'me-2', title: 'Penicillin Allergy', level: 'Warning', badge: 'ALLERGY ALERT', desc: 'Documented Penicillin allergy — avoid beta-lactam antibiotics.', acknowledged: false },
      ],
      visitEvents: [
        { title: 'Neuro-Triage Assessment', desc: 'GCS 14/15, pupils 3mm equal & reactive.', date: '21 Dec 2026' },
        { title: 'CT Head Acquired', desc: 'Urgent 64-slice non-contrast CT Head completed.', date: '21 Dec 2026' },
        { title: 'Neurosurgery Consult', desc: 'Dr. Priya Menon reviewing for 02:00 PM OT-2.', date: '21 Dec 2026' },
      ],
      nextAppointment: { date: 'Wed, 23 Dec', detail: 'Repeat CT Head – 08:30 AM', badge: 'Neuro ICU Follow-up' },
      initialMessage: { sender: 'Dr. Priya Menon', text: 'Continue 30-degree head elevation and hourly GCS charting.', time: '10:40 AM' },
    };
  }

  if (key.includes('karthik')) {
    return {
      bp: '118/76',
      pulse: '88',
      weight: '76',
      temp: '98.5 °F',
      bmi: '24.1',
      spo2: '99',
      vitalsParams: [
        { name: 'Blood Pressure', value: '118/76', prevValue: '116/74', unit: 'mmHg', ref: 'Ref: 90/60 - 120/80', status: 'Normal', flag: 'Normal' },
        { name: 'Pulse Rate', value: '88', prevValue: '94', unit: 'bpm', ref: 'Ref: 60 - 100', status: 'Normal', flag: 'Normal' },
        { name: 'SpO2', value: '99', prevValue: '98', unit: '%', ref: 'Ref: 95 - 100', status: 'Normal', flag: 'Normal' },
        { name: 'Temperature', value: '98.5', prevValue: '98.4', unit: '°F', ref: 'Ref: 97.0 - 99.5', status: 'Normal', flag: 'Normal' },
        { name: 'GCS Score', value: '15/15', prevValue: '15/15', unit: 'score', ref: 'Ref: 15 (Alert)', status: 'Normal', flag: 'Normal' },
        { name: 'Pain Score (VAS)', value: '6/10', prevValue: '8/10', unit: 'scale', ref: 'Ref: 0 - 3', status: 'Abnormal', flag: 'Elevated' },
      ],
      labPanelTitle: 'Pre-Op Orthopedic Panel',
      labParams: [
        { name: 'Hemoglobin (Hb)', value: '13.4', prevValue: '13.6', unit: 'g/dL', ref: 'Ref: 12.0 - 15.5', status: 'Normal', flag: 'Normal' },
        { name: 'WBC Count', value: '8.9', prevValue: '9.1', unit: '10^3/µL', ref: 'Ref: 4.5 - 11.0', status: 'Normal', flag: 'Normal' },
        { name: 'Platelet Count', value: '260', prevValue: '255', unit: '10^3/µL', ref: 'Ref: 150 - 400', status: 'Normal', flag: 'Normal' },
        { name: 'INR', value: '1.01', prevValue: '1.00', unit: 'ratio', ref: 'Ref: 0.8 - 1.2', status: 'Normal', flag: 'Normal' },
      ],
      rxId: 'RX-0844',
      prescriptions: [
        { sno: 1, med: 'Inj. Cefazolin 1g IV', sub: 'Pre-operative orthopedic prophylaxis.', dosage: '1g IV', freq: '1 - 0 - 1', freqSub: 'BD', duration: '3 Days', instructions: 'Give 30 mins pre-incision.' },
        { sno: 2, med: 'Inj. Tramadol 50 mg IV', sub: 'Breakthrough fracture pain relief.', dosage: '50 mg IV', freq: '1 - 0 - 1', freqSub: 'BD', duration: '3 Days', instructions: 'Slow IV infusion.' },
      ],
      radiologyStudies: [
        { name: 'X-Ray – Right Femur', modality: 'Digital X-Ray', summary: 'Closed shaft fracture', impression: 'Scheduled for Fracture Fixation at 04:30 PM.', status: 'Abnormal', flag: 'Finding', time: '10:36 AM' },
        { name: 'USG Abdomen (FAST)', modality: 'Bedside USG', summary: 'Normal study', impression: 'No intra-abdominal injury.', status: 'Normal', flag: 'Normal', time: '10:39 AM' },
      ],
      alerts: [
        { id: 'ka-1', title: 'Pre-Op Fasting (NPO)', level: 'Warning', badge: 'WARNING MONITOR', desc: 'NPO from 11:00 AM for 04:30 PM Fracture Fixation.', acknowledged: false },
        { id: 'ka-2', title: 'Distal Pulse Intact', level: 'Info', badge: 'CLINICAL PRECAUTION', desc: 'Check dorsalis pedis every 4 hrs.', acknowledged: false },
      ],
      visitEvents: [
        { title: 'Ortho ER Intake', desc: 'Closed femur fracture immobilized.', date: '21 Dec 2026' },
        { title: 'FAST Scan Cleared', desc: 'No abdominal free fluid.', date: '21 Dec 2026' },
      ],
      nextAppointment: { date: 'Fri, 25 Dec', detail: 'Ortho Ward Physio – 11:00 AM', badge: 'Mobilization Plan' },
      initialMessage: { sender: 'Dr. Arjun Rao', text: 'Pre-op labs cleared; keep NPO for 04:30 PM fixation.', time: '10:42 AM' },
    };
  }

  if (key.includes('divya')) {
    return {
      bp: '112/72',
      pulse: '72',
      weight: '58',
      temp: '98.2 °F',
      bmi: '21.9',
      spo2: '99',
      vitalsParams: [
        { name: 'Blood Pressure', value: '112/72', prevValue: '110/70', unit: 'mmHg', ref: 'Ref: 90/60 - 120/80', status: 'Normal', flag: 'Normal' },
        { name: 'Pulse Rate', value: '72', prevValue: '76', unit: 'bpm', ref: 'Ref: 60 - 100', status: 'Normal', flag: 'Normal' },
        { name: 'SpO2', value: '99', prevValue: '99', unit: '%', ref: 'Ref: 95 - 100', status: 'Normal', flag: 'Normal' },
        { name: 'Temperature', value: '98.2', prevValue: '98.4', unit: '°F', ref: 'Ref: 97.0 - 99.5', status: 'Normal', flag: 'Normal' },
        { name: 'Pain Score (VAS)', value: '4/10', prevValue: '6/10', unit: 'scale', ref: 'Ref: 0 - 3', status: 'Abnormal', flag: 'Mild' },
      ],
      labPanelTitle: 'Spine & Soft Tissue Panel',
      labParams: [
        { name: 'Hemoglobin (Hb)', value: '12.1', prevValue: '12.2', unit: 'g/dL', ref: 'Ref: 12.0 - 15.5', status: 'Normal', flag: 'Normal' },
        { name: 'WBC Count', value: '7.6', prevValue: '7.8', unit: '10^3/µL', ref: 'Ref: 4.5 - 11.0', status: 'Normal', flag: 'Normal' },
        { name: 'ESR', value: '28', prevValue: '24', unit: 'mm/hr', ref: 'Ref: 0 - 20', status: 'Abnormal', flag: 'Elevated' },
      ],
      rxId: 'RX-0845',
      prescriptions: [
        { sno: 1, med: 'Tab. Pregabalin 75 mg', sub: 'Cervical radicular pain relief.', dosage: '1 Tablet', freq: '0 - 0 - 1', freqSub: 'HS (Night)', duration: '14 Days', instructions: 'Take at bedtime.' },
        { sno: 2, med: 'Tab. Paracetamol 650 mg', sub: 'Analgesia & anti-inflammatory.', dosage: '1 Tablet', freq: '1 - 1 - 1', freqSub: 'TID', duration: '5 Days', instructions: 'Take after food.' },
      ],
      radiologyStudies: [
        { name: 'MRI – Cervical Spine', modality: '1.5T MRI', summary: 'C5-C6 mild disc bulge', impression: 'No cord compression or ligamentous instability; soft collar advised.', status: 'Normal', flag: 'Reviewed', time: '10:30 AM' },
      ],
      alerts: [
        { id: 'di-1', title: 'Sulfa Drug Allergy', level: 'Warning', badge: 'ALLERGY ALERT', desc: 'Avoid sulfonamide antibiotics & celecoxib.', acknowledged: false },
        { id: 'di-2', title: 'Cervical Collar Precaution', level: 'Info', badge: 'CLINICAL PRECAUTION', desc: 'Maintain Philadelphia collar during ambulation.', acknowledged: false },
      ],
      visitEvents: [
        { title: 'Spine Ward Admission', desc: 'Admitted to W-206 / B-2 for MRI Spine.', date: '21 Dec 2026' },
        { title: 'MRI Spine Completed', desc: 'No acute cord compression.', date: '21 Dec 2026' },
      ],
      nextAppointment: { date: 'Sat, 26 Dec', detail: 'Neuro Spine OPD – 10:30 AM', badge: 'Collar Weaning Review' },
      initialMessage: { sender: 'Dr. Nikhil V.', text: 'MRI Spine shows no cord compression; continue cervical collar.', time: '10:44 AM' },
    };
  }

  // Unique deterministic profile for any patient across Patients / Investigations / Procedures / Admissions
  const seed = patient.name
    .split('')
    .reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const sys = 110 + (seed % 26);
  const dia = 70 + (seed % 16);
  const hr = 70 + (seed % 28);
  const spo2 = 96 + (seed % 4);
  const hb = (11.2 + (seed % 32) / 10).toFixed(1);
  const wbc = (6.8 + (seed % 45) / 10).toFixed(1);
  const pain = 3 + (seed % 5);

  return {
    bp: `${sys}/${dia}`,
    pulse: String(hr),
    weight: String(56 + (seed % 26)),
    temp: `98.${2 + (seed % 6)} °F`,
    bmi: (21.5 + (seed % 35) / 10).toFixed(1),
    spo2: String(spo2),
    vitalsParams: [
      { name: 'Blood Pressure', value: `${sys}/${dia}`, prevValue: `${sys + 4}/${dia + 2}`, unit: 'mmHg', ref: 'Ref: 90/60 - 120/80', status: sys > 128 ? 'Abnormal' : 'Normal', flag: sys > 128 ? 'Elevated' : 'Normal' },
      { name: 'Pulse Rate', value: String(hr), prevValue: String(hr + 6), unit: 'bpm', ref: 'Ref: 60 - 100', status: hr > 98 ? 'Abnormal' : 'Normal', flag: hr > 98 ? 'High' : 'Normal' },
      { name: 'SpO2', value: String(spo2), prevValue: String(Math.max(94, spo2 - 1)), unit: '%', ref: 'Ref: 95 - 100', status: 'Normal', flag: 'Normal' },
      { name: 'Temperature', value: `98.${2 + (seed % 6)}`, prevValue: '98.4', unit: '°F', ref: 'Ref: 97.0 - 99.5', status: 'Normal', flag: 'Normal' },
      { name: 'Pain Score (VAS)', value: `${pain}/10`, prevValue: `${Math.min(10, pain + 2)}/10`, unit: 'scale', ref: 'Ref: 0 - 3', status: pain > 4 ? 'Abnormal' : 'Normal', flag: pain > 4 ? 'Moderate' : 'Controlled' },
    ],
    labPanelTitle: `${patient.department} Trauma Panel`,
    labParams: [
      { name: 'Hemoglobin (Hb)', value: hb, prevValue: (Number(hb) + 0.2).toFixed(1), unit: 'g/dL', ref: 'Ref: 12.0 - 15.5', status: Number(hb) < 12 ? 'Abnormal' : 'Normal', flag: Number(hb) < 12 ? 'Low' : 'Normal' },
      { name: 'WBC Count', value: wbc, prevValue: (Number(wbc) + 0.5).toFixed(1), unit: '10^3/µL', ref: 'Ref: 4.5 - 11.0', status: Number(wbc) > 11 ? 'Abnormal' : 'Normal', flag: Number(wbc) > 11 ? 'High' : 'Normal' },
      { name: 'Platelet Count', value: String(195 + (seed % 85)), prevValue: String(200 + (seed % 80)), unit: '10^3/µL', ref: 'Ref: 150 - 400', status: 'Normal', flag: 'Normal' },
      { name: 'INR', value: `1.0${seed % 9}`, prevValue: '1.04', unit: 'ratio', ref: 'Ref: 0.8 - 1.2', status: 'Normal', flag: 'Normal' },
    ],
    rxId: `RX-${patient.id.replace(/\D/g, '').slice(-4) || String(1000 + (seed % 8999))}`,
    prescriptions: [
      { sno: 1, med: 'Tab. Paracetamol 650 mg', sub: `Pain control for ${patient.department}.`, dosage: '1 Tablet', freq: '1 - 0 - 1', freqSub: 'BD', duration: '5 Days', instructions: 'Take after food.' },
      { sno: 2, med: 'Inj. Pantoprazole 40 mg', sub: 'Gastric protection cover.', dosage: '40 mg', freq: '1 - 0 - 0', freqSub: 'OD (Morning)', duration: '7 Days', instructions: 'Before breakfast.' },
    ],
    radiologyStudies: [
      { name: `${patient.department} – Imaging`, modality: 'Digital X-Ray / CT', summary: patient.chiefComplaint, impression: 'Reviewed by attending trauma specialist.', status: 'Normal', flag: 'Reviewed', time: '10:15 AM' },
    ],
    alerts: [
      { id: `${patient.id}-1`, title: `${patient.department} Monitoring`, level: 'Info', badge: 'CLINICAL PRECAUTION', desc: `Monitor ${patient.name} (${patient.id}) and follow ${patient.attendingDoctor}'s orders.`, acknowledged: false },
    ],
    visitEvents: [
      { title: `${patient.visitType} Intake`, desc: patient.chiefComplaint, date: '21 Dec 2026' },
      { title: `${patient.department} Review`, desc: `Evaluated by ${patient.attendingDoctor}.`, date: '21 Dec 2026' },
    ],
    nextAppointment: { date: 'Mon, 28 Dec', detail: `${patient.department} Follow-up – 10:00 AM`, badge: 'Clinical Review' },
    initialMessage: { sender: patient.attendingDoctor, text: `Care plan active for ${patient.name} (${patient.id}).`, time: '10:30 AM' },
  };
}
