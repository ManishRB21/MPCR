import React, { useState, useEffect } from 'react';
import { Form, Input, Select, Button, Card, Typography, Table, Tag, Row, Col, Space } from 'antd';
import { SearchOutlined, ClearOutlined } from '@ant-design/icons';
import { db } from '../../db/database';

const { Title } = Typography;
const { Option } = Select;

export default function VehicleSearch() {
  const [form] = Form.useForm();
  const [results, setResults] = useState([]);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [ranks, setRanks] = useState([]);
  const [makeTypes, setMakeTypes] = useState([]);
  const [categories, setCategories] = useState([]);
  const [rankMap, setRankMap] = useState({});
  const [makeMap, setMakeMap] = useState({});
  const [catMap, setCatMap] = useState({});

  useEffect(() => {
    async function loadMasters() {
      const [rks, mts, cats] = await Promise.all([
        db.ranks.toArray(),
        db.make_types.toArray(),
        db.vehicle_categories.toArray(),
      ]);
      setRanks(rks);
      setMakeTypes(mts);
      setCategories(cats);
      setRankMap(Object.fromEntries(rks.map(r => [r.id, r.rank_name])));
      setMakeMap(Object.fromEntries(mts.map(m => [m.id, m.make_type])));
      setCatMap(Object.fromEntries(cats.map(c => [c.id, c.vehicle_category_name])));
    }
    loadMasters();
  }, []);

  const onSearch = async (values) => {
    setLoading(true);
    try {
      let rows = await db.vehicles.filter(v => !v.deleted_at).toArray();
      if (values.army_number)         rows = rows.filter(v => v.army_number?.toLowerCase().includes(values.army_number.toLowerCase()));
      if (values.registered_number)   rows = rows.filter(v => v.registered_number?.toLowerCase().includes(values.registered_number.toLowerCase()));
      if (values.rank_id)             rows = rows.filter(v => v.rank_id === values.rank_id);
      if (values.make_type_id)        rows = rows.filter(v => v.make_type_id === values.make_type_id);
      if (values.vehicle_category_id) rows = rows.filter(v => v.vehicle_category_id === values.vehicle_category_id);
      if (values.color)               rows = rows.filter(v => v.color?.toLowerCase().includes(values.color.toLowerCase()));
      if (values.unit)                rows = rows.filter(v => v.unit?.toLowerCase().includes(values.unit.toLowerCase()));
      setResults(rows);
      setSearched(true);
    } finally {
      setLoading(false);
    }
  };

  const onReset = () => { form.resetFields(); setResults([]); setSearched(false); };

  const columns = [
    { title: 'Army No',   dataIndex: 'army_number',          key: 'army_number' },
    { title: 'Reg No',    dataIndex: 'registered_number',    key: 'registered_number' },
    { title: 'Vehicle',   dataIndex: 'vehicle_name',         key: 'vehicle_name' },
    { title: 'Rank',      dataIndex: 'rank_id',              key: 'rank_id',              render: id => rankMap[id] || '—' },
    { title: 'Unit',      dataIndex: 'unit',                 key: 'unit' },
    { title: 'Make/Type', dataIndex: 'make_type_id',         key: 'make_type_id',         render: id => makeMap[id] || '—' },
    { title: 'Color',     dataIndex: 'color',                key: 'color' },
    { title: 'Category',  dataIndex: 'vehicle_category_id',  key: 'vehicle_category_id',  render: id => catMap[id] || '—' },
    { title: 'Status',    dataIndex: 'status',               key: 'status',
      render: s => <Tag color={s ? 'green' : 'default'}>{s ? 'Active' : 'Inactive'}</Tag> },
  ];

  return (
    <Card>
      <Title level={4}>Vehicle Search</Title>
      <Form form={form} layout="vertical" onFinish={onSearch}>
        <Row gutter={16}>
          <Col xs={24} md={6}><Form.Item name="army_number"         label="Army Number"><Input allowClear /></Form.Item></Col>
          <Col xs={24} md={6}><Form.Item name="registered_number"   label="Registered Number"><Input allowClear /></Form.Item></Col>
          <Col xs={24} md={6}><Form.Item name="unit"                label="Unit"><Input allowClear /></Form.Item></Col>
          <Col xs={24} md={6}><Form.Item name="color"               label="Color"><Input allowClear /></Form.Item></Col>
          <Col xs={24} md={8}>
            <Form.Item name="rank_id" label="Rank">
              <Select placeholder="Any" allowClear showSearch filterOption={(i, o) => o.children.toLowerCase().includes(i.toLowerCase())}>
                {ranks.map(r => <Option key={r.id} value={r.id}>{r.rank_name}</Option>)}
              </Select>
            </Form.Item>
          </Col>
          <Col xs={24} md={8}>
            <Form.Item name="make_type_id" label="Make & Type">
              <Select placeholder="Any" allowClear showSearch filterOption={(i, o) => o.children.toLowerCase().includes(i.toLowerCase())}>
                {makeTypes.map(m => <Option key={m.id} value={m.id}>{m.make_type}</Option>)}
              </Select>
            </Form.Item>
          </Col>
          <Col xs={24} md={8}>
            <Form.Item name="vehicle_category_id" label="Category">
              <Select placeholder="Any" allowClear showSearch filterOption={(i, o) => o.children.toLowerCase().includes(i.toLowerCase())}>
                {categories.map(c => <Option key={c.id} value={c.id}>{c.vehicle_category_name}</Option>)}
              </Select>
            </Form.Item>
          </Col>
        </Row>
        <Space>
          <Button type="primary" htmlType="submit" icon={<SearchOutlined />} loading={loading}>Search</Button>
          <Button icon={<ClearOutlined />} onClick={onReset}>Reset</Button>
        </Space>
      </Form>

      {searched && (
        <div style={{ marginTop: 24 }}>
          <Title level={5}>Results: {results.length} vehicle(s) found</Title>
          <Table rowKey="id" dataSource={results} columns={columns} size="small"
            scroll={{ x: 900 }} pagination={{ pageSize: 20 }} />
        </div>
      )}
    </Card>
  );
}
