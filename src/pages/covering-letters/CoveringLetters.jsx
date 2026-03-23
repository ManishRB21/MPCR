import React, { useState, useEffect } from 'react';
import {
  Card, Typography, Table, Button, Modal, Form, Input, Select,
  Space, Tag, Popconfirm, message, Row, Col
} from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, PrinterOutlined } from '@ant-design/icons';
import { db } from '../../db/database';
import dayjs from 'dayjs';

const { Title, Text } = Typography;
const { Option } = Select;
const { TextArea } = Input;

export default function CoveringLetters() {
  const [letters, setLetters] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [previewData, setPreviewData] = useState(null);
  const [reports, setReports] = useState([]);
  const [form] = Form.useForm();

  const load = async () => {
    setLoading(true);
    try {
      const [ltrs, rpts] = await Promise.all([
        db.covering_letters.toArray(),
        db.mps_reports.filter(r => !r.deleted_at).toArray(),
      ]);
      setLetters(ltrs);
      setReports(rpts);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const openAdd = () => { setEditing(null); form.resetFields(); form.setFieldValue('letter_date', dayjs().format('YYYY-MM-DD')); setModalOpen(true); };
  const openEdit = (r) => { setEditing(r); form.setFieldsValue(r); setModalOpen(true); };

  const handleSave = async () => {
    try {
      const values = await form.validateFields();
      if (editing) {
        await db.covering_letters.update(editing.id, { ...values, updated_at: new Date().toISOString() });
        message.success('Updated');
      } else {
        await db.covering_letters.add({ ...values, created_at: new Date().toISOString() });
        message.success('Letter created');
      }
      setModalOpen(false);
      load();
    } catch (e) {
      if (e?.errorFields) return;
      message.error('Save failed');
    }
  };

  const handleDelete = async (id) => {
    await db.covering_letters.delete(id);
    message.success('Deleted');
    load();
  };

  const openPreview = (record) => { setPreviewData(record); setPreviewOpen(true); };

  const reportOptions = reports.map(r => ({
    value: r.id,
    label: `${r.report_no} — ${r.name || ''}`,
  }));

  const columns = [
    { title: 'Letter Date', dataIndex: 'letter_date', key: 'letter_date',
      render: d => d ? dayjs(d).format('DD-MM-YYYY') : '—' },
    { title: 'Report Ref', dataIndex: 'mp_report_id', key: 'mp_report_id',
      render: id => { const r = reports.find(x => x.id === id); return r ? r.report_no : (id || '—'); } },
    { title: 'To', dataIndex: 'letter_to', key: 'letter_to' },
    { title: 'Subject', dataIndex: 'letter_subject', key: 'letter_subject' },
    {
      title: 'Actions', key: 'actions', width: 140,
      render: (_, r) => (
        <Space>
          <Button size="small" icon={<PrinterOutlined />} onClick={() => openPreview(r)}>Preview</Button>
          <Button size="small" icon={<EditOutlined />} onClick={() => openEdit(r)} />
          <Popconfirm title="Delete?" onConfirm={() => handleDelete(r.id)}>
            <Button size="small" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <Card>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
        <Title level={4} style={{ margin: 0 }}>Covering Letters</Title>
        <Button type="primary" icon={<PlusOutlined />} onClick={openAdd}>New Letter</Button>
      </div>

      <Table rowKey="id" dataSource={letters} columns={columns} loading={loading}
        size="small" pagination={{ pageSize: 20 }} />

      {/* Create / Edit Modal */}
      <Modal
        title={editing ? 'Edit Covering Letter' : 'New Covering Letter'}
        open={modalOpen}
        onOk={handleSave}
        onCancel={() => setModalOpen(false)}
        okText="Save"
        width={700}
        destroyOnClose
      >
        <Form form={form} layout="vertical">
          <Row gutter={16}>
            <Col xs={24} md={12}>
              <Form.Item name="letter_date" label="Letter Date" rules={[{ required: true }]}>
                <Input type="date" />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item name="mp_report_id" label="Linked MP Report">
                <Select placeholder="Select report (optional)" allowClear showSearch
                  filterOption={(i, o) => o.label.toLowerCase().includes(i.toLowerCase())}
                  options={reportOptions} />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="letter_to" label="To (Addressee)" rules={[{ required: true }]}>
            <Input placeholder="e.g. Commandant, 103 MP Battalion" />
          </Form.Item>
          <Form.Item name="letter_subject" label="Subject" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="letter_ref" label="Reference No">
            <Input />
          </Form.Item>
          <Form.Item name="letter_content" label="Letter Body" rules={[{ required: true }]}>
            <TextArea rows={8} />
          </Form.Item>
          <Form.Item name="letter_from" label="From (Signature)">
            <Input placeholder="e.g. Officer Commanding, 103 MP Bn" />
          </Form.Item>
        </Form>
      </Modal>

      {/* Print Preview Modal */}
      <Modal
        title="Covering Letter Preview"
        open={previewOpen}
        onCancel={() => setPreviewOpen(false)}
        footer={[
          <Button key="print" type="primary" icon={<PrinterOutlined />}
            onClick={() => { setPreviewOpen(false); setTimeout(() => window.print(), 300); }}>
            Print
          </Button>,
          <Button key="close" onClick={() => setPreviewOpen(false)}>Close</Button>,
        ]}
        width={760}
      >
        {previewData && (
          <div id="covering-letter-print" style={{ padding: '20px', fontFamily: 'serif', lineHeight: 1.8 }}>
            <div style={{ textAlign: 'center', marginBottom: 16 }}>
              <Text strong style={{ fontSize: 14 }}>RESTRICTED</Text><br />
              <Title level={4} style={{ margin: '8px 0' }}>MILITARY POLICE</Title>
            </div>
            <div style={{ marginBottom: 8 }}>
              <Text strong>Ref No:</Text> {previewData.letter_ref || '___________'}
              <span style={{ float: 'right' }}>
                <Text strong>Date:</Text> {previewData.letter_date ? dayjs(previewData.letter_date).format('DD MMM YYYY') : '___________'}
              </span>
            </div>
            <div style={{ marginBottom: 8 }}><Text strong>To:</Text> {previewData.letter_to}</div>
            <div style={{ marginBottom: 16 }}><Text strong>Subject:</Text> {previewData.letter_subject}</div>
            <div style={{ whiteSpace: 'pre-wrap', minHeight: 200 }}>{previewData.letter_content}</div>
            <div style={{ marginTop: 40 }}><Text strong>From:</Text> {previewData.letter_from}</div>
          </div>
        )}
      </Modal>
    </Card>
  );
}
