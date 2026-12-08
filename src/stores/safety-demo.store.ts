import { computed, ref } from 'vue';
import { defineStore } from 'pinia';
import {
  INITIAL_AUDIT_LOGS,
  INITIAL_CHECKLIST,
  INITIAL_DEFECTS,
  INITIAL_EQUIPMENT,
  INITIAL_HOSPITALS,
  INITIAL_INSTRUMENTS,
  INITIAL_NOTIFICATIONS,
  INITIAL_PDPA_REQUESTS,
  INITIAL_SESSIONS,
  INITIAL_STANDARDS,
  INITIAL_USERS,
  INSPECTION_CATEGORIES,
  getCategoryEvidencePhotos,
} from '@/constants/mock-seed';
import { evaluateChecklistMeasurement } from '@/utils/criteria-evaluator';
import { sanitizeText } from '@/utils/validators';
import type {
  AuditLogItem,
  CheckStatus,
  ChecklistItem,
  DefectItem,
  DefectStatus,
  EquipmentItem,
  EquipmentStatus,
  HospitalBuildingType,
  HospitalItem,
  InspectionSession,
  InstrumentItem,
  LegalStandardItem,
  NotificationItem,
  PdpaRequestItem,
  RoleId,
  SystemUserItem,
} from '@/types/domain.types';

const DEMO_STORAGE_KEY = 'hs_demo_data_v6';

interface DemoSnapshot {
  hospitals: HospitalItem[];
  instruments: InstrumentItem[];
  equipment: EquipmentItem[];
  sessions: InspectionSession[];
  checklist: ChecklistItem[];
  defects: DefectItem[];
  standards: LegalStandardItem[];
  users: SystemUserItem[];
  auditLogs: AuditLogItem[];
  pdpaRequests: PdpaRequestItem[];
  notifications: NotificationItem[];
  activeSessionId: string;
}

function deepClone<T>(val: T): T {
  return JSON.parse(JSON.stringify(val)) as T;
}

function formatNowThai(): string {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return `08 ธ.ค. 69 · ${hh}:${mm}`;
}

