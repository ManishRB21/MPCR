import React, { useState, useEffect } from 'react';
import {
  Table, Button, Space, Typography, Card, Tag, Popconfirm, message, Input
} from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, SearchOutlined } from '@ant-design/icons';
import { Link, useNavigate } from 'react-router-dom';
import { db } from '../../db/database';

const { Title } = Typography;

export default function VehicleList() {
  const [data, setData] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [categories, setCategories] = useState({});
  const [ranks, setRanks] = useState({});
  const [makeTypes, setMakeTypes] = useState({});
  const navigate = useNavigate();

  const load = async () => {
    setLoading(true);
    try {
      const [rows, cats, rks, mts] = await Promise.all([
        db.vehicles.filter(v => !v.deleted_at).toArray(),
        db.vehicle_categories.toArray(),
        db.ranks.toArray(),
        db.make_types.toArray(),
      ]);
      const catMap = Object.fromEntries(cats.map(c => [c.id, c.vehicle_category_name]));
      const rkMap  = Object.fromEntries(rks.map(r => [r.id, r.rank_name]));
      const mtMap  = Object.fromEntries(mts.map(m => [m.id, m.make_type]));
      setCategories(catMap);
      setRanks(rkMap);
      setMakeTypes(mtMap);
      setData(rows);
      setFiltered(rows);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  useEffect(() => {
    const q = search.toLowerCase();
    setFiltered(data.filter(v =>
      v.army_number?.toLowerCase().includes(q) ||
      v.registered_number?.toLowerCase().includes(q) ||
      v.vehicle_name?.toLowerCase().includes(q) ||
      v.unit?.toLowerCase().includes(q)
    ));
  }, [search, data]);

  const handleDelete = async (id) => {
    await db.vehicles.update(id, { deleted_at: new Date().toISOString() });
    message.success('Vehicle deleted');
    load();
  };

  const columns = [
    { title: 'Army No', dataIndex: 'army_number', key: 'army_number' },
    { title: 'Reg No', dataIndex: 'registered_number', key: 'registered_number' },
    { title: 'Vehicle Name', dataIndex: 'vehicle_name', key: 'vehicle_name' },
    { title: 'Rank', dataIndex: 'rank_id', key: 'rank_id', render: id => ranks[id] || '—' },
    { title: 'Unit', dataIndex: 'unit', key: 'unit' },
    { title: 'Make & Type', dataIndex: 'make_type_id', key: 'make_type_id', render: id => makeTypes[id] || '—' },
    { title: 'Color', dataIndex: 'color', key: 'color' },
    { title: 'Category', dataIndex: 'vehicle_category_id', key: 'vehicle_category_id', render: id => categories[id] || '—' },
    {
      title: 'Status', dataIndex: 'status', key: 'status', width: 90,
      render: s => <Tag color={s ? 'green' : 'default'}>{s ? 'Active' : 'Inactive'}</Tag>,
    },
    {
      title: 'Actions', key: 'actions', width: 110,
      render: (_, r) => (
        <Space>
          <Button size="small" icon={<EditOutlined />} onClick={() => navigate(`/vehicles/edit/${r.id}`)} />
          <Popconfirm title="Delete this vehicle?" onConfirm={() => handleDelete(r.id)}>
            <Button size="small" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <Card>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <Title level={4} style={{ margin: 0 }}>Vehicle Register</Title>
        <Space>
          <Input
            placeholder="Search army no / reg no / unit…"
            prefix={<SearchOutlined />}
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ width: 260 }}
            allowClear
          />
          <Button type="primary" icon={<PlusOutlined />}>
            <Link to="/vehicles/new" style={{ color: '#fff' }}>Add Vehicle</Link>
          </Button>
        </Space>
      </div>
      <Table
        rowKey="id"
        dataSource={filtered}
        columns={columns}
        loading={loading}
        size="small"
        scroll={{ x: 900 }}
        pagination={{ pageSize: 20 }}
      />
    </Card>
  );
}
