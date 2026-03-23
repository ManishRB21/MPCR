import React, { useState, useEffect } from 'react';
import {
  Form, Input, Select, Button, Card, Typography, message, Row, Col, Switch
} from 'antd';
import { useNavigate, useParams } from 'react-router-dom';
import { db } from '../../db/database';

const { Title } = Typography;
const { Option } = Select;

export default function VehicleForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [ranks, setRanks] = useState([]);
  const [makeTypes, setMakeTypes] = useState([]);
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    async function loadMasters() {
      const [rks, mts, cats] = await Promise.all([
        db.ranks.filter(r => !r.deleted_at).toArray(),
        db.make_types.filter(m => !m.deleted_at).toArray(),
        db.vehicle_categories.filter(c => !c.deleted_at).toArray(),
      ]);
      setRanks(rks);
      setMakeTypes(mts);
      setCategories(cats);
    }
    loadMasters();

    if (isEdit) {
      db.vehicles.get(Number(id)).then(v => {
        if (v) form.setFieldsValue({ ...v, status: v.status === 1 });
      });
    }
  }, [id]);

  const onFinish = async (values) => {
    setLoading(true);
    try {
      const payload = { ...values, status: values.status ? 1 : 0 };
      if (isEdit) {
        await db.vehicles.update(Number(id), { ...payload, updated_at: new Date().toISOString() });
        message.success('Vehicle updated');
      } else {
        await db.vehicles.add({ ...payload, created_at: new Date().toISOString() });
        message.success('Vehicle added');
      }
      navigate('/vehicles');
    } catch (e) {
      message.error('Error: ' + e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <Title level={4}>{isEdit ? 'Edit Vehicle' : 'Add New Vehicle'}</Title>
      <Form form={form} layout="vertical" onFinish={onFinish}
        initialValues={{ status: true }}
        style={{ maxWidth: 900 }}>
        <Row gutter={16}>
          <Col xs={24} md={8}>
            <Form.Item name="army_number" label="Army Number" rules={[{ required: true }]}>
              <Input />
            </Form.Item>
          </Col>
          <Col xs={24} md={8}>
            <Form.Item name="registered_number" label="Registered Number" rules={[{ required: true }]}>
              <Input />
            </Form.Item>
          </Col>
          <Col xs={24} md={8}>
            <Form.Item name="vehicle_name" label="Vehicle Name" rules={[{ required: true }]}>
              <Input />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col xs={24} md={8}>
            <Form.Item name="rank_id" label="Rank">
              <Select placeholder="Select rank" allowClear showSearch
                filterOption={(input, option) => option.children.toLowerCase().includes(input.toLowerCase())}>
                {ranks.map(r => <Option key={r.id} value={r.id}>{r.rank_name}</Option>)}
              </Select>
            </Form.Item>
          </Col>
          <Col xs={24} md={8}>
            <Form.Item name="unit" label="Unit">
              <Input />
            </Form.Item>
          </Col>
          <Col xs={24} md={8}>
            <Form.Item name="address" label="Address">
              <Input />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col xs={24} md={8}>
            <Form.Item name="vehicle_category_id" label="Vehicle Category">
              <Select placeholder="Select category" allowClear showSearch
                filterOption={(input, option) => option.children.toLowerCase().includes(input.toLowerCase())}>
                {categories.map(c => <Option key={c.id} value={c.id}>{c.vehicle_category_name}</Option>)}
              </Select>
            </Form.Item>
          </Col>
          <Col xs={24} md={8}>
            <Form.Item name="make_type_id" label="Make & Type">
              <Select placeholder="Select make/type" allowClear showSearch
                filterOption={(input, option) => option.children.toLowerCase().includes(input.toLowerCase())}>
                {makeTypes.map(m => <Option key={m.id} value={m.id}>{m.make_type}</Option>)}
              </Select>
            </Form.Item>
          </Col>
          <Col xs={24} md={8}>
            <Form.Item name="color" label="Color">
              <Input />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col xs={24} md={8}>
            <Form.Item name="status" label="Active" valuePropName="checked">
              <Switch />
            </Form.Item>
          </Col>
        </Row>

        <Form.Item>
          <Button type="primary" htmlType="submit" loading={loading} style={{ marginRight: 8 }}>
            {isEdit ? 'Update Vehicle' : 'Save Vehicle'}
          </Button>
          <Button onClick={() => navigate('/vehicles')}>Cancel</Button>
        </Form.Item>
      </Form>
    </Card>
  );
}
