import type { NavMenuItem, RoleId, RoleProfile } from '@/types/domain.types';

export const ROLE_PROFILES: Record<RoleId, RoleProfile> = {
  inspector: {
    id: 'inspector',
    nameTh: 'วิศวกรตรวจสอบความปลอดภัย (ศบส.)',
    nameEn: 'Safety Inspector Engineer (HSS)',
    userName: 'นายกิตติพงศ์ ใจดี',
    userInitials: 'กท',
    avatarUrl: '/images/avatars/inspector.svg',
    licenseOrTitle: 'วฟก. 45812 · ศบส. เขต 6',
    defaultHospitalId: 'hosp-chonburi',
    homeRoute: '/dashboard',
    icon: 'engineering',
  },
  hospital: {
    id: 'hospital',
    nameTh: 'วิศวกรประจำโรงพยาบาล / จป.วิชาชีพ',
    nameEn: 'Hospital Engineer / Safety Officer',
    userName: 'น.ส.สุภาพร รักษ์ปลอดภัย',
    userInitials: 'สภ',
    avatarUrl: '/images/avatars/hospital.svg',
    licenseOrTitle: 'วิศวกรประจำ รพ.ชลบุรี',
    defaultHospitalId: 'hosp-chonburi',
    homeRoute: '/defects',
    icon: 'health_and_safety',
  },
  approver: {
    id: 'approver',
    nameTh: 'ผู้ตรวจทานและอนุมัติรายงาน',
    nameEn: 'Report Reviewer & Approver',
    userName: 'นายสมชาย มั่นคง',
    userInitials: 'สช',
    avatarUrl: '/images/avatars/approver.svg',
    licenseOrTitle: 'หัวหน้ากลุ่มงานวิศวกรรมการแพทย์',
    defaultHospitalId: 'hosp-chonburi',
    homeRoute: '/approval',
    icon: 'verified',
  },
  executive: {
    id: 'executive',
    nameTh: 'ผู้บริหารโรงพยาบาล / ทีมพัฒนาคุณภาพ',
    nameEn: 'Hospital Executive / HA Quality Team',
    userName: 'พญ.วิภาดา สุขสันต์',
    userInitials: 'วภ',
    avatarUrl: '/images/avatars/executive.svg',
    licenseOrTitle: 'ผู้อำนวยการ / ทีมพัฒนาคุณภาพ HA',
    defaultHospitalId: 'hosp-chonburi',
    homeRoute: '/dashboard',
    icon: 'account_balance',
  },
  admin: {
    id: 'admin',
    nameTh: 'ผู้ดูแลระบบส่วนกลาง (System Admin)',
    nameEn: 'System Administrator',
    userName: 'นายธนพล ดูแลระบบ',
    userInitials: 'ธพ',
    avatarUrl: '/images/avatars/admin.svg',
    licenseOrTitle: 'ศูนย์เทคโนโลยีสารสนเทศ',
    defaultHospitalId: 'hosp-chonburi',
    homeRoute: '/admin',
    icon: 'admin_panel_settings',
  },
};

export const ROLE_ORDER: RoleId[] = ['inspector', 'hospital', 'approver', 'executive', 'admin'];

export const NAV_MENU_ITEMS: NavMenuItem[] = [
  {
    id: 'dashboard',
    labelKey: 'nav.dashboard',
    mobileLabelKey: 'nav.mobileDashboard',
    icon: 'grid_view',
    to: '/dashboard',
    roles: ['inspector', 'hospital', 'approver', 'executive', 'admin'],
  },
  {
    id: 'sessions',
    labelKey: 'nav.sessions',
    mobileLabelKey: 'nav.mobileSessions',
    icon: 'event_note',
    to: '/sessions',
    roles: ['inspector'],
  },
  {
    id: 'equipment',
    labelKey: 'nav.equipment',
    mobileLabelKey: 'nav.mobileEquipment',
    icon: 'medical_services',
    to: '/equipment',
    roles: ['inspector', 'hospital'],
  },
  {
    id: 'checklist',
    labelKey: 'nav.checklist',
    mobileLabelKey: 'nav.mobileChecklist',
    icon: 'fact_check',
    to: '/checklist',
    roles: ['inspector'],
  },
  {
    id: 'report',
    labelKey: 'nav.report',
    mobileLabelKey: 'nav.mobileReport',
    icon: 'table_chart',
    to: '/report',
    roles: ['inspector', 'hospital', 'approver', 'executive'],
  },
  {
    id: 'approval',
    labelKey: 'nav.approval',
    mobileLabelKey: 'nav.mobileApproval',
    icon: 'draw',
    to: '/approval',
    roles: ['approver'],
    badgeType: 'pending',
  },
  {
    id: 'defects',
    labelKey: 'nav.defects',
    mobileLabelKey: 'nav.mobileDefects',
    icon: 'report_problem',
    to: '/defects',
    roles: ['inspector', 'hospital', 'executive'],
    badgeType: 'red',
  },
  {
    id: 'criteria',
    labelKey: 'nav.criteria',
    mobileLabelKey: 'nav.mobileCriteria',
    icon: 'gavel',
    to: '/criteria',
    roles: ['inspector', 'approver', 'admin'],
  },
  {
    id: 'archive',
    labelKey: 'nav.archive',
    mobileLabelKey: 'nav.mobileArchive',
    icon: 'folder_open',
    to: '/archive',
    roles: ['executive', 'inspector', 'hospital', 'approver'],
  },
  {
    id: 'admin',
    labelKey: 'nav.admin',
    mobileLabelKey: 'nav.mobileAdmin',
    icon: 'domain',
    to: '/admin',
    roles: ['admin'],
  },
  {
    id: 'audit',
    labelKey: 'nav.audit',
    mobileLabelKey: 'nav.mobileAudit',
    icon: 'history',
    to: '/audit',
    roles: ['admin'],
  },
];

export function canRoleAccessPath(role: RoleId, path: string): boolean {
  const matched = NAV_MENU_ITEMS.find((item) => path === item.to || path.startsWith(`${item.to}/`));
  if (!matched) {
    return true;
  }
  return matched.roles.includes(role);
}