export const useSafetyDemoStore = defineStore('safety-demo', () => {
  const hospitals = ref<HospitalItem[]>(deepClone(INITIAL_HOSPITALS));
  const instruments = ref<InstrumentItem[]>(deepClone(INITIAL_INSTRUMENTS));
  const equipment = ref<EquipmentItem[]>(deepClone(INITIAL_EQUIPMENT));
  const sessions = ref<InspectionSession[]>(deepClone(INITIAL_SESSIONS));
  const checklist = ref<ChecklistItem[]>(deepClone(INITIAL_CHECKLIST));
  const defects = ref<DefectItem[]>(deepClone(INITIAL_DEFECTS));
  const standards = ref<LegalStandardItem[]>(deepClone(INITIAL_STANDARDS));
  const users = ref<SystemUserItem[]>(deepClone(INITIAL_USERS));
  const auditLogs = ref<AuditLogItem[]>(deepClone(INITIAL_AUDIT_LOGS));
  const pdpaRequests = ref<PdpaRequestItem[]>(deepClone(INITIAL_PDPA_REQUESTS));
  const notifications = ref<NotificationItem[]>(deepClone(INITIAL_NOTIFICATIONS));
  const activeSessionId = ref<string>('INS-2569-014');

  const persist = (): void => {
    const snap: DemoSnapshot = {
      hospitals: hospitals.value,
      instruments: instruments.value,
      equipment: equipment.value,
      sessions: sessions.value,
      checklist: checklist.value,
      defects: defects.value,
      standards: standards.value,
      users: users.value,
      auditLogs: auditLogs.value,
      pdpaRequests: pdpaRequests.value,
      notifications: notifications.value,
      activeSessionId: activeSessionId.value,
    };
    localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(snap));
  };

  const hydrate = (): void => {
    const raw = localStorage.getItem(DEMO_STORAGE_KEY);
    if (!raw) {
      return;
    }
    try {
      const parsed = JSON.parse(raw) as Partial<DemoSnapshot>;
      if (parsed.hospitals) hospitals.value = parsed.hospitals;
      if (parsed.instruments) instruments.value = parsed.instruments;
      if (parsed.equipment) equipment.value = parsed.equipment;
      if (parsed.sessions) sessions.value = parsed.sessions;
      if (parsed.checklist) checklist.value = parsed.checklist;
      if (parsed.defects) defects.value = parsed.defects;
      if (parsed.standards) standards.value = parsed.standards;
      if (parsed.users) users.value = parsed.users;
      if (parsed.auditLogs) auditLogs.value = parsed.auditLogs;
      if (parsed.pdpaRequests) pdpaRequests.value = parsed.pdpaRequests;
      if (parsed.notifications) notifications.value = parsed.notifications;
      if (parsed.activeSessionId) activeSessionId.value = parsed.activeSessionId;
    } catch {
      localStorage.removeItem(DEMO_STORAGE_KEY);
    }
  };

  hydrate();

  const resetDemo = (): void => {
    hospitals.value = deepClone(INITIAL_HOSPITALS);
    instruments.value = deepClone(INITIAL_INSTRUMENTS);
    equipment.value = deepClone(INITIAL_EQUIPMENT);
    sessions.value = deepClone(INITIAL_SESSIONS);
    checklist.value = deepClone(INITIAL_CHECKLIST);
    defects.value = deepClone(INITIAL_DEFECTS);
    standards.value = deepClone(INITIAL_STANDARDS);
    users.value = deepClone(INITIAL_USERS);
    auditLogs.value = deepClone(INITIAL_AUDIT_LOGS);
    pdpaRequests.value = deepClone(INITIAL_PDPA_REQUESTS);
    notifications.value = deepClone(INITIAL_NOTIFICATIONS);
    activeSessionId.value = 'INS-2569-014';
    localStorage.removeItem(DEMO_STORAGE_KEY);
  };

  const activeSession = computed<InspectionSession>(
    () => sessions.value.find((s) => s.id === activeSessionId.value) ?? sessions.value[0]!,
  );

  const getHospitalById = (id: string): HospitalItem =>
    hospitals.value.find((h) => h.id === id) ?? hospitals.value[0]!;

  const pushAudit = (
    actorName: string,
    roleLabel: string,
    hospitalName: string,
    activity: string,
    beforeVal: string,
    afterVal: string,
    severity: AuditLogItem['severity'] = 'normal',
  ): void => {
    auditLogs.value.unshift({
      id: `aud-${Date.now()}`,
      timestamp: formatNowThai(),
      actorName,
      roleLabel,
      hospitalName,
      activity,
      severity,
      beforeVal,
      afterVal,
    });
  };

  const pushNotification = (
    type: NotificationItem['type'],
    title: string,
    detail: string,
    targetRoute: string,
    roles: RoleId[],
    titleEn?: string,
    detailEn?: string,
  ): void => {
    notifications.value.unshift({
      id: `noti-${Date.now()}`,
      type,
      title,
      ...(titleEn ? { titleEn } : {}),
      detail,
      ...(detailEn ? { detailEn } : {}),
      timestamp: 'เมื่อสักครู่',
      timestampEn: 'Just now',
      read: false,
      targetRoute,
      roles,
    });
  };

  const addSession = (payload: {
    hospitalId: string;
    areaSummary: string;
    instrumentId: string;
    actorName: string;
    actorLicense: string;
  }): InspectionSession => {
    const seq = 15 + sessions.value.length;
    const id = `INS-2569-0${seq}`;
    const hosp = getHospitalById(payload.hospitalId);
    const created: InspectionSession = {
      id,
      reportNo: `RPT-2569-0${seq}`,
      hospitalId: payload.hospitalId,
      areaSummary: sanitizeText(payload.areaSummary),
      inspectorName: payload.actorName,
      inspectorLicense: payload.actorLicense,
      inspectedDate: '08 ธันวาคม 2569',
      formVersion: 'v1.2',
      revision: 1,
      status: 'in-progress',
      locked: false,
      instrumentIds: ['inst-lm02', payload.instrumentId],
      pdpaAcknowledged: true,
    };
    sessions.value.unshift(created);
    activeSessionId.value = id;
    pushAudit(
      payload.actorName,
      'วิศวกรตรวจสอบความปลอดภัย',
      hosp.name,
      `เปิดรอบการตรวจใหม่ (${id})`,
      '-',
      `PDPA รับทราบแล้ว · ฟอร์ม v1.2`,
    );
    persist();
    return created;
  };

  const addEquipmentItem = (
    payload: Omit<EquipmentItem, 'id' | 'addedOnSite'>,
    actorName: string,
  ): EquipmentItem => {
    const item: EquipmentItem = {
      ...payload,
      id: `eq-${Date.now()}`,
      code: payload.code.trim().toUpperCase(),
      assetNo: sanitizeText(payload.assetNo),
      name: sanitizeText(payload.name),
      location: sanitizeText(payload.location),
      addedOnSite: true,
    };
    equipment.value.push(item);
    const hosp = getHospitalById(payload.hospitalId);
    pushAudit(
      actorName,
      'วิศวกรตรวจสอบความปลอดภัย',
      hosp.name,
      `เพิ่มรายการอุปกรณ์หน้างาน (${item.code})`,
      `เดิม ${equipment.value.length - 1} รายการ`,
      `ใหม่ ${equipment.value.length} รายการ (${item.name})`,
    );
    persist();
    return item;
  };

  const removeEquipmentSoft = (
    id: string,
    reason: string,
    note: string,
    actorName: string,
  ): void => {
    const target = equipment.value.find((e) => e.id === id);
    if (!target) return;
    const prevStatus = target.status;
    target.status = 'removed';
    target.removeReason = sanitizeText(reason);
    target.removeNote = sanitizeText(note);
    const hosp = getHospitalById(target.hospitalId);
    pushAudit(
      actorName,
      'วิศวกรตรวจสอบความปลอดภัย',
      hosp.name,
      `นำอุปกรณ์ออกโดยเก็บประวัติเดิม (${target.code})`,
      prevStatus,
      `removed (${target.removeReason})`,
    );
    persist();
  };

  const restoreEquipment = (id: string, actorName: string): void => {
    const target = equipment.value.find((e) => e.id === id);
    if (!target) return;
    target.status = 'normal';
    delete target.removeReason;
    delete target.removeNote;
    const hosp = getHospitalById(target.hospitalId);
    pushAudit(
      actorName,
      'วิศวกรตรวจสอบความปลอดภัย',
      hosp.name,
      `กู้คืนอุปกรณ์กลับเข้าตรวจ (${target.code})`,
      'removed',
      'normal',
    );
    persist();
  };

  const updateEquipmentStatus = (id: string, nextStatus: EquipmentStatus): void => {
    const target = equipment.value.find((e) => e.id === id);
    if (!target) return;
    target.status = nextStatus;
    persist();
  };

  const importSampleCsvEquipment = (hospitalId: string, actorName: string): number => {
    const baseNum = equipment.value.length + 10;
    const samples: Omit<EquipmentItem, 'id' | 'addedOnSite'>[] = [
      {
        code: `INF-0${baseNum}`,
        assetNo: `6515-001-01${baseNum}`,
        name: 'Infusion Pump Terumo TE-LM800 (CSV)',
        category: 'เครื่องให้สารละลาย (Infusion Pump)',
        hospitalId,
        location: 'อาคารผู้ป่วยใน 9 ชั้น - หอผู้ป่วยอายุรกรรม',
        lastCalibrated: '01 พ.ย. 69',
        status: 'normal',
      },
      {
        code: `FIR-0${baseNum}`,
        assetNo: `6515-008-02${baseNum}`,
        name: 'ถังดับเพลิงเคมีแห้ง 15 ปอนด์ (CSV)',
        category: 'ถังดับเพลิง',
        hospitalId,
        location: 'อาคารผ่าตัด (OR) - โถงทางเดินชั้น 3',
        lastCalibrated: '10 พ.ย. 69',
        status: 'normal',
      },
    ];
    for (const s of samples) {
      equipment.value.push({ ...s, id: `eq-${Date.now()}-${s.code}`, addedOnSite: false });
    }
    const hosp = getHospitalById(hospitalId);
    pushAudit(
      actorName,
      'วิศวกรประจำโรงพยาบาล',
      hosp.name,
      'นำเข้าทะเบียนครุภัณฑ์ตั้งต้น (CSV)',
      `เพิ่ม 2 รายการ`,
      `${samples[0]!.code}, ${samples[1]!.code}`,
    );
    persist();
    return samples.length;
  };

  const syncDefectForChecklistItem = (item: ChecklistItem): void => {
    const existing = defects.value.find((d) => d.checklistItemId === item.id);
    const cat = INSPECTION_CATEGORIES.find((c) => c.id === item.categoryId);
    if (item.status === 'fail') {
      const measuredText = `${item.measuredValue} ${item.unit}`.trim();
      if (existing) {
        existing.measuredText = measuredText;
        existing.cause = item.investigating ? 'อยู่ระหว่างตรวจสอบสาเหตุ' : item.cause;
        existing.recommendation = item.recommendation;
      } else {
        defects.value.unshift({
          id: `def-${Date.now()}`,
          code: item.code,
          checklistItemId: item.id,
          sessionId: item.sessionId,
          hospitalId: item.hospitalId,
          categoryId: item.categoryId,
          categoryLabel: cat?.shortTh ?? item.categoryId,
          title: item.title,
          building: item.building,
          measuredText,
          criteriaText: item.criteriaText,
          lawRef: item.lawRef,
          cause: item.investigating ? 'อยู่ระหว่างตรวจสอบสาเหตุ' : item.cause,
          recommendation: item.recommendation,
          status: 'pending',
          assignee: 'วิศวกรประจำโรงพยาบาล',
          dueDate: '15 ธ.ค. 2569',
          fixDetail: '',
          beforePhoto: item.photoUrl ?? getCategoryEvidencePhotos(item.categoryId).before,
          afterPhoto: '',
        });
        pushNotification(
          'red-alert',
          `พบข้อบกพร่องใหม่: ${item.code}`,
          `${item.title} วัดได้ ${measuredText} (เกณฑ์ ${item.criteriaText})`,
          `/defects?focus=${item.code}`,
          ['inspector', 'hospital', 'executive'],
          `New Defect Recorded: ${item.code}`,
          `${item.title} measured ${measuredText} (criteria ${item.criteriaText})`,
        );
      }
    } else if (existing && item.status === 'pass') {
      existing.status = 'closed';
    }
  };

  const updateChecklistMeasurement = (
    itemId: string,
    rawValue: string,
    actorName: string,
  ): CheckStatus => {
    const item = checklist.value.find((c) => c.id === itemId);
    if (!item) return 'pending';
    const prev = `${item.measuredValue || 'ว่าง'} (${item.status})`;
    item.measuredValue = rawValue.trim();
    const nextStatus = evaluateChecklistMeasurement(item, rawValue);
    item.status = nextStatus;
    if (nextStatus === 'fail' && !item.photoUrl) {
      item.photoUrl = getCategoryEvidencePhotos(item.categoryId).before;
    }
    syncDefectForChecklistItem(item);
    const hosp = getHospitalById(item.hospitalId);
    if (nextStatus === 'fail') {
      pushAudit(
        actorName,
        'วิศวกรตรวจสอบความปลอดภัย',
        hosp.name,
        `บันทึกข้อบกพร่องไม่ผ่านเกณฑ์ (${item.code})`,
        prev,
        `${item.measuredValue} ${item.unit} (ไม่ผ่าน ${item.criteriaText})`,
        'alert',
      );
    }
    persist();
    return nextStatus;
  };

  const setChecklistStatusManual = (itemId: string, status: CheckStatus): void => {
    const item = checklist.value.find((c) => c.id === itemId);
    if (!item) return;
    item.status = status;
    if (status === 'na') {
      item.measuredValue = '';
    }
    syncDefectForChecklistItem(item);
    persist();
  };

  const updateChecklistDetails = (
    itemId: string,
    patch: Partial<
      Pick<
        ChecklistItem,
        'cause' | 'investigating' | 'recommendation' | 'naReason' | 'photoName' | 'photoUrl'
      >
    >,
  ): void => {
    const item = checklist.value.find((c) => c.id === itemId);
    if (!item) return;
    if (patch.cause !== undefined) item.cause = sanitizeText(patch.cause);
    if (patch.investigating !== undefined) item.investigating = patch.investigating;
    if (patch.recommendation !== undefined)
      item.recommendation = sanitizeText(patch.recommendation);
    if (patch.naReason !== undefined) item.naReason = sanitizeText(patch.naReason);
    if (patch.photoName !== undefined) item.photoName = sanitizeText(patch.photoName);
    if (patch.photoUrl !== undefined) item.photoUrl = patch.photoUrl;
    syncDefectForChecklistItem(item);
    persist();
  };

  const replaceSessionExpiredInstrument = (
    sessionId: string,
    newInstrumentId: string,
    actorName: string,
  ): void => {
    const session = sessions.value.find((s) => s.id === sessionId);
    if (!session) return;
    session.instrumentIds = session.instrumentIds.map((id) => {
      const inst = instruments.value.find((i) => i.id === id);
      return inst?.status === 'expired' ? newInstrumentId : id;
    });
    const hosp = getHospitalById(session.hospitalId);
    pushAudit(
      actorName,
      'วิศวกรตรวจสอบความปลอดภัย',
      hosp.name,
      `เปลี่ยนเครื่องมือวัดที่ผ่านสอบเทียบ (${session.id})`,
      'PG-04 (หมดอายุ)',
      newInstrumentId,
      'success',
    );
    persist();
  };

  const submitSessionForApproval = (sessionId: string, actorName: string): void => {
    const session = sessions.value.find((s) => s.id === sessionId);
    if (!session || session.locked) return;
    session.status = 'pending-approval';
    const hosp = getHospitalById(session.hospitalId);
    pushAudit(
      actorName,
      'วิศวกรตรวจสอบความปลอดภัย',
      hosp.name,
      `ส่งรายงานขออนุมัติ (${session.reportNo} Rev.${session.revision})`,
      'ร่าง',
      'รออนุมัติ',
    );
    pushNotification(
      'report',
      `รายงาน ${session.reportNo} รอตรวจทานอนุมัติ`,
      `${hosp.name} ส่งตรวจโดย ${actorName}`,
      '/approval',
      ['approver'],
      `Report ${session.reportNo} Pending Approval`,
      `${hosp.name} submitted by ${actorName}`,
    );
    persist();
  };

  const approveSessionReport = (sessionId: string, signerName: string): void => {
    const session = sessions.value.find((s) => s.id === sessionId);
    if (!session) return;
    session.status = 'approved';
    session.locked = true;
    session.approvedBy = sanitizeText(signerName);
    session.approvedAt = `${formatNowThai()} น.`;
    const hosp = getHospitalById(session.hospitalId);
    pushAudit(
      signerName,
      'ผู้ตรวจทานและอนุมัติรายงาน',
      hosp.name,
      `อนุมัติและลงลายมือชื่ออิเล็กทรอนิกส์ (${session.reportNo} Rev.${session.revision})`,
      'รออนุมัติ',
      'อนุมัติแล้ว · ล็อกห้ามแก้ทับ',
      'success',
    );
    pushNotification(
      'report',
      `รายงาน ${session.reportNo} อนุมัติแล้ว (Rev.${session.revision})`,
      `ลงนามโดย ${signerName} พร้อมส่งออก HS4/HA`,
      '/archive',
      ['inspector', 'hospital', 'executive'],
      `Report ${session.reportNo} Approved (Rev.${session.revision})`,
      `Signed by ${signerName} — ready for HS4/HA export`,
    );
    persist();
  };

  const returnSessionReport = (
    sessionId: string,
    reason: string,
    comment: string,
    actorName: string,
  ): void => {
    const session = sessions.value.find((s) => s.id === sessionId);
    if (!session || session.locked) return;
    session.status = 'returned';
    session.returnReason = sanitizeText(reason);
    session.returnComment = sanitizeText(comment);
    const hosp = getHospitalById(session.hospitalId);
    pushAudit(
      actorName,
      'ผู้ตรวจทานและอนุมัติรายงาน',
      hosp.name,
      `ส่งกลับรายงานแก้ไข (${session.reportNo})`,
      'รออนุมัติ',
      `ส่งกลับ: ${session.returnReason}`,
      'alert',
    );
    pushNotification(
      'report',
      `รายงาน ${session.reportNo} ถูกส่งกลับแก้ไข`,
      `${session.returnReason}: ${session.returnComment}`,
      '/report',
      ['inspector'],
      `Report ${session.reportNo} Returned for Revision`,
      `${session.returnReason}: ${session.returnComment}`,
    );
    persist();
  };

  const createNewRevision = (
    sessionId: string,
    reason: string,
    actorName: string,
  ): InspectionSession | null => {
    const prev = sessions.value.find((s) => s.id === sessionId);
    if (!prev) return null;
    const nextRev = prev.revision + 1;
    const created: InspectionSession = {
      ...deepClone(prev),
      id: `${prev.id}-R${nextRev}`,
      revision: nextRev,
      status: 'in-progress',
      locked: false,
      returnReason: `ฉบับปรับปรุงจาก Rev.${prev.revision}: ${sanitizeText(reason)}`,
    };
    delete created.approvedBy;
    delete created.approvedAt;
    sessions.value.unshift(created);
    activeSessionId.value = created.id;
    const hosp = getHospitalById(prev.hospitalId);
    pushAudit(
      actorName,
      'ผู้ตรวจทานและอนุมัติรายงาน',
      hosp.name,
      `เปิดรายงานฉบับปรับปรุงใหม่ (${prev.reportNo} Rev.${nextRev})`,
      `Rev.${prev.revision} (ล็อก)`,
      `Rev.${nextRev} (${sanitizeText(reason)})`,
    );
    persist();
    return created;
  };

  const updateDefectProgress = (
    defectId: string,
    patch: {
      status: DefectStatus;
      assignee: string;
      dueDate: string;
      fixDetail: string;
      hasAfterPhoto: boolean;
    },
    actorName: string,
  ): void => {
    const target = defects.value.find((d) => d.id === defectId);
    if (!target) return;
    const prevStatus = target.status;
    target.status = patch.status;
    target.assignee = sanitizeText(patch.assignee);
    target.dueDate = sanitizeText(patch.dueDate);
    target.fixDetail = sanitizeText(patch.fixDetail);
    if (patch.hasAfterPhoto) {
      target.afterPhoto = getCategoryEvidencePhotos(target.categoryId).after;
    }
    const hosp = getHospitalById(target.hospitalId);
    pushAudit(
      actorName,
      'วิศวกรประจำโรงพยาบาล / จป.',
      hosp.name,
      `อัปเดตผลการแก้ไข (${target.code})`,
      prevStatus,
      target.status,
      target.status === 'closed' ? 'success' : 'normal',
    );
    pushNotification(
      'report',
      `อัปเดตการแก้ไขข้อบกพร่อง ${target.code}`,
      `${hosp.name}: ${target.fixDetail || target.status}`,
      `/defects?focus=${target.id}`,
      ['inspector', 'executive'],
      `Defect ${target.code} Progress Updated`,
      `${hosp.name}: ${target.fixDetail || target.status}`,
    );
    persist();
  };

  const addLegalStandard = (
    payload: Omit<LegalStandardItem, 'id' | 'version'>,
    actorName: string,
  ): void => {
    standards.value.unshift({
      ...payload,
      id: `std-${Date.now()}`,
      code: payload.code.trim().toUpperCase(),
      topic: sanitizeText(payload.topic),
      threshold: sanitizeText(payload.threshold),
      unit: sanitizeText(payload.unit),
      lawRef: sanitizeText(payload.lawRef),
      version: 'v1.3',
    });
    pushAudit(
      actorName,
      'วิศวกรตรวจสอบความปลอดภัย',
      'ระบบกลาง',
      `ปรับปรุงเกณฑ์มาตรฐาน (${payload.code.toUpperCase()})`,
      'v1.2',
      'v1.3 (เก็บประวัติเวอร์ชันเดิม)',
    );
    persist();
  };

  const addHospital = (
    payload: { code: string; name: string; beds: number; buildingsText: string },
    actorName: string,
  ): void => {
    const buildingType: HospitalBuildingType = payload.beds >= 30 ? 'A' : 'B';
    const buildings = payload.buildingsText
      .split(',')
      .map((b) => sanitizeText(b))
      .filter((b) => b.length > 0);
    hospitals.value.push({
      id: `hosp-${Date.now()}`,
      code: payload.code.trim().toUpperCase(),
      name: sanitizeText(payload.name),
      buildingType,
      beds: payload.beds,
      buildings: buildings.length > 0 ? buildings : ['อาคารหลัก'],
      wastewaterNote:
        buildingType === 'A'
          ? 'เกณฑ์น้ำทิ้ง: อาคาร ก (BOD ≤ 20 mg/L, TSS ≤ 30 mg/L)'
          : 'เกณฑ์น้ำทิ้ง: อาคาร ข (BOD ≤ 30 mg/L, TSS ≤ 40 mg/L)',
    });
    pushAudit(
      actorName,
      'ผู้ดูแลระบบส่วนกลาง',
      sanitizeText(payload.name),
      `เพิ่มข้อมูลโรงพยาบาลรัฐ (${payload.code.toUpperCase()})`,
      '-',
      `อาคารประเภท ${buildingType} · ${payload.beds} เตียง`,
    );
    persist();
  };

  const toggleUserActive = (userId: string, actorName: string): void => {
    const user = users.value.find((u) => u.id === userId);
    if (!user) return;
    user.active = !user.active;
    pushAudit(
      actorName,
      'ผู้ดูแลระบบส่วนกลาง',
      'ระบบกลาง',
      `ปรับสถานะบัญชีผู้ใช้ (${user.username})`,
      user.active ? 'ระงับสิทธิ์' : 'ใช้งานปกติ',
      user.active ? 'ใช้งานปกติ' : 'ระงับสิทธิ์',
    );
    persist();
  };

  const addInstrument = (payload: Omit<InstrumentItem, 'id'>, actorName: string): void => {
    instruments.value.unshift({
      ...payload,
      id: `inst-${Date.now()}`,
      code: payload.code.trim().toUpperCase(),
      name: sanitizeText(payload.name),
      model: sanitizeText(payload.model),
      certificateNo: sanitizeText(payload.certificateNo),
    });
    pushAudit(
      actorName,
      'ผู้ดูแลระบบส่วนกลาง',
      'ระบบกลาง',
      `เพิ่มเครื่องมือตรวจวัด (${payload.code.toUpperCase()})`,
      '-',
      `${payload.name} (หมดอายุ ${payload.expiresAt})`,
    );
    persist();
  };

  const markAllNotificationsRead = (): void => {
    for (const n of notifications.value) {
      n.read = true;
    }
    persist();
  };

  const completePdpaRequest = (reqId: string, actorName: string): void => {
    const target = pdpaRequests.value.find((r) => r.id === reqId);
    if (!target) return;
    target.status = 'completed';
    pushAudit(
      actorName,
      'ผู้ดูแลระบบส่วนกลาง',
      'ระบบกลาง',
      `ดำเนินการตามคำขอสิทธิ PDPA (${target.id})`,
      'รอดำเนินการ',
      'เสร็จสิ้น',
      'success',
    );
    persist();
  };

  return {
    hospitals,
    instruments,
    equipment,
    sessions,
    checklist,
    defects,
    standards,
    users,
    auditLogs,
    pdpaRequests,
    notifications,
    activeSessionId,
    activeSession,
    getHospitalById,
    resetDemo,
    addSession,
    addEquipmentItem,
    removeEquipmentSoft,
    restoreEquipment,
    updateEquipmentStatus,
    importSampleCsvEquipment,
    updateChecklistMeasurement,
    setChecklistStatusManual,
    updateChecklistDetails,
    replaceSessionExpiredInstrument,
    submitSessionForApproval,
    approveSessionReport,
    returnSessionReport,
    createNewRevision,
    updateDefectProgress,
    addLegalStandard,
    addHospital,
    toggleUserActive,
    addInstrument,
    markAllNotificationsRead,
    completePdpaRequest,
  };
});
