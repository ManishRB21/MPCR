import React, { useState } from 'react';
import { Layout, Menu, theme, Typography, Badge, Avatar, Dropdown } from 'antd';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  DashboardOutlined,
  FileTextOutlined,
  CarOutlined,
  TeamOutlined,
  SettingOutlined,
  BarChartOutlined,
  MailOutlined,
  CloudDownloadOutlined,
  UnorderedListOutlined,
  PlusCircleOutlined,
  UserOutlined,
  ApartmentOutlined,
  SafetyOutlined,
  HomeOutlined,
  StarOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
} from '@ant-design/icons';

const { Sider, Content, Header } = Layout;
const { Title } = Typography;

const menuItems = [
  {
    key: 'dashboard',
    icon: <DashboardOutlined />,
    label: <Link to="/">Dashboard</Link>,
  },
  {
    key: 'reports',
    icon: <FileTextOutlined />,
    label: 'MP Reports',
    children: [
      { key: 'report1-new',  icon: <PlusCircleOutlined />, label: <Link to="/reports/report1/new">New Report 1 (Traffic/Gen)</Link> },
      { key: 'report1-list', icon: <UnorderedListOutlined />, label: <Link to="/reports/report1/list">Report 1 List</Link> },
      { key: 'report2-new',  icon: <PlusCircleOutlined />, label: <Link to="/reports/report2/new">New Report 2 (Accident)</Link> },
      { key: 'report2-list', icon: <UnorderedListOutlined />, label: <Link to="/reports/report2/list">Report 2 List</Link> },
      { key: 'report3-new',  icon: <PlusCircleOutlined />, label: <Link to="/reports/report3/new">New Report 3 (Drug/Special)</Link> },
      { key: 'report3-list', icon: <UnorderedListOutlined />, label: <Link to="/reports/report3/list">Report 3 List</Link> },
    ],
  },
  {
    key: 'vehicles',
    icon: <CarOutlined />,
    label: 'Vehicles',
    children: [
      { key: 'vehicle-list',   icon: <UnorderedListOutlined />, label: <Link to="/vehicles">Vehicle List</Link> },
      { key: 'vehicle-search', icon: <BarChartOutlined />, label: <Link to="/vehicles/search">Vehicle Search</Link> },
    ],
  },
  {
    key: 'civil-employees',
    icon: <TeamOutlined />,
    label: 'Civil Employees',
    children: [
      { key: 'civil-list',   icon: <UnorderedListOutlined />, label: <Link to="/civil-employees">Employee List</Link> },
      { key: 'civil-search', icon: <BarChartOutlined />, label: <Link to="/civil-employees/search">Employee Search</Link> },
    ],
  },
  {
    key: 'analysis',
    icon: <BarChartOutlined />,
    label: <Link to="/analysis">Analysis & Reports</Link>,
  },
  {
    key: 'covering-letters',
    icon: <MailOutlined />,
    label: <Link to="/covering-letters">Covering Letters</Link>,
  },
  {
    key: 'masters',
    icon: <SettingOutlined />,
    label: 'Master Data',
    children: [
      { key: 'ranks',      icon: <StarOutlined />,     label: <Link to="/masters/ranks">Ranks</Link> },
      { key: 'units',      icon: <HomeOutlined />,     label: <Link to="/masters/units">Units</Link> },
      { key: 'fmns',       icon: <ApartmentOutlined />, label: <Link to="/masters/fmns">Formations (FMN)</Link> },
      { key: 'offenses',   icon: <SafetyOutlined />,   label: <Link to="/masters/offenses">Offenses</Link> },
      { key: 'commands',   icon: <ApartmentOutlined />, label: <Link to="/masters/commands">Commands</Link> },
      { key: 'command-areas', icon: <ApartmentOutlined />, label: <Link to="/masters/command-areas">Command Areas</Link> },
      { key: 'corps',      icon: <ApartmentOutlined />, label: <Link to="/masters/corps">Corps / Sub Areas</Link> },
      { key: 'divisions',  icon: <ApartmentOutlined />, label: <Link to="/masters/divisions">Divisions</Link> },
      { key: 'brigades',   icon: <ApartmentOutlined />, label: <Link to="/masters/brigades">Brigades</Link> },
      { key: 'make-types', icon: <CarOutlined />,       label: <Link to="/masters/make-types">Make Types</Link> },
      { key: 'vehicle-categories', icon: <CarOutlined />, label: <Link to="/masters/vehicle-categories">Vehicle Categories</Link> },
      { key: 'installations', icon: <HomeOutlined />,  label: <Link to="/masters/installations">Installations</Link> },
    ],
  },
  {
    key: 'backup',
    icon: <CloudDownloadOutlined />,
    label: <Link to="/backup">Backup & Restore</Link>,
  },
];

