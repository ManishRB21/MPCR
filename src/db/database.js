import Dexie from 'dexie';

export const db = new Dexie('MilitaryPoliceDB');

db.version(1).stores({
  // Master Tables
  ranks:          '++id, rank_name, status',
  units:          '++id, unit_name, status',
  fmns:           '++id, fmn_name, status',
  commands:       '++id, command_name, status',
  command_areas:  '++id, command_area_name, status',
  corps_sub_areas:'++id, corps_sub_area_name, command_area_id, status',
  divisions:      '++id, division_name, command_area_id, corps_sub_area_id, status',
  brigades:       '++id, brigade_name, command_area_id, corps_sub_area_id, division_id, status',
  offenses:       '++id, offense_name, status',
  make_types:     '++id, make_type, status',
  vehicle_categories: '++id, vehicle_category_name, status',
  installations:  '++id, unit_name, formation_name, station_name, command_name, co_name',

  // Vehicles
  vehicles: '++id, vehicle_category_id, army_number, rank_id, vehicle_name, vehicle_phone, unit_id, registered_number, make_type_id, color, status, deleted_at',

  // Civil Employees
  civil_employees: '++id, employee_category, name, phone, age, gender, pass_number, status, deleted_at',

  // MP Reports
  mps_reports: '++id, report_no, report_type, army_no, rank, name, unit, fmn, e_date, status, deleted_at',

  // MP Report Offenses (junction)
  mp_report_offenses: '++id, mp_report_id, offense_id, deleted_at',

  // Actions / Covering Letters
  actions: '++id, mp_report_id, action_type, action_date, action_desc',
  covering_letters: '++id, mp_report_id, letter_date, letter_content',
});

// ── Seed helpers ──────────────────────────────────────────────────────────────
export async function seedDefaultData() {
  const rankCount = await db.ranks.count();
  if (rankCount === 0) {
    await db.ranks.bulkAdd([
      { rank_name: 'General', status: 1 },
      { rank_name: 'Lt General', status: 1 },
      { rank_name: 'Major General', status: 1 },
      { rank_name: 'Brigadier', status: 1 },
      { rank_name: 'Colonel', status: 1 },
      { rank_name: 'Lt Colonel', status: 1 },
      { rank_name: 'Major', status: 1 },
      { rank_name: 'Captain', status: 1 },
      { rank_name: 'Lieutenant', status: 1 },
      { rank_name: 'Subedar Major', status: 1 },
      { rank_name: 'Subedar', status: 1 },
      { rank_name: 'Naib Subedar', status: 1 },
      { rank_name: 'Havildar', status: 1 },
      { rank_name: 'Naik', status: 1 },
      { rank_name: 'Lance Naik', status: 1 },
      { rank_name: 'Sepoy', status: 1 },
    ]);
  }

  const offenseCount = await db.offenses.count();
  if (offenseCount === 0) {
    await db.offenses.bulkAdd([
      { offense_name: 'Over Speeding', status: 1 },
      { offense_name: 'Dangerous Driving', status: 1 },
      { offense_name: 'Driving Without Licence', status: 1 },
      { offense_name: 'Driving Under Influence', status: 1 },
      { offense_name: 'Rash Driving', status: 1 },
      { offense_name: 'Traffic Signal Violation', status: 1 },
      { offense_name: 'Wrong Parking', status: 1 },
      { offense_name: 'Vehicle Without Insurance', status: 1 },
      { offense_name: 'Absence Without Leave', status: 1 },
      { offense_name: 'Misconduct', status: 1 },
      { offense_name: 'Drug Related Offense', status: 1 },
      { offense_name: 'Weapon Misuse', status: 1 },
    ]);
  }

  const makeTypeCount = await db.make_types.count();
  if (makeTypeCount === 0) {
    await db.make_types.bulkAdd([
      { make_type: 'Jeep', status: 1 },
      { make_type: 'Truck', status: 1 },
      { make_type: 'Motorcycle', status: 1 },
      { make_type: 'Bus', status: 1 },
      { make_type: 'Ambulance', status: 1 },
      { make_type: 'APC', status: 1 },
      { make_type: 'Car', status: 1 },
    ]);
  }

  const vehicleCatCount = await db.vehicle_categories.count();
  if (vehicleCatCount === 0) {
    await db.vehicle_categories.bulkAdd([
      { vehicle_category_name: 'Army Vehicle', status: 1 },
      { vehicle_category_name: 'Civil Vehicle', status: 1 },
      { vehicle_category_name: 'Government Vehicle', status: 1 },
    ]);
  }
}

// ── Generic CRUD helpers ──────────────────────────────────────────────────────
export const dbHelpers = {
  getAll: (table) => db[table].filter(r => !r.deleted_at).toArray().catch(() => db[table].toArray()),
  getById: (table, id) => db[table].get(id),
  add: (table, data) => db[table].add({ ...data, created_at: new Date().toISOString() }),
  update: (table, id, data) => db[table].update(id, { ...data, updated_at: new Date().toISOString() }),
  softDelete: (table, id) => db[table].update(id, { deleted_at: new Date().toISOString() }),
  hardDelete: (table, id) => db[table].delete(id),
};
