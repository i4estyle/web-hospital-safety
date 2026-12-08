export type RoleId = 'inspector' | 'hospital' | 'approver' | 'executive' | 'admin';

export type HospitalBuildingType = 'A' | 'B';

export type InspectionCategoryId =
  'building' | 'electrical' | 'medical-gas' | 'medical-device' | 'environment' | 'water';

export type CheckStatus = 'pass' | 'fail' | 'pending' | 'na';

export type EquipmentStatus = 'normal' | 'broken' | 'calibrating' | 'removed';

export type SessionStatus = 'in-progress' | 'pending-approval' | 'approved' | 'returned';

export type DefectStatus = 'pending' | 'in-progress' | 'fixed-pending-verify' | 'closed';

export type CalibrationStatus = 'valid' | 'expiring' | 'expired';

export type RuleOperator = 'gte' | 'lte' | 'range' | 'abs-lte' | 'boolean';

export interface RoleProfile {
  id: RoleId;
  nameTh: string;
  nameEn: string;
  userName: string;
  userInitials: string;
  avatarUrl: string;
  licenseOrTitle: string;
  defaultHospitalId: string;
  homeRoute: string;
  icon: string;
}

export interface HospitalItem {
  id: string;
  code: string;
  name: string;
  buildingType: HospitalBuildingType;
  beds: number;
  buildings: string[];
  wastewaterNote: string;
}

export interface InstrumentItem {
  id: string;
  code: string;
  name: string;
  model: string;
  calibratedAt: string;
  expiresAt: string;
  status: CalibrationStatus;
  certificateNo: string;
}

export interface EquipmentItem {
  id: string;
  code: string;
  assetNo: string;
  name: string;
  category: string;
  hospitalId: string;
  location: string;
  lastCalibrated: string;
  status: EquipmentStatus;
  addedOnSite: boolean;
  removeReason?: string;
  removeNote?: string;
}

export interface ChecklistItem {
  id: string;
  code: string;
  categoryId: InspectionCategoryId;
  hospitalId: string;
  sessionId: string;
  title: string;
  building: string;
  criteriaText: string;
  lawRef: string;
  operator: RuleOperator;
  minVal?: number;
  maxVal?: number;
  plausibleMin: number;
  plausibleMax: number;
  unit: string;
  measuredValue: string;
  status: CheckStatus;
  cause: string;
  investigating: boolean;
  recommendation: string;
  naReason: string;
  photoUrl?: string;
  photoName?: string;
}

export interface InspectionSession {
  id: string;
  reportNo: string;
  hospitalId: string;
  areaSummary: string;
  inspectorName: string;
  inspectorLicense: string;
  inspectedDate: string;
  formVersion: string;
  revision: number;
  status: SessionStatus;
  locked: boolean;
  approvedBy?: string;
  approvedAt?: string;
  returnReason?: string;
  returnComment?: string;
  instrumentIds: string[];
  pdpaAcknowledged: boolean;
}

export interface DefectItem {
  id: string;
  code: string;
  checklistItemId: string;
  sessionId: string;
  hospitalId: string;
  categoryId: InspectionCategoryId;
  categoryLabel: string;
  title: string;
  building: string;
  measuredText: string;
  criteriaText: string;
  lawRef: string;
  cause: string;
  recommendation: string;
  status: DefectStatus;
  assignee: string;
  dueDate: string;
  fixDetail: string;
  beforePhoto: string;
  afterPhoto: string;
}

export interface LegalStandardItem {
  id: string;
  code: string;
  categoryId: InspectionCategoryId;
  topic: string;
  threshold: string;
  unit: string;
  lawRef: string;
  version: string;
  status: 'verified' | 'pending';
}

export interface SystemUserItem {
  id: string;
  username: string;
  fullName: string;
  department: string;
  roles: RoleId[];
  hospitalIds: string[];
  ssoLinked: boolean;
  active: boolean;
}

export interface AuditLogItem {
  id: string;
  timestamp: string;
  actorName: string;
  roleLabel: string;
  hospitalName: string;
  activity: string;
  severity: 'normal' | 'alert' | 'success';
  beforeVal: string;
  afterVal: string;
}

export interface PdpaRequestItem {
  id: string;
  date: string;
  requester: string;
  rightType: string;
  status: 'open' | 'completed';
}

export interface NotificationItem {
  id: string;
  type: 'red-alert' | 'calibration' | 'report';
  title: string;
  titleEn?: string;
  detail: string;
  detailEn?: string;
  timestamp: string;
  timestampEn?: string;
  read: boolean;
  targetRoute: string;
  roles: RoleId[];
}

export interface NavMenuItem {
  id: string;
  labelKey: string;
  mobileLabelKey?: string;
  icon: string;
  to: string;
  roles: RoleId[];
  badgeType?: 'red' | 'pending';
}
