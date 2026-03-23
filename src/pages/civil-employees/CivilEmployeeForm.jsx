import React, { useState, useEffect } from 'react';
import { Form, Input, Select, Button, Card, Typography, Row, Col, Switch, message } from 'antd';
import { useNavigate, useParams } from 'react-router-dom';
import { db } from '../../db/database';

const { Title } = Typography;
const { Option } = Select;

const GENDERS     = ['Male', 'Female', 'Other'];
const CATEGORIES  = ['Contractor', 'Labourer', 'Vendor', 'Domestic Staff', 'Other'];

export default function CivilEmployeeForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [makeTypes, setMakeTypes] = useState([]);

  useEffect(() => {
    db.make_types.filter(m => !m.deleted_at).toArray().then(setMakeTypes);
    if (isEdit) {
      db.civil_employees.get(Number(id)).then(r => { if (r) form.setFieldsValue({ ...r, status: r.status === 1 }); });
    }
  }, [id]);

  const onFinish = async (values) => {
    setLoading(true);
    try {
      const payload = { ...values, status: values.status ? 1 : 0 };
      if (isEdit) {
        await db.civil_employees.update(Number(id), { ...payload, updated_at: new Date().toISOString() });
        message.success('Employee updated');
      } else {
        await db.civil_employees.add({ ...payload, created_at: new Date().toISOString() });
        message.success('Employee added');
      }
      navigate('/civil-employees');
    } catch (e) {
      message.error('Error: ' + e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <Title level={4}>{isEdit ? 'Edit Civil Employee' : 'Add Civil Employee'}</Title>
      <Form form={form} layout="vertical" onFinish={onFinish} initialValues={{ status: true }} style={{ maxWidth: 900 }}>

        <Row gutter={16}>
          <Col xs={24} md={8}>
            <Form.Item name="name" label="Full Name" rules={[{ required: true }]}><Input /></Form.Item>
          </Col>
          <Col xs={24} md={8}>
            <Form.Item name="phone" label="Phone" rules={[{ required: true }]}><Input /></Form.Item>
          </Col>
          <Col xs={24} md={8}>
            <Form.Item name="age" label="Age"><Input /></Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col xs={24} md={8}>
            <Form.Item name="employee_category" label="Employee Category">
              <Select placeholder="Select category" allowClear>
                {CATEGORIES.map(c => <Option key={c} value={c}>{c}</Option>)}
              </Select>
            </Form.Item>
          </Col>
          <Col xs={24} md={8}>
            <Form.Item name="gender" label="Gender">
              <Select placeholder="Select gender" allowClear>
                {GENDERS.map(g => <Option key={g} value={g}>{g}</Option>)}
              </Select>
            </Form.Item>
          </Col>
          <Col xs={24} md={8}>
            <Form.Item name="dependent" label="Dependent"><Input /></Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col xs={24} md={8}>
            <Form.Item name="place_work" label="Place of Work"><Input /></Form.Item>
          </Col>
          <Col xs={24} md={8}>
            <Form.Item name="play_stay" label="Place of Stay"><Input /></Form.Item>
          </Col>
          <Col xs={24} md={8}>
            <Form.Item name="employer" label="Employer"><Input /></Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col xs={24} md={12}>
            <Form.Item name="employer_address" label="Employer Address"><Input /></Form.Item>
          </Col>
        </Row>

        <Title level={5} style={{ marginTop: 8 }}>Pass Details</Title>
        <Row gutter={16}>
          <Col xs={24} md={6}>
            <Form.Item name="pass_number" label="Pass Number"><Input /></Form.Item>
          </Col>
          <Col xs={24} md={6}>
            <Form.Item name="pass_issuing_authority" label="Issuing Authority"><Input /></Form.Item>
          </Col>
          <Col xs={24} md={6}>
            <Form.Item name="pass_issue_date" label="Issue Date"><Input type="date" /></Form.Item>
          </Col>
          <Col xs={24} md={6}>
            <Form.Item name="pass_validity" label="Validity"><Input type="date" /></Form.Item>
          </Col>
        </Row>

        <Title level={5} style={{ marginTop: 8 }}>Vehicle Details</Title>
        <Row gutter={16}>
          <Col xs={24} md={8}>
            <Form.Item name="vehicle_registered_number" label="Vehicle Reg No"><Input /></Form.Item>
          </Col>
          <Col xs={24} md={8}>
            <Form.Item name="make_type_id" label="Make & Type">
              <Select placeholder="Select" allowClear showSearch filterOption={(i, o) => o.children.toLowerCase().includes(i.toLowerCase())}>
                {makeTypes.map(m => <Option key={m.id} value={m.id}>{m.make_type}</Option>)}
              </Select>
            </Form.Item>
          </Col>
          <Col xs={24} md={8}>
            <Form.Item name="color" label="Color"><Input /></Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col xs={24} md={6}>
            <Form.Item name="status" label="Active" valuePropName="checked"><Switch /></Form.Item>
          </Col>
        </Row>

        <Form.Item>
          <Button type="primary" htmlType="submit" loading={loading} style={{ marginRight: 8 }}>
            {isEdit ? 'Update' : 'Save'}
          </Button>
          <Button onClick={() => navigate('/civil-employees')}>Cancel</Button>
        </Form.Item>
      </Form>
    </Card>
  );
}
