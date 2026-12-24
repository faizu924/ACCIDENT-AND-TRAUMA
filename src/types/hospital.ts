export type NavPage =
  | 'dashboard'
  | 'er-triage'
  | 'patients'
  | 'investigations'
  | 'procedures'
  | 'admissions'
  | 'reports';

export type TriagePriority = 'P1' | 'P2' | 'P3';

export interface ERQueueItem {
  id: string;
  erNumber: string;
  patientName: string;
  age: number;
  sex: 'M' | 'F';
  arrivalTime: string;
  priority: TriagePriority;
  condition: string;
  status: 'In Resuscitation' | 'CT Scan' | 'Ortho Review' | 'Treatment' | 'X-Ray' | 'In Triage' | 'Observation';
}

export interface BedAreaStatus {
  area: string;
  totalBeds: number;
  occupied: number;
  available: number;
}

export interface EmergencySurgeryItem {
  id: string;
  time: string;
  patient: string;
  procedure: string;
  surgeon: string;
  status: 'In Progress' | 'Scheduled' | 'Pending' | 'Completed';
  ot?: string;
}

export interface PatientRecord {
  id: string;
  name: string;
  age: number;
  sex: 'M' | 'F';
  department: string;
  visitType: 'ER' | 'OPD' | 'IPD';
  status: 'In Treatment' | 'Consultation' | 'Observation' | 'Admitted' | 'Follow-up';
  lastVisit: string;
  phone: string;
  bloodGroup: string;
  allergies: string;
  attendingDoctor: string;
  chiefComplaint: string;
}

export interface InvestigationOrder {
  id: string;
  patientName: string;
  patientId: string;
  age: number;
  sex: 'M' | 'F';
  tests: string;
  department: string;
  status: 'In Progress' | 'Pending' | 'Scheduled' | 'Completed';
  orderedAt: string;
  resultSummary?: string;
  isAbnormal?: boolean;
}

export interface ScheduledInvestigation {
  time: string;
  test: string;
  patientId: string;
  status: 'In Progress' | 'Scheduled' | 'Pending';
}

export interface AdmissionRecord {
  admissionNo: string;
  patientName: string;
  age: number;
  sex: 'M' | 'F';
  department: string;
  roomBed: string;
  status: 'Admitted' | 'In Progress' | 'Pending';
  admittedDate: string;
}

export interface WardBedStatus {
  ward: string;
  occupied: number;
  total: number;
  color: 'emerald' | 'sky' | 'teal' | 'indigo';
}

export interface OperatingTheatre {
  id: string;
  name: string;
  status: 'In Use' | 'Scheduled' | 'Available';
  procedure?: string;
  timeSlot?: string;
}
