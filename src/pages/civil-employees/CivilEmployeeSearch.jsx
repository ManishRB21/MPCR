import React, { useState, useEffect } from 'react';
import { Form, Input, Select, Button, Card, Typography, Table, Tag, Row, Col, Space } from 'antd';
import { SearchOutlined, ClearOutlined } from '@ant-design/icons';
import { db } from '../../db/database';

const { Title } = Typography;
const { Option } = Select;

export default function CivilEmployeeSearch() {
  const [form] = Form.useForm();
  const [results, setResults] = useState([]);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [makeTypes, setMakeTypes] = useState([]);
  const [makeMap, setMakeMap] = useState({});

  useEffect(() => {
    db.make_types.toArray().then(mts => {
      setMakeTypes(mts);
      setMakeMap(Object.fromEntries(mts.map(m => [m.id, m.make_type])));
    });
  }, []);

  const onSearch = async (values) => {
    setLoading(true);
    try {
      let rows = await db.civil_employees.filter(c => !c.deleted_at).toArray();
      if (values.name)                    rows = rows.filter(c => c.name?.toLowerCase().includes(values.name.toLowerCase()));
      if (values.phone)                   rows = rows.filter(c => c.phone?.toLowerCase().includes(values.phone.toLowerCase()));
      if (values.pass_number)             rows = rows.filter(c => c.pass_number?.toLowerCase().includes(values.pass_number.toLowerCase()));
      if (values.vehicle_registered_number) rows = rows.filter(c => c.vehicle_registered_number?.toLowerCase().includes(values.vehicle_registered_number.toLowerCase()));
      if (values.employer)                rows = rows.filter(c => c.employer?.toLowerCase().includes(values.employer.toLowerCase()));
      if (values.employee_category)       rows = rows.filter(c => c.employee_category === values.employee_category);
      if (values.gender)                  rows = rows.filter(c => c.gender === values.gender);
      setResults(rows);
      setSearched(true);
    } finally {
      setLoading(false);
    }
  };

  const onReset = () => { form.resetFields(); setResults([]); setSearched(false); };

  const columns = [
    { title: 'Name',        dataIndex: 'name',                       key: 'name' },
    { title: 'Phone',       dataIndex: 'phone',                      key: 'phone' },
    { title: 'Category',    dataIndex: 'employee_category',          key: 'employee_category' },
    { title: 'Gender',      dataIndex: 'gender',                     key: 'gender' },
    { title: 'Pass No',     dataIndex: 'pass_number',                key: 'pass_number' },
    { title: 'Validity',    dataIndex: 'pass_validity',              key: 'pass_validity' },
    { title: 'Employer',    dataIndex: 'employer',                   key: 'employer' },
    { title: 'Veh Reg No',  dataIndex: 'vehicle_registered_number',  key: 'vehicle_registered_number' },
    { title: 'Make/Type',   dataIndex: 'make_type_id',               key: 'make_type_id', render: id => makeMap[id] || '—' },
    { title: 'Status',      dataIndex: 'status',                     key: 'status',
      render: s => <Tag color={s ? 'green' : 'default'}>{s ? 'Active' : 'Inactive'}</Tag> },
  ];

  return (
    <Card>
      <Title level={4}>Civil Employee Search</Title>
      <Form form={form} layout="vertical" onFinish={onSearch}>
        <Row gutter={16}>
          <Col xs={24} md={6}><Form.Item name="name"                     label="Name"><Input allowClear /></Form.Item></Col>
          <Col xs={24} md={6}><Form.Item name="phone"                    label="Phone"><Input allowClear /></Form.Item></Col>
          <Col xs={24} md={6}><Form.Item name="pass_number"              label="Pass Number"><Input allowClear /></Form.Item></Col>
          <Col xs={24} md={6}><Form.Item name="vehicle_registered_number" label="Vehicle Reg No"><Input allowClear /></Form.Item></Col>
          <Col xs={24} md={6}><Form.Item name="employer"                 label="Employer"><Input allowClear /></Form.Item></Col>
          <Col xs={24} md={6}>
            <Form.Item name="employee_category" label="Category">
              <Select placeholder="Any" allowClear>
                {['Contractor','Labourer','Vendor','Domestic Staff','Other'].map(c => <Option key={c} value={c}>{c}</Option>)}
              </Select>
            </Form.Item>
          </Col>
          <Col xs={24} md={6}>
            <Form.Item name="gender" label="Gender">
              <Select placeholder="Any" allowClear>
                {['Male','Female','Other'].map(g => <Option key={g} value={g}>{g}</Option>)}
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
          <Title level={5}>Results: {results.length} employee(s) found</Title>
          <Table rowKey="id" dataSource={results} columns={columns} size="small"
            scroll={{ x: 1000 }} pagination={{ pageSize: 20 }} />
        </div>
      )}
    </Card>
  );
}
