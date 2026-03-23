import React from 'react';
import { Routes, Route } from 'react-router-dom';
import AppLayout from './components/AppLayout';
import Dashboard from './pages/Dashboard';
import GenericMaster from './pages/masters/GenericMaster';
import Installations from './pages/masters/Installations';
import VehicleList from './pages/vehicles/VehicleList';
import VehicleForm from './pages/vehicles/VehicleForm';
import VehicleSearch from './pages/vehicles/VehicleSearch';
import CivilEmployeeList from './pages/civil-employees/CivilEmployeeList';
import CivilEmployeeForm from './pages/civil-employees/CivilEmployeeForm';
import CivilEmployeeSearch from './pages/civil-employees/CivilEmployeeSearch';
import Report1Form from './pages/reports/Report1Form';
import Report2Form from './pages/reports/Report2Form';
import Report3Form from './pages/reports/Report3Form';
import ReportList from './pages/reports/ReportList';
import Analysis from './pages/analysis/Analysis';
import CoveringLetters from './pages/covering-letters/CoveringLetters';
import BackupRestore from './pages/backup/BackupRestore';

const masterConfigs = {
  ranks:              { table: 'ranks',             nameField: 'rank_name',              label: 'Ranks',              title: 'Rank Management' },
  units:              { table: 'units',             nameField: 'unit_name',              label: 'Units',              title: 'Unit Management' },
  fmns:               { table: 'fmns',              nameField: 'fmn_name',               label: 'Formations (FMN)',   title: 'Formation Management' },
  offenses:           { table: 'offenses',          nameField: 'offense_name',           label: 'Offenses',           title: 'Offense Management' },
  commands:           { table: 'commands',          nameField: 'command_name',           label: 'Commands',           title: 'Command Management' },
  'command-areas':    { table: 'command_areas',     nameField: 'command_area_name',      label: 'Command Areas',      title: 'Command Area Management' },
  corps:              { table: 'corps_sub_areas',   nameField: 'corps_sub_area_name',    label: 'Corps / Sub Areas',  title: 'Corps / Sub Area Management' },
  divisions:          { table: 'divisions',         nameField: 'division_name',          label: 'Divisions',          title: 'Division Management' },
  brigades:           { table: 'brigades',          nameField: 'brigade_name',           label: 'Brigades',           title: 'Brigade Management' },
  'make-types':       { table: 'make_types',        nameField: 'make_type',              label: 'Make Types',         title: 'Make & Type Management' },
  'vehicle-categories':{ table: 'vehicle_categories', nameField: 'vehicle_category_name', label: 'Vehicle Categories', title: 'Vehicle Category Management' },
};

export default function App() {
  return (
    <AppLayout>
      <Routes>
        <Route path="/" element={<Dashboard />} />

        {/* Master Data */}
        {Object.entries(masterConfigs).map(([path, cfg]) => (
          <Route key={path} path={`/masters/${path}`} element={<GenericMaster {...cfg} />} />
        ))}
        <Route path="/masters/installations" element={<Installations />} />

        {/* Vehicles */}
        <Route path="/vehicles"          element={<VehicleList />} />
        <Route path="/vehicles/new"      element={<VehicleForm />} />
        <Route path="/vehicles/edit/:id" element={<VehicleForm />} />
        <Route path="/vehicles/search"   element={<VehicleSearch />} />

        {/* Civil Employees */}
        <Route path="/civil-employees"          element={<CivilEmployeeList />} />
        <Route path="/civil-employees/new"      element={<CivilEmployeeForm />} />
        <Route path="/civil-employees/edit/:id" element={<CivilEmployeeForm />} />
        <Route path="/civil-employees/search"   element={<CivilEmployeeSearch />} />

        {/* MP Reports */}
        <Route path="/reports/report1/new"      element={<Report1Form />} />
        <Route path="/reports/report1/edit/:id" element={<Report1Form />} />
        <Route path="/reports/report1/list"     element={<ReportList reportType="1" title="Report 1 — Traffic / General Offence" />} />
        <Route path="/reports/report2/new"      element={<Report2Form />} />
        <Route path="/reports/report2/edit/:id" element={<Report2Form />} />
        <Route path="/reports/report2/list"     element={<ReportList reportType="2" title="Report 2 — Occurrence & Investigation" />} />
        <Route path="/reports/report3/new"      element={<Report3Form />} />
        <Route path="/reports/report3/edit/:id" element={<Report3Form />} />
        <Route path="/reports/report3/list"     element={<ReportList reportType="3" title="Report 3 — Drug / Special Case" />} />

        {/* Other */}
        <Route path="/analysis"        element={<Analysis />} />
        <Route path="/covering-letters" element={<CoveringLetters />} />
        <Route path="/backup"           element={<BackupRestore />} />
      </Routes>
    </AppLayout>
  );
}
