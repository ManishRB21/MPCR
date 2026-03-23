import React, { useEffect, useState } from 'react';
import { Row, Col, Card, Statistic, Typography, Table, Tag, Space } from 'antd';
import {
  FileTextOutlined,
  CarOutlined,
  TeamOutlined,
  BarChartOutlined,
} from '@ant-design/icons';
import { Link } from 'react-router-dom';
import { db } from '../db/database';
import dayjs from 'dayjs';

const { Title, Text } = Typography;

export default function Dashboard() {
  const [stats, setStats] = useState({
    totalReports: 0,
    report1: 0,
    report2: 0,
    report3: 0,
    vehicles: 0,
    civilEmployees: 0,
  });
  const [recentReports, setRecentReports] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [all, r1, r2, r3, vehs, civils] = await Promise.all([
          db.mps_reports.filter(r => !r.deleted_at).count(),
          db.mps_reports.filter(r => !r.deleted_at && r.report_type === '1').count(),
          db.mps_reports.filter(r => !r.deleted_at && r.report_type === '2').count(),
          db.mps_reports.filter(r => !r.deleted_at && r.report_type === '3').count(),
          db.vehicles.filter(v => !v.deleted_at).count(),
          db.civil_employees.filter(c => !c.deleted_at).count(),
        ]);

        const recent = await db.mps_reports
          .filter(r => !r.deleted_at)
          .reverse()
          .limit(10)
          .toArray();

        setStats({ totalReports: all, report1: r1, report2: r2, report3: r3, vehicles: vehs, civilEmployees: civils });
        setRecentReports(recent);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const reportTypeLabel = { '1': 'Traffic/Gen', '2': 'Accident', '3': 'Drug/Special' };
  const reportTypeColor = { '1': 'blue', '2': 'orange', '3': 'red' };

  const columns = [
    { title: 'Report No', dataIndex: 'report_no', key: 'report_no' },
    { title: 'Type', dataIndex: 'report_type', key: 'report_type',
      render: t => <Tag color={reportTypeColor[t]}>{reportTypeLabel[t]}</Tag> },
    { title: 'Army No', dataIndex: 'army_no', key: 'army_no' },
    { title: 'Name', dataIndex: 'name', key: 'name' },
    { title: 'Date', dataIndex: 'e_date', key: 'e_date',
      render: d => d ? dayjs(d).format('DD-MM-YYYY') : '—' },
    { title: 'Status', dataIndex: 'status', key: 'status',
      render: s => <Tag color={s ? 'green' : 'default'}>{s ? 'Active' : 'Draft'}</Tag> },
    { title: 'Action', key: 'action',
      render: (_, r) => (
        <Link to={`/reports/report${r.report_type}/edit/${r.id}`}>View</Link>
      )
    },
  ];

  return (
    <div>
      <Title level={3} style={{ marginBottom: 24 }}>
        Dashboard — Military Police Management System
      </Title>

      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} md={6}>
          <Card bordered={false} style={{ background: '#1677ff', color: '#fff' }}>
            <Statistic
              title={<Text style={{ color: '#e8f4ff' }}>Total MP Reports</Text>}
              value={stats.totalReports}
              prefix={<FileTextOutlined />}
              valueStyle={{ color: '#fff' }}
            />
            <Space style={{ marginTop: 8 }}>
              <Link to="/reports/report1/list" style={{ color: '#e8f4ff' }}>View All</Link>
            </Space>
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card bordered={false} style={{ background: '#52c41a', color: '#fff' }}>
            <Statistic
              title={<Text style={{ color: '#f0fff0' }}>Report 1 (Traffic/Gen)</Text>}
              value={stats.report1}
              prefix={<FileTextOutlined />}
              valueStyle={{ color: '#fff' }}
            />
            <Link to="/reports/report1/new" style={{ color: '#f0fff0' }}>+ New Report 1</Link>
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card bordered={false} style={{ background: '#fa8c16' }}>
            <Statistic
              title={<Text style={{ color: '#fff7e6' }}>Report 2 (Accident)</Text>}
              value={stats.report2}
              prefix={<FileTextOutlined />}
              valueStyle={{ color: '#fff' }}
            />
            <Link to="/reports/report2/new" style={{ color: '#fff7e6' }}>+ New Report 2</Link>
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card bordered={false} style={{ background: '#f5222d' }}>
            <Statistic
              title={<Text style={{ color: '#fff1f0' }}>Report 3 (Drug/Special)</Text>}
              value={stats.report3}
              prefix={<FileTextOutlined />}
              valueStyle={{ color: '#fff' }}
            />
            <Link to="/reports/report3/new" style={{ color: '#fff1f0' }}>+ New Report 3</Link>
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24} sm={12}>
          <Card bordered={false} style={{ background: '#722ed1' }}>
            <Statistic
              title={<Text style={{ color: '#f9f0ff' }}>Registered Vehicles</Text>}
              value={stats.vehicles}
              prefix={<CarOutlined />}
              valueStyle={{ color: '#fff' }}
            />
            <Link to="/vehicles" style={{ color: '#f9f0ff' }}>Manage Vehicles</Link>
          </Card>
        </Col>
        <Col xs={24} sm={12}>
          <Card bordered={false} style={{ background: '#13c2c2' }}>
            <Statistic
              title={<Text style={{ color: '#e6fffb' }}>Civil Employees</Text>}
              value={stats.civilEmployees}
              prefix={<TeamOutlined />}
              valueStyle={{ color: '#fff' }}
            />
            <Link to="/civil-employees" style={{ color: '#e6fffb' }}>Manage Civil Employees</Link>
          </Card>
        </Col>
      </Row>

      <Card
        title={<><BarChartOutlined /> Recent MP Reports</>}
        style={{ marginTop: 24 }}
        extra={<Link to="/reports/report1/list">View All</Link>}
      >
        <Table
          rowKey="id"
          dataSource={recentReports}
          columns={columns}
          loading={loading}
          pagination={false}
          size="small"
          scroll={{ x: 700 }}
        />
      </Card>
    </div>
  );
}
