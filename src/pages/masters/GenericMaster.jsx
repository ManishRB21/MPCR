import React, { useState, useEffect } from 'react';
import {
  Table, Button, Modal, Form, Input, Switch, Space, Typography,
  Popconfirm, message, Card, Tag
} from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { db } from '../../db/database';

const { Title } = Typography;

/**
 * Generic CRUD page for all simple master tables.
 * Props:
 *   table       – Dexie table name (e.g. 'ranks')
 *   nameField   – the main text field (e.g. 'rank_name')
 *   label       – human label for the item (e.g. 'Ranks')
 *   title       – page title (e.g. 'Rank Management')
 */
export default function GenericMaster({ table, nameField, label, title }) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form] = Form.useForm();

  const load = async () => {
    setLoading(true);
    try {
      const rows = await db[table].filter(r => !r.deleted_at).toArray();
      setData(rows);
    } catch {
      const rows = await db[table].toArray();
      setData(rows);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [table]);

  const openAdd = () => {
    setEditing(null);
    form.resetFields();
    setModalOpen(true);
  };

  const openEdit = (record) => {
    setEditing(record);
    form.setFieldsValue({ [nameField]: record[nameField], status: record.status === 1 });
    setModalOpen(true);
  };

  const handleSave = async () => {
    try {
      const values = await form.validateFields();
      const payload = {
        [nameField]: values[nameField],
        status: values.status ? 1 : 0,
      };
      if (editing) {
        await db[table].update(editing.id, { ...payload, updated_at: new Date().toISOString() });
        message.success(`Updated successfully`);
      } else {
        await db[table].add({ ...payload, created_at: new Date().toISOString() });
        message.success(`Added successfully`);
      }
      setModalOpen(false);
      load();
    } catch (e) {
      if (e?.errorFields) return;
      message.error('Save failed: ' + e.message);
    }
  };

  const handleDelete = async (id) => {
    try {
      await db[table].update(id, { deleted_at: new Date().toISOString() });
      message.success('Deleted');
      load();
    } catch {
      message.error('Delete failed');
    }
  };

  const singular = label.replace(/s$/, '');

  const columns = [
    { title: '#', dataIndex: 'id', key: 'id', width: 60 },
    { title: singular + ' Name', dataIndex: nameField, key: nameField },
    {
      title: 'Status', dataIndex: 'status', key: 'status', width: 100,
      render: s => <Tag color={s ? 'green' : 'default'}>{s ? 'Active' : 'Inactive'}</Tag>,
    },
    {
      title: 'Actions', key: 'actions', width: 120,
      render: (_, record) => (
        <Space>
          <Button size="small" icon={<EditOutlined />} onClick={() => openEdit(record)} />
          <Popconfirm title="Delete this record?" onConfirm={() => handleDelete(record.id)}>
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
        <Button type="primary" icon={<PlusOutlined />} onClick={openAdd}>
          Add {singular}
        </Button>
      </div>

      <Table
        rowKey="id"
        dataSource={data}
        columns={columns}
        loading={loading}
        size="small"
        pagination={{ pageSize: 20 }}
      />

      <Modal
        title={editing ? `Edit ${singular}` : `Add ${singular}`}
        open={modalOpen}
        onOk={handleSave}
        onCancel={() => setModalOpen(false)}
        okText="Save"
        destroyOnClose
      >
        <Form form={form} layout="vertical" initialValues={{ status: true }}>
          <Form.Item
            name={nameField}
            label="Name"
            rules={[{ required: true, message: 'Name is required' }]}
          >
            <Input />
          </Form.Item>
          <Form.Item name="status" label="Active" valuePropName="checked">
            <Switch />
          </Form.Item>
        </Form>
      </Modal>
    </Card>
  );
}
