import React, { useState, useEffect } from 'react';
import {
  Table, Button, Space, Typography, Card, Tag, Popconfirm,
  message, Input, Select, Row, Col
} from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, SearchOutlined, PrinterOutlined } from '@ant-design/icons';
import { Link, useNavigate } from 'react-router-dom';
import { db } from '../../db/database';
import dayjs from 'dayjs';

const { Title } = Typography;
const { Option } = Select;

export default function ReportList({ reportType, title }) {
  const [data, setData] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState(null);
  const [offenseMap, setOffenseMap] = useState({});
  const navigate = useNavigate();

  const load = async () => {
    setLoading(true);
    try {
      const [rows, allOffenses, junctions] = await Promise.all([
        db.mps_reports.filter(r => !r.deleted_at && r.report_type === reportType).toArray(),
        db.offenses.toArray(),
        db.mp_report_offenses.toArray(),
      ]);
      const offMap = Object.fromEntries(allOffenses.map(o => [o.id, o.offense_name]));
      const reportOffMap = {};
      junctions.forEach(j => {
        if (!reportOffMap[j.mp_report_id]) reportOffMap[j.mp_report_id] = [];
        reportOffMap[j.mp_report_id].push(offMap[j.offense_id] || '');
      });
      setOffenseMap(reportOffMap);
      setData(rows);
      setFiltered(rows);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [reportType]);

  useEffect(() => {
    let rows = data;
    const q = search.toLowerCase();
    if (q) rows = rows.filter(r =>
      r.report_no?.toLowerCase().includes(q) ||
      r.army_no?.toLowerCase().includes(q) ||
      r.name?.toLowerCase().includes(q) ||
      r.unit?.toLowerCase().includes(q)
    );
    if (statusFilter !== null) rows = rows.filter(r => r.status === statusFilter);
    setFiltered(rows);
  }, [search, statusFilter, data]);

  const handleDelete = async (id) => {
    await db.mps_reports.update(id, { deleted_at: new Date().toISOString() });
    message.success('Report deleted');
    load();
  };

  const columns = [
    { title: 'Report No', dataIndex: 'report_no', key: 'report_no', width: 130 },
    { title: 'Army No',   dataIndex: 'army_no',   key: 'army_no',   width: 120 },
    { title: 'Name',      dataIndex: 'name',       key: 'name' },
    { title: 'Unit',      dataIndex: 'unit',       key: 'unit' },
    {
      title: 'Offence(s)', key: 'offenses',
      render: (_, r) => (offenseMap[r.id] || []).map((o, i) => <Tag key={i} color="volcano" style={{ marginBottom: 2 }}>{o}</Tag>),
    },
    {
      title: 'Date', dataIndex: 'e_date', key: 'e_date', width: 110,
      render: d => d ? dayjs(d).format('DD-MM-YYYY') : '—',
    },
    {
      title: 'Status', dataIndex: 'status', key: 'status', width: 90,
      render: s => <Tag color={s ? 'green' : 'default'}>{s ? 'Active' : 'Draft'}</Tag>,
    },
    {
      title: 'Actions', key: 'actions', width: 120,
      render: (_, r) => (
        <Space>
          <Button size="small" icon={<EditOutlined />} onClick={() => navigate(`/reports/report${reportType}/edit/${r.id}`)} />
          <Button size="small" icon={<PrinterOutlined />} onClick={() => { navigate(`/reports/report${reportType}/edit/${r.id}`); setTimeout(() => window.print(), 800); }} />
          <Popconfirm title="Delete this report?" onConfirm={() => handleDelete(r.id)}>
            <Button size="small" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <Card>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <Title level={4} style={{ margin: 0 }}>{title}</Title>
        <Button type="primary" icon={<PlusOutlined />}>
          <Link to={`/reports/report${reportType}/new`} style={{ color: '#fff' }}>New Report</Link>
        </Button>
      </div>

      <Row gutter={12} style={{ marginBottom: 16 }}>
        <Col xs={24} md={12}>
          <Input
            placeholder="Search report no / army no / name / unit…"
            prefix={<SearchOutlined />}
            value={search}
            onChange={e => setSearch(e.target.value)}
            allowClear
          />
        </Col>
        <Col xs={24} md={6}>
          <Select
            placeholder="Filter by status"
            allowClear
            style={{ width: '100%' }}
            onChange={v => setStatusFilter(v === undefined ? null : v)}
          >
            <Option value={1}>Active</Option>
            <Option value={0}>Draft</Option>
          </Select>
        </Col>
      </Row>

      <Table
        rowKey="id"
        dataSource={filtered}
        columns={columns}
        loading={loading}
        size="small"
        scroll={{ x: 800 }}
        pagination={{ pageSize: 20, showTotal: (t) => `Total: ${t} records` }}
      />
    </Card>
  );
}
