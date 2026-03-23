import React, { useState, useEffect } from 'react';
import {
  Table, Button, Modal, Form, Input, Space, Typography,
  Popconfirm, message, Card
} from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { db } from '../../db/database';

const { Title } = Typography;

export default function Installations() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form] = Form.useForm();

  const load = async () => {
    setLoading(true);
    try {
      const rows = await db.installations.filter(r => !r.deleted_at).toArray();
      setData(rows);
    } catch {
      const rows = await db.installations.toArray();
      setData(rows);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const openAdd = () => { setEditing(null); form.resetFields(); setModalOpen(true); };
  const openEdit = (r) => { setEditing(r); form.setFieldsValue(r); setModalOpen(true); };

  const handleSave = async () => {
    try {
      const values = await form.validateFields();
      if (editing) {
        await db.installations.update(editing.id, { ...values, updated_at: new Date().toISOString() });
        message.success('Updated');
      } else {
        await db.installations.add({ ...values, created_at: new Date().toISOString() });
        message.success('Added');
      }
      setModalOpen(false);
      load();
    } catch (e) {
      if (e?.errorFields) return;
      message.error('Save failed');
    }
  };

  const handleDelete = async (id) => {
    await db.installations.update(id, { deleted_at: new Date().toISOString() });
    message.success('Deleted');
    load();
  };

  const columns = [
    { title: 'Unit Name', dataIndex: 'unit_name', key: 'unit_name' },
    { title: 'Formation', dataIndex: 'formation_name', key: 'formation_name' },
    { title: 'Station', dataIndex: 'station_name', key: 'station_name' },
    { title: 'Command', dataIndex: 'command_name', key: 'command_name' },
    { title: 'CO Name', dataIndex: 'co_name', key: 'co_name' },
    { title: '2IC Name', dataIndex: '2pic_name', key: '2pic_name' },
    { title: 'Rank', dataIndex: 'rank_name', key: 'rank_name' },
    {
      title: 'Actions', key: 'actions', width: 120,
      render: (_, record) => (
        <Space>
          <Button size="small" icon={<EditOutlined />} onClick={() => openEdit(record)} />
          <Popconfirm title="Delete?" onConfirm={() => handleDelete(record.id)}>
            <Button size="small" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <Card>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <Title level={4} style={{ margin: 0 }}>Installation Management</Title>
        <Button type="primary" icon={<PlusOutlined />} onClick={openAdd}>Add Installation</Button>
      </div>
      <Table rowKey="id" dataSource={data} columns={columns} loading={loading} size="small" scroll={{ x: 900 }} pagination={{ pageSize: 20 }} />

      <Modal title={editing ? 'Edit Installation' : 'Add Installation'} open={modalOpen}
        onOk={handleSave} onCancel={() => setModalOpen(false)} okText="Save" destroyOnClose width={600}>
        <Form form={form} layout="vertical">
          <Form.Item name="unit_name" label="Unit Name" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="formation_name" label="Formation Name"><Input /></Form.Item>
          <Form.Item name="station_name" label="Station Name"><Input /></Form.Item>
          <Form.Item name="command_name" label="Command Name"><Input /></Form.Item>
          <Form.Item name="co_name" label="CO Name"><Input /></Form.Item>
          <Form.Item name="2pic_name" label="2IC Name"><Input /></Form.Item>
          <Form.Item name="rank_name" label="Rank Name"><Input /></Form.Item>
        </Form>
      </Modal>
    </Card>
  );
}
