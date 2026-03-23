import React, { useState, useEffect } from 'react';
import { Table, Button, Space, Typography, Card, Tag, Popconfirm, message, Input } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, SearchOutlined } from '@ant-design/icons';
import { Link, useNavigate } from 'react-router-dom';
import { db } from '../../db/database';

const { Title } = Typography;

export default function CivilEmployeeList() {
  const [data, setData] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [makeMap, setMakeMap] = useState({});
  const navigate = useNavigate();

  const load = async () => {
    setLoading(true);
    try {
      const [rows, mts] = await Promise.all([
        db.civil_employees.filter(c => !c.deleted_at).toArray(),
        db.make_types.toArray(),
      ]);
      setMakeMap(Object.fromEntries(mts.map(m => [m.id, m.make_type])));
      setData(rows);
      setFiltered(rows);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  useEffect(() => {
    const q = search.toLowerCase();
    setFiltered(data.filter(c =>
      c.name?.toLowerCase().includes(q) ||
      c.phone?.toLowerCase().includes(q) ||
      c.pass_number?.toLowerCase().includes(q) ||
      c.employer?.toLowerCase().includes(q)
    ));
  }, [search, data]);

  const handleDelete = async (id) => {
    await db.civil_employees.update(id, { deleted_at: new Date().toISOString() });
    message.success('Deleted');
    load();
  };

  const columns = [
    { title: 'Name',           dataIndex: 'name',                   key: 'name' },
    { title: 'Phone',          dataIndex: 'phone',                  key: 'phone' },
    { title: 'Category',       dataIndex: 'employee_category',      key: 'employee_category' },
    { title: 'Gender',         dataIndex: 'gender',                 key: 'gender' },
    { title: 'Pass No',        dataIndex: 'pass_number',            key: 'pass_number' },
    { title: 'Pass Validity',  dataIndex: 'pass_validity',          key: 'pass_validity' },
    { title: 'Employer',       dataIndex: 'employer',               key: 'employer' },
    { title: 'Veh Reg No',     dataIndex: 'vehicle_registered_number', key: 'vehicle_registered_number' },
    { title: 'Make/Type',      dataIndex: 'make_type_id',           key: 'make_type_id', render: id => makeMap[id] || '—' },
    {
      title: 'Status', dataIndex: 'status', key: 'status', width: 90,
      render: s => <Tag color={s ? 'green' : 'default'}>{s ? 'Active' : 'Inactive'}</Tag>,
    },
    {
      title: 'Actions', key: 'actions', width: 110,
      render: (_, r) => (
        <Space>
          <Button size="small" icon={<EditOutlined />} onClick={() => navigate(`/civil-employees/edit/${r.id}`)} />
          <Popconfirm title="Delete this employee?" onConfirm={() => handleDelete(r.id)}>
            <Button size="small" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <Card>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <Title level={4} style={{ margin: 0 }}>Civil Employee Register</Title>
        <Space>
          <Input
            placeholder="Search name / phone / pass no…"
            prefix={<SearchOutlined />}
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ width: 260 }}
            allowClear
          />
          <Button type="primary" icon={<PlusOutlined />}>
            <Link to="/civil-employees/new" style={{ color: '#fff' }}>Add Employee</Link>
          </Button>
        </Space>
      </div>
      <Table rowKey="id" dataSource={filtered} columns={columns} loading={loading}
        size="small" scroll={{ x: 1000 }} pagination={{ pageSize: 20 }} />
    </Card>
  );
}
