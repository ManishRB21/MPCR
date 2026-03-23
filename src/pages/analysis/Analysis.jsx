import React, { useState, useEffect } from 'react';
import {
  Card, Typography, Row, Col, Statistic, Table, Select, DatePicker,
  Button, Space, Tag
} from 'antd';
import { BarChartOutlined, ReloadOutlined } from '@ant-design/icons';
import { db } from '../../db/database';
import dayjs from 'dayjs';

const { Title, Text } = Typography;
const { Option } = Select;
const { RangePicker } = DatePicker;

export default function Analysis() {
  const [reports, setReports] = useState([]);
  const [offenseMap, setOffenseMap] = useState({});
  const [reportOffMap, setReportOffMap] = useState({});
  const [rankMap, setRankMap] = useState({});
  const [unitMap, setUnitMap] = useState({});
  const [loading, setLoading] = useState(false);
  const [typeFilter, setTypeFilter] = useState(null);
  const [dateRange, setDateRange] = useState(null);
  const [stats, setStats] = useState({ total: 0, r1: 0, r2: 0, r3: 0 });
  const [offenseSummary, setOffenseSummary] = useState([]);
  const [unitSummary, setUnitSummary] = useState([]);

  const load = async () => {
    setLoading(true);
    try {
      const [rows, allOffenses, junctions, allRanks, allUnits] = await Promise.all([
        db.mps_reports.filter(r => !r.deleted_at).toArray(),
        db.offenses.toArray(),
        db.mp_report_offenses.toArray(),
        db.ranks.toArray(),
        db.units.toArray(),
      ]);
      const oMap = Object.fromEntries(allOffenses.map(o => [o.id, o.offense_name]));
      const rMap = Object.fromEntries(allRanks.map(r => [String(r.id), r.rank_name]));
      const uMap = Object.fromEntries(allUnits.map(u => [String(u.id), u.unit_name]));
      const roMap = {};
      junctions.forEach(j => {
        if (!roMap[j.mp_report_id]) roMap[j.mp_report_id] = [];
        roMap[j.mp_report_id].push(oMap[j.offense_id] || 'Unknown');
      });
      setOffenseMap(oMap);
      setReportOffMap(roMap);
      setRankMap(rMap);
      setUnitMap(uMap);
      setReports(rows);
      calcStats(rows, junctions, oMap, uMap);
    } finally {
      setLoading(false);
    }
  };

  const calcStats = (rows, junctions, oMap, uMap) => {
    setStats({
      total: rows.length,
      r1: rows.filter(r => r.report_type === '1').length,
      r2: rows.filter(r => r.report_type === '2').length,
      r3: rows.filter(r => r.report_type === '3').length,
    });

    // offense frequency
    const offCount = {};
    junctions.forEach(j => {
      const name = oMap[j.offense_id] || 'Unknown';
      offCount[name] = (offCount[name] || 0) + 1;
    });
    setOffenseSummary(
      Object.entries(offCount)
        .sort((a, b) => b[1] - a[1])
        .map(([name, count]) => ({ offense: name, count }))
    );

    // unit frequency
    const unitCount = {};
    rows.forEach(r => {
      const uName = uMap[r.unit] || r.unit || 'Unknown';
      unitCount[uName] = (unitCount[uName] || 0) + 1;
    });
    setUnitSummary(
      Object.entries(unitCount)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10)
        .map(([unit, count]) => ({ unit, count }))
    );
  };

  useEffect(() => { load(); }, []);

  // filtered display
  const displayReports = reports.filter(r => {
    if (typeFilter && r.report_type !== typeFilter) return false;
    if (dateRange) {
      const d = dayjs(r.e_date);
      if (!d.isValid()) return false;
      if (d.isBefore(dateRange[0], 'day') || d.isAfter(dateRange[1], 'day')) return false;
    }
    return true;
  });

  const reportTypeLabel = { '1': 'Traffic/Gen', '2': 'Accident', '3': 'Drug/Special' };

  const detailColumns = [
    { title: 'Report No', dataIndex: 'report_no', key: 'report_no', width: 130 },
    { title: 'Type', dataIndex: 'report_type', key: 'report_type', width: 110,
      render: t => <Tag color={{ '1':'blue','2':'orange','3':'red' }[t]}>{reportTypeLabel[t]}</Tag> },
    { title: 'Army No', dataIndex: 'army_no', key: 'army_no' },
    { title: 'Name', dataIndex: 'name', key: 'name' },
    { title: 'Rank', dataIndex: 'rank', key: 'rank', render: v => rankMap[v] || v || '—' },
    { title: 'Unit', dataIndex: 'unit', key: 'unit', render: v => unitMap[v] || v || '—' },
    { title: 'Offence(s)', key: 'offenses',
      render: (_, r) => (reportOffMap[r.id] || []).map((o, i) => <Tag key={i} color="volcano" style={{ marginBottom: 2 }}>{o}</Tag>) },
    { title: 'Date', dataIndex: 'e_date', key: 'e_date',
      render: d => d ? dayjs(d).format('DD-MM-YYYY') : '—' },
  ];

  const offenseColumns = [
    { title: 'Offense', dataIndex: 'offense', key: 'offense' },
    { title: 'Count', dataIndex: 'count', key: 'count', width: 80 },
  ];

  const unitColumns = [
    { title: 'Unit', dataIndex: 'unit', key: 'unit' },
    { title: 'Reports', dataIndex: 'count', key: 'count', width: 80 },
  ];

  return (
    <div>
      <Title level={3}><BarChartOutlined /> Analysis &amp; Reports</Title>

      {/* Summary stats */}
      <Row gutter={[16, 16]}>
        {[
          { label: 'Total Reports', value: stats.total, color: '#1677ff' },
          { label: 'Report 1 (Traffic/Gen)', value: stats.r1, color: '#52c41a' },
          { label: 'Report 2 (Accident)', value: stats.r2, color: '#fa8c16' },
          { label: 'Report 3 (Drug/Special)', value: stats.r3, color: '#f5222d' },
        ].map(s => (
          <Col key={s.label} xs={24} sm={12} md={6}>
            <Card style={{ borderTop: `4px solid ${s.color}` }}>
              <Statistic title={s.label} value={s.value} valueStyle={{ color: s.color }} />
            </Card>
          </Col>
        ))}
      </Row>

      {/* Summary tables */}
      <Row gutter={16} style={{ marginTop: 20 }}>
        <Col xs={24} md={12}>
          <Card title="Top Offenses">
            <Table rowKey="offense" dataSource={offenseSummary} columns={offenseColumns}
              size="small" pagination={false} />
          </Card>
        </Col>
        <Col xs={24} md={12}>
          <Card title="Top Units (by report count)">
            <Table rowKey="unit" dataSource={unitSummary} columns={unitColumns}
              size="small" pagination={false} />
          </Card>
        </Col>
      </Row>

      {/* Filtered detail */}
      <Card style={{ marginTop: 20 }}
        title="Detailed Report View"
        extra={<Button icon={<ReloadOutlined />} onClick={load}>Refresh</Button>}>
        <Space style={{ marginBottom: 12 }} wrap>
          <Select placeholder="Filter by type" allowClear style={{ width: 180 }}
            onChange={v => setTypeFilter(v || null)}>
            <Option value="1">Report 1 — Traffic/Gen</Option>
            <Option value="2">Report 2 — Accident</Option>
            <Option value="3">Report 3 — Drug/Special</Option>
          </Select>
          <RangePicker
            onChange={v => setDateRange(v ? [v[0], v[1]] : null)}
            placeholder={['From Date', 'To Date']}
          />
          <Text type="secondary">{displayReports.length} record(s)</Text>
        </Space>
        <Table
          rowKey="id"
          dataSource={displayReports}
          columns={detailColumns}
          loading={loading}
          size="small"
          scroll={{ x: 900 }}
          pagination={{ pageSize: 15, showTotal: t => `Total: ${t}` }}
        />
      </Card>
    </div>
  );
}
