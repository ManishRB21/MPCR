import React, { useState } from 'react';
import {
  Card, Typography, Button, Space, Alert, Divider, Upload,
  message, Popconfirm, Row, Col, Statistic
} from 'antd';
import {
  CloudDownloadOutlined, CloudUploadOutlined,
  DeleteOutlined, WarningOutlined
} from '@ant-design/icons';
import { db } from '../../db/database';

const { Title, Text, Paragraph } = Typography;

const TABLES = [
  'ranks', 'units', 'fmns', 'commands', 'command_areas',
  'corps_sub_areas', 'divisions', 'brigades', 'offenses',
  'make_types', 'vehicle_categories', 'installations',
  'vehicles', 'civil_employees', 'mps_reports',
  'mp_report_offenses', 'actions', 'covering_letters',
];

export default function BackupRestore() {
  const [loading, setLoading] = useState(false);
  const [counts, setCounts] = useState({});

  const loadCounts = async () => {
    const c = {};
    for (const t of TABLES) {
      try { c[t] = await db[t].count(); } catch { c[t] = 0; }
    }
    setCounts(c);
  };

  React.useEffect(() => { loadCounts(); }, []);

  // ── Export ──────────────────────────────────────────────────────────────
  const handleExport = async () => {
    setLoading(true);
    try {
      const backup = {};
      for (const t of TABLES) {
        try { backup[t] = await db[t].toArray(); } catch { backup[t] = []; }
      }
      backup._exported_at = new Date().toISOString();
      backup._version = 1;

      const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `military-police-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      message.success('Backup exported successfully');
    } catch (e) {
      message.error('Export failed: ' + e.message);
    } finally {
      setLoading(false);
    }
  };

  // ── Import / Restore ────────────────────────────────────────────────────
  const handleImport = (file) => {
    const reader = new FileReader();
    reader.onload = async (e) => {
      setLoading(true);
      try {
        const backup = JSON.parse(e.target.result);
        for (const t of TABLES) {
          if (!backup[t] || !Array.isArray(backup[t])) continue;
          await db[t].clear();
          if (backup[t].length > 0) await db[t].bulkAdd(backup[t]);
        }
        message.success('Restore completed successfully');
        loadCounts();
      } catch (err) {
        message.error('Restore failed: ' + err.message);
      } finally {
        setLoading(false);
      }
    };
    reader.readAsText(file);
    return false; // prevent auto-upload
  };

  // ── Wipe All Data ───────────────────────────────────────────────────────
  const handleWipe = async () => {
    setLoading(true);
    try {
      for (const t of TABLES) {
        try { await db[t].clear(); } catch {}
      }
      message.success('All data wiped');
      loadCounts();
    } catch (e) {
      message.error('Wipe failed: ' + e.message);
    } finally {
      setLoading(false);
    }
  };

  const keyTables = [
    { key: 'mps_reports', label: 'MP Reports' },
    { key: 'vehicles', label: 'Vehicles' },
    { key: 'civil_employees', label: 'Civil Employees' },
    { key: 'covering_letters', label: 'Covering Letters' },
  ];

  return (
    <div>
      <Title level={3}><CloudDownloadOutlined /> Backup &amp; Restore</Title>

      <Alert
        type="info"
        showIcon
        message="Data is stored locally in your browser (IndexedDB via Dexie). Use Export to save a JSON backup file and Import to restore from it."
        style={{ marginBottom: 20 }}
      />

      {/* Summary */}
      <Card title="Database Summary" style={{ marginBottom: 20 }}>
        <Row gutter={[16, 16]}>
          {keyTables.map(({ key, label }) => (
            <Col key={key} xs={12} md={6}>
              <Statistic title={label} value={counts[key] ?? '…'} />
            </Col>
          ))}
        </Row>
        <Divider />
        <Row gutter={[12, 8]}>
          {TABLES.map(t => (
            <Col key={t} xs={12} md={6}>
              <Text type="secondary" style={{ fontSize: 12 }}>{t}: </Text>
              <Text style={{ fontSize: 12 }}>{counts[t] ?? '…'}</Text>
            </Col>
          ))}
        </Row>
      </Card>

      {/* Export */}
      <Card
        title={<><CloudDownloadOutlined /> Export Backup</>}
        style={{ marginBottom: 16 }}
      >
        <Paragraph>
          Downloads all data as a <Text code>.json</Text> file. Store it safely.
        </Paragraph>
        <Button
          type="primary"
          icon={<CloudDownloadOutlined />}
          loading={loading}
          onClick={handleExport}
          size="large"
        >
          Export All Data
        </Button>
      </Card>

      {/* Import */}
      <Card
        title={<><CloudUploadOutlined /> Import / Restore</>}
        style={{ marginBottom: 16 }}
      >
        <Alert
          type="warning"
          showIcon
          icon={<WarningOutlined />}
          message="Importing will OVERWRITE all existing data with the backup file contents."
          style={{ marginBottom: 12 }}
        />
        <Upload
          accept=".json"
          beforeUpload={handleImport}
          showUploadList={false}
        >
          <Button icon={<CloudUploadOutlined />} size="large" loading={loading}>
            Select Backup File &amp; Restore
          </Button>
        </Upload>
      </Card>

      {/* Wipe */}
      <Card title={<><DeleteOutlined /> Clear All Data</>}>
        <Alert
          type="error"
          showIcon
          icon={<WarningOutlined />}
          message="This permanently deletes ALL records from every table. This action cannot be undone."
          style={{ marginBottom: 12 }}
        />
        <Popconfirm
          title="Are you absolutely sure?"
          description="All data will be permanently deleted. Export a backup first!"
          onConfirm={handleWipe}
          okText="Yes, wipe everything"
          cancelText="Cancel"
          okButtonProps={{ danger: true }}
        >
          <Button danger icon={<DeleteOutlined />} size="large" loading={loading}>
            Wipe All Data
          </Button>
        </Popconfirm>
      </Card>
    </div>
  );
}