export default function AppLayout({ children }) {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();

  const selectedKey = (() => {
    const path = location.pathname;
    if (path === '/') return 'dashboard';
    if (path.includes('/reports/report1/new')) return 'report1-new';
    if (path.includes('/reports/report1')) return 'report1-list';
    if (path.includes('/reports/report2/new')) return 'report2-new';
    if (path.includes('/reports/report2')) return 'report2-list';
    if (path.includes('/reports/report3/new')) return 'report3-new';
    if (path.includes('/reports/report3')) return 'report3-list';
    if (path.includes('/vehicles/search')) return 'vehicle-search';
    if (path.includes('/vehicles')) return 'vehicle-list';
    if (path.includes('/civil-employees/search')) return 'civil-search';
    if (path.includes('/civil-employees')) return 'civil-list';
    if (path.includes('/analysis')) return 'analysis';
    if (path.includes('/covering-letters')) return 'covering-letters';
    if (path.includes('/masters/ranks')) return 'ranks';
    if (path.includes('/masters/units')) return 'units';
    if (path.includes('/masters/fmns')) return 'fmns';
    if (path.includes('/masters/offenses')) return 'offenses';
    if (path.includes('/masters/commands')) return 'commands';
    if (path.includes('/masters/command-areas')) return 'command-areas';
    if (path.includes('/masters/corps')) return 'corps';
    if (path.includes('/masters/divisions')) return 'divisions';
    if (path.includes('/masters/brigades')) return 'brigades';
    if (path.includes('/masters/make-types')) return 'make-types';
    if (path.includes('/masters/vehicle-categories')) return 'vehicle-categories';
    if (path.includes('/masters/installations')) return 'installations';
    if (path.includes('/backup')) return 'backup';
    return 'dashboard';
  })();

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider
        collapsible
        collapsed={collapsed}
        onCollapse={setCollapsed}
        width={260}
        style={{
          background: '#1a2a1a',
          overflow: 'auto',
          height: '100vh',
          position: 'fixed',
          left: 0,
          top: 0,
          bottom: 0,
          zIndex: 100,
        }}
        trigger={null}
      >
        <div style={{
          padding: collapsed ? '16px 8px' : '16px',
          borderBottom: '1px solid #2d4a2d',
          textAlign: 'center',
          background: '#0f1f0f',
        }}>
          <div style={{ fontSize: collapsed ? 20 : 28, marginBottom: 4 }}>⭐</div>
          {!collapsed && (
            <>
              <div style={{ color: '#ffd700', fontWeight: 'bold', fontSize: 13, letterSpacing: 1 }}>
                MILITARY POLICE
              </div>
              <div style={{ color: '#90b890', fontSize: 10, letterSpacing: 2 }}>
                MANAGEMENT SYSTEM
              </div>
            </>
          )}
        </div>
        <Menu
          theme="dark"
          selectedKeys={[selectedKey]}
          mode="inline"
          items={menuItems}
          style={{
            background: '#1a2a1a',
            borderRight: 0,
            fontSize: 13,
          }}
        />
      </Sider>

      <Layout style={{ marginLeft: collapsed ? 80 : 260, transition: 'margin-left 0.2s' }}>
        <Header style={{
          padding: '0 24px',
          background: '#0f1f0f',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          position: 'sticky',
          top: 0,
          zIndex: 99,
          boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <span
              onClick={() => setCollapsed(!collapsed)}
              style={{ fontSize: 18, cursor: 'pointer', color: '#ffd700' }}
            >
              {collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
            </span>
            <span style={{ color: '#ffd700', fontWeight: 'bold', fontSize: 15, letterSpacing: 1 }}>
              RESTRICTED — MILITARY POLICE MANAGEMENT SYSTEM
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <Avatar icon={<UserOutlined />} style={{ background: '#2d6a2d' }} />
            <span style={{ color: '#ccc', fontSize: 13 }}>Admin</span>
          </div>
        </Header>

        <Content style={{
          margin: '16px',
          minHeight: 'calc(100vh - 64px - 32px)',
        }}>
          {children}
        </Content>
      </Layout>
    </Layout>
  );
}
