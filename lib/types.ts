export type Language = 'en' | 'de';
export type ThemeMode = 'light' | 'dark';

export type AppModule =
  | 'dashboard'
  | 'cases'
  | 'new-case'
  | 'assistant'
  | 'imaging'
  | 'diagnostic'
  | 'treatment'
  | 'knowledge'
  | 'reports'
  | 'analytics'
  | 'settings';

export type AssessmentStatus =
  | 'Needs Information'
  | 'Awaiting Review'
  | 'In Assessment'
  | 'Confirmed'
  | 'Archived';

export type ImagingModality = 'X-Ray' | 'CT' | 'MRI';

export type SchematicStudyType =
  | 'ap-garden-3'
  | 'ap-garden-4'
  | 'ap-garden-1'
  | 'ap-occult-normal'
  | 'ap-intertrochanteric'
  | 'ap-pauwels-3'
  | 'lat-hip-displaced'
  | 'lat-hip-impacted'
  | 'ct-coronal-neck'
  | 'ct-axial-neck'
  | 'ct-sagittal-neck'
  | 'mri-stir-occult'
  | 'mri-t1-edema';

export interface ImagingAnnotation {
  id: string;
  label: string;
  labelDe: string;
  x: number; // percentage 0-100
  y: number; // percentage 0-100
  type: 'fracture' | 'landmark' | 'review';
  detail: string;
}

export interface ImagingStudy {
  id: string;
  modality: ImagingModality;
  viewName: string;
  viewNameDe: string;
  acquiredAt: string;
  schematicType: SchematicStudyType;
  sliceCount: number;
  imageQuality: 'Diagnostic — Optimal' | 'Diagnostic — Adequate Rotation' | 'Limited — External Rotation';
  simulatedFindings: {
    anatomicalRegion: string;
    suspectedLocation: string;
    displacement: string;
    reviewAreas: string[];
    additionalConsiderations: string;
  };
  annotations: ImagingAnnotation[];
}

export type GardenGrade = 'Garden I' | 'Garden II' | 'Garden III' | 'Garden IV' | 'N/A (Extra-capsular)';
export type PauwelsType = 'Pauwels I (<30°)' | 'Pauwels II (30°–50°)' | 'Pauwels III (>50°)' | 'N/A';

export interface DifferentialConsideration {
  id: string;
  condition: string;
  conditionDe: string;
  aiPriority: 'Primary Consideration' | 'Secondary Consideration' | 'Rule-Out Consideration';
  supportingFindings: string[];
  missingInformation: string[];
  imagingConsiderations: string;
  references: string[];
  surgeonDecision: 'Pending' | 'Accepted' | 'Rejected' | 'Modified';
  surgeonNote?: string;
}

export type TreatmentCategory =
  | 'Internal Fixation'
  | 'Hemiarthroplasty'
  | 'Total Hip Arthroplasty'
  | 'Non-Operative Consideration';

export interface TreatmentOption {
  id: string;
  category: TreatmentCategory;
  title: string;
  titleDe: string;
  aiAlignment: 'Guideline-Aligned Option' | 'Conditional Alternative' | 'Usually Less Favored';
  clinicalConsiderations: string;
  patientFactors: string[];
  advantages: string[];
  limitations: string[];
  openQuestions: string[];
  guidelineReferences: string[];
  surgeonStatus: 'Pending' | 'Selected for Plan' | 'Approved Consideration' | 'Modified' | 'Rejected';
  surgeonNote?: string;
}

export interface MissingInfoItem {
  id: string;
  key: 'anticoagulants' | 'baselineMobility' | 'cognitiveStatus' | 'weightBearing' | 'osteoporosisHistory' | 'mechanismDetail';
  label: string;
  labelDe: string;
  resolved: boolean;
  value?: string;
}

export interface TimelineEvent {
  id: string;
  timestamp: string;
  actor: string;
  summary: string;
  type: 'intake' | 'imaging' | 'ai' | 'surgeon' | 'report';
}

export interface ChatMessage {
  id: string;
  role: 'assistant' | 'surgeon';
  content: string;
  timestamp: string;
  isSimulated?: boolean;
  reasoningSummary?: string;
  suggestedResponses?: {
    label: string;
    updatesKey?: MissingInfoItem['key'];
    updatesValue?: string;
    nextBranchId?: string;
  }[];
  guidelineRefs?: { title: string; source: string; docId: string }[];
  nextSteps?: string[];
  attachedImagingId?: string;
}

export interface PatientCase {
  id: string;
  patientCode: string;
  age: number;
  sex: 'Female' | 'Male';
  suspectedCondition: string;
  suspectedConditionDe: string;
  presentingComplaint: string;
  mechanismOfInjury: string;
  painScore: number;
  weightBearingStatus: string;
  medicalHistory: string;
  baselineMobility: string;
  osteoporosisHistory: string;
  cognitiveStatus: string;
  medications: string[];
  anticoagulantStatus: string;
  comorbidities: string[];
  examFindings: string;
  status: AssessmentStatus;
  completeness: number; // 0-100
  lastUpdated: string;
  imagingStudies: ImagingStudy[];
  missingInfoChecklist: MissingInfoItem[];
  aiSuggestedGarden: GardenGrade;
  surgeonConfirmedGarden?: GardenGrade;
  aiSuggestedPauwels: PauwelsType;
  surgeonConfirmedPauwels?: PauwelsType;
  differentials: DifferentialConsideration[];
  treatmentOptions: TreatmentOption[];
  selectedTreatmentId?: string;
  surgeonNotes: string;
  diagnosisConfirmedBySurgeon: boolean;
  timeline: TimelineEvent[];
  isArchived?: boolean;
}

export interface KnowledgeDocument {
  id: string;
  title: string;
  titleDe: string;
  category:
    | 'NICE Guidance'
    | 'AO Surgery Reference'
    | 'AAOS Guidance'
    | 'German DGU/AWMF Guidelines'
    | 'Hospital Clinical Protocols';
  version: string;
  publishedYear: string;
  reviewStatus: 'Verified Reference' | 'Local Draft Protocol';
  summary: string;
  keyPoints: string[];
  externalUrl?: string;
  sourceOrg: string;
}

export interface ClinicalReport {
  id: string;
  caseId: string;
  patientCode: string;
  createdAt: string;
  author: string;
  status: 'Draft' | 'Finalized';
  sections: {
    caseSummary: string;
    clinicalPresentation: string;
    medicalHistory: string;
    examFindings: string;
    simulatedImagingReview: string;
    simulatedClassification: string;
    confirmedClassification: string;
    differentialDiagnosis: string;
    treatmentConsiderations: string;
    supportingReferences: string;
    surgeonNotes: string;
  };
}

export interface NotificationItem {
  id: string;
  title: string;
  titleDe: string;
  detail: string;
  caseId?: string;
  module?: AppModule;
  timestamp: string;
  read: boolean;
  severity: 'info' | 'warning' | 'critical';
}

export interface SurgeonProfile {
  name: string;
  title: string;
  email: string;
  hospital: string;
  department: string;
  specialty: string;
  licenseRegion: string;
  preferences: {
    autoHighlightMissingInfo: boolean;
    showSimulatedOverlaysByDefault: boolean;
    requireExplicitConfirmationBeforeReport: boolean;
    notifyPendingReviews: boolean;
    notifyMissingAnticoagulants: boolean;
    anonymizeExportsByDefault: boolean;
  };
}

export interface GuidedTourStep {
  step: number;
  title: string;
  titleDe: string;
  description: string;
  descriptionDe: string;
  targetModule: AppModule;
  actionLabel: string;
  actionLabelDe: string;
}
