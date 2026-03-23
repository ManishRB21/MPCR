import React, { useState, useEffect } from 'react';
import {
  Form, Input, Select, Button, Card, Typography, Row, Col,
  Divider, message, Space
} from 'antd';
import { SaveOutlined, PrinterOutlined } from '@ant-design/icons';
import { useNavigate, useParams } from 'react-router-dom';
import { db } from '../../db/database';
import dayjs from 'dayjs';

const { Title, Text } = Typography;
const { Option, OptGroup } = Select;
const { TextArea } = Input;

export default function Report2Form() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [ranks, setRanks] = useState([]);
  const [units, setUnits] = useState([]);
  const [brigades, setBrigades] = useState([]);
  const [divisions, setDivisions] = useState([]);
  const [corps, setCorps] = useState([]);
  const [commandAreas, setCommandAreas] = useState([]);
  const [makeTypes, setMakeTypes] = useState([]);
  const [offenses, setOffenses] = useState([]);

  useEffect(() => {
    async function loadAll() {
      const [rks, uts, bdes, divs, cps, cas, mts, offs] = await Promise.all([
        db.ranks.filter(r => !r.deleted_at).toArray(),
        db.units.filter(r => !r.deleted_at).toArray(),
        db.brigades.filter(r => !r.deleted_at).toArray(),
        db.divisions.filter(r => !r.deleted_at).toArray(),
        db.corps_sub_areas.filter(r => !r.deleted_at).toArray(),
        db.command_areas.filter(r => !r.deleted_at).toArray(),
        db.make_types.filter(r => !r.deleted_at).toArray(),
        db.offenses.filter(r => !r.deleted_at).toArray(),
      ]);
      setRanks(rks); setUnits(uts); setBrigades(bdes); setDivisions(divs);
      setCorps(cps); setCommandAreas(cas); setMakeTypes(mts); setOffenses(offs);
    }
    async function calcReportNo() {
      const count = await db.mps_reports.filter(r => r.report_type === '2').count();
      form.setFieldValue('report_no', `MP-2-${String(count + 1).padStart(4, '0')}`);
      form.setFieldValue('e_date', dayjs().format('YYYY-MM-DD'));
      form.setFieldValue('e_t_time', dayjs().format('HH:mm'));
    }
    loadAll();
    if (!isEdit) calcReportNo();
    if (isEdit) {
      db.mps_reports.get(Number(id)).then(async r => {
        if (!r) return;
        form.setFieldsValue(r);
        const offRecs = await db.mp_report_offenses.where('mp_report_id').equals(Number(id)).toArray();
        form.setFieldValue('offense_ids', offRecs.map(o => o.offense_id));
      });
    }
  }, [id]);

  const onFinish = async (values) => {
    setLoading(true);
    try {
      const offenseIds = values.offense_ids || [];
      const payload = { ...values, report_type: '2', status: 1 };
      delete payload.offense_ids;
      let reportId;
      if (isEdit) {
        await db.mps_reports.update(Number(id), { ...payload, updated_at: new Date().toISOString() });
        reportId = Number(id);
        const existing = await db.mp_report_offenses.where('mp_report_id').equals(reportId).toArray();
        await Promise.all(existing.map(e => db.mp_report_offenses.delete(e.id)));
      } else {
        reportId = await db.mps_reports.add({ ...payload, created_at: new Date().toISOString() });
      }
      await Promise.all(offenseIds.map(oid => db.mp_report_offenses.add({ mp_report_id: reportId, offense_id: oid })));
      message.success('Report 2 saved');
      navigate('/reports/report2/list');
    } catch (e) {
      message.error('Save failed: ' + e.message);
    } finally {
      setLoading(false);
    }
  };

  const fmnOptions = (
    <>
      <OptGroup label="Command / Area">
        {commandAreas.map(c => <Option key={`cmd-${c.id}`} value={`Command-${c.command_area_name}`}>{c.command_area_name}</Option>)}
      </OptGroup>
      <OptGroup label="Corps / Sub Area">
        {corps.map(c => <Option key={`cps-${c.id}`} value={`Corps-${c.corps_sub_area_name}`}>{c.corps_sub_area_name}</Option>)}
      </OptGroup>
      <OptGroup label="Division">
        {divisions.map(d => <Option key={`div-${d.id}`} value={`Division-${d.division_name}`}>{d.division_name}</Option>)}
      </OptGroup>
      <OptGroup label="Brigade">
        {brigades.map(b => <Option key={`bde-${b.id}`} value={`Brigade-${b.brigade_name}`}>{b.brigade_name}</Option>)}
      </OptGroup>
    </>
  );

  return (
    <Card>
      <div style={{ textAlign: 'center', marginBottom: 8 }}>
        <Text strong style={{ fontSize: 13 }}>RESTRICTED</Text>
        <div style={{ textAlign: 'right', fontSize: 12 }}><Text>IAFP-1479 (Revision)</Text></div>
        <Title level={4} style={{ margin: '4px 0' }}>MP OCCURRENCE &amp; INVESTIGATION REPORT</Title>
      </div>

      <Form form={form} layout="vertical" onFinish={onFinish}>

        <Divider orientation="left">1. Report Details</Divider>
        <Row gutter={16}>
          <Col xs={24} md={6}><Form.Item name="report_no" label="Report No" rules={[{ required: true }]}><Input /></Form.Item></Col>
          <Col xs={24} md={8}>
            <Form.Item name="command" label="Command">
              <Select placeholder="Select" allowClear showSearch filterOption={(i, o) => o.children.toLowerCase().includes(i.toLowerCase())}>
                {commandAreas.map(c => <Option key={c.id} value={c.command_area_name}>{c.command_area_name}</Option>)}
              </Select>
            </Form.Item>
          </Col>
          <Col xs={24} md={6}><Form.Item name="fir_no" label="FIR No"><Input /></Form.Item></Col>
        </Row>

        <Divider orientation="left">2. MP Details (Offender)</Divider>
        <Row gutter={16}>
          <Col xs={24} md={6}><Form.Item name="army_no" label="Army No"><Input /></Form.Item></Col>
          <Col xs={24} md={6}>
            <Form.Item name="rank" label="Rank">
              <Select placeholder="Select rank" allowClear showSearch filterOption={(i, o) => o.children.toLowerCase().includes(i.toLowerCase())}>
                {ranks.map(r => <Option key={r.id} value={String(r.id)}>{r.rank_name}</Option>)}
              </Select>
            </Form.Item>
          </Col>
          <Col xs={24} md={12}><Form.Item name="name" label="Name"><Input /></Form.Item></Col>
        </Row>
        <Row gutter={16}>
          <Col xs={24} md={8}>
            <Form.Item name="unit" label="Unit">
              <Select placeholder="Select unit" allowClear showSearch filterOption={(i, o) => o.children.toLowerCase().includes(i.toLowerCase())}>
                {units.map(u => <Option key={u.id} value={String(u.id)}>{u.unit_name}</Option>)}
              </Select>
            </Form.Item>
          </Col>
          <Col xs={24} md={8}>
            <Form.Item name="formation" label="Formation">
              <Select placeholder="Select" allowClear showSearch filterOption={(i, o) => o.children.toLowerCase().includes(i.toLowerCase())}>
                {fmnOptions}
              </Select>
            </Form.Item>
          </Col>
          <Col xs={24} md={8}><Form.Item name="address" label="Address"><Input /></Form.Item></Col>
        </Row>
        <Row gutter={16}>
          <Col xs={24} md={6}><Form.Item name="identity_card_no" label="Identity Card No"><Input /></Form.Item></Col>
          <Col xs={24} md={6}><Form.Item name="phone_no" label="Phone No"><Input /></Form.Item></Col>
        </Row>

        <Divider orientation="left">3. Occurrence / Offence</Divider>
        <Row gutter={16}>
          <Col xs={24} md={16}>
            <Form.Item name="offense_ids" label="Offence(s)">
              <Select mode="multiple" placeholder="Select offenses" allowClear showSearch filterOption={(i, o) => o.children.toLowerCase().includes(i.toLowerCase())}>
                {offenses.map(o => <Option key={o.id} value={o.id}>{o.offense_name}</Option>)}
              </Select>
            </Form.Item>
          </Col>
        </Row>
        <Row gutter={16}>
          <Col xs={24} md={6}><Form.Item name="e_date" label="Date of Occurrence"><Input type="date" /></Form.Item></Col>
          <Col xs={24} md={6}><Form.Item name="e_t_time" label="Time"><Input type="time" /></Form.Item></Col>
          <Col xs={24} md={6}><Form.Item name="e_place" label="Place"><Input /></Form.Item></Col>
          <Col xs={24} md={6}><Form.Item name="e_station" label="Station"><Input /></Form.Item></Col>
        </Row>
        <Row gutter={16}>
          <Col xs={24}><Form.Item name="e_brief_case" label="Brief of Case"><TextArea rows={5} /></Form.Item></Col>
        </Row>

        <Divider orientation="left">Vehicle Details</Divider>
        <Row gutter={16}>
          <Col xs={24} md={6}><Form.Item name="army_vechicale_no" label="Army Veh No"><Input /></Form.Item></Col>
          <Col xs={24} md={6}>
            <Form.Item name="make_type" label="Make & Type">
              <Select placeholder="Select" allowClear showSearch filterOption={(i, o) => o.children.toLowerCase().includes(i.toLowerCase())}>
                {makeTypes.map(m => <Option key={m.id} value={String(m.id)}>{m.make_type}</Option>)}
              </Select>
            </Form.Item>
          </Col>
          <Col xs={24} md={6}><Form.Item name="tac_no" label="Tac No"><Input /></Form.Item></Col>
          <Col xs={24} md={6}><Form.Item name="speed" label="Speed"><Input /></Form.Item></Col>
        </Row>
        <Row gutter={16}>
          <Col xs={24} md={6}><Form.Item name="civil_vechicale_reg_no" label="Civil Veh Reg No"><Input /></Form.Item></Col>
          <Col xs={24} md={6}><Form.Item name="civil_color" label="Civil Veh Color"><Input /></Form.Item></Col>
        </Row>

        <Divider orientation="left">4. Statement of Evidence</Divider>
        <Row gutter={16}>
          <Col xs={24} md={6}><Form.Item name="e_sr_no" label="Sr No"><Input /></Form.Item></Col>
          <Col xs={24} md={6}><Form.Item name="e_todate" label="To Date"><Input type="date" /></Form.Item></Col>
          <Col xs={24} md={6}><Form.Item name="e_totime" label="Time To"><Input type="time" /></Form.Item></Col>
        </Row>
        <Row gutter={16}>
          <Col xs={24} md={6}><Form.Item name="e_army_no" label="Army No"><Input /></Form.Item></Col>
          <Col xs={24} md={6}>
            <Form.Item name="e_evidence_rank" label="Rank">
              <Select placeholder="Select rank" allowClear showSearch filterOption={(i, o) => o.children.toLowerCase().includes(i.toLowerCase())}>
                {ranks.map(r => <Option key={r.id} value={String(r.id)}>{r.rank_name}</Option>)}
              </Select>
            </Form.Item>
          </Col>
          <Col xs={24} md={12}><Form.Item name="e_name" label="Name"><Input /></Form.Item></Col>
        </Row>
        <Row gutter={16}>
          <Col xs={24} md={6}><Form.Item name="e_identity_card_no" label="ID Card No"><Input /></Form.Item></Col>
          <Col xs={24} md={6}><Form.Item name="e_phone_no" label="Phone"><Input /></Form.Item></Col>
          <Col xs={24} md={6}><Form.Item name="e_unit" label="Unit"><Input /></Form.Item></Col>
          <Col xs={24} md={6}><Form.Item name="e_address" label="Address"><Input /></Form.Item></Col>
        </Row>
        <Row gutter={16}>
          <Col xs={24}><Form.Item name="e_items" label="Items / Evidence Seized"><TextArea rows={3} /></Form.Item></Col>
          <Col xs={24}><Form.Item name="e_restricted" label="Restricted Information"><TextArea rows={3} /></Form.Item></Col>
        </Row>

        <Divider orientation="left">5. Statement of Witness</Divider>
        <Row gutter={16}>
          <Col xs={24} md={6}><Form.Item name="w_sr_no" label="Sr No"><Input /></Form.Item></Col>
          <Col xs={24} md={6}><Form.Item name="w_date" label="Date"><Input type="date" /></Form.Item></Col>
          <Col xs={24} md={6}><Form.Item name="w_t_time" label="Time From"><Input type="time" /></Form.Item></Col>
          <Col xs={24} md={6}><Form.Item name="w_totime" label="Time To"><Input type="time" /></Form.Item></Col>
        </Row>
        <Row gutter={16}>
          <Col xs={24} md={6}><Form.Item name="w_army_no" label="Army No"><Input /></Form.Item></Col>
          <Col xs={24} md={6}>
            <Form.Item name="w_evidence_rank" label="Rank">
              <Select placeholder="Select rank" allowClear showSearch filterOption={(i, o) => o.children.toLowerCase().includes(i.toLowerCase())}>
                {ranks.map(r => <Option key={r.id} value={String(r.id)}>{r.rank_name}</Option>)}
              </Select>
            </Form.Item>
          </Col>
          <Col xs={24} md={12}><Form.Item name="w_name" label="Name"><Input /></Form.Item></Col>
        </Row>
        <Row gutter={16}>
          <Col xs={24} md={6}><Form.Item name="w_identity_card_no" label="ID Card No"><Input /></Form.Item></Col>
          <Col xs={24} md={6}><Form.Item name="w_phone_no" label="Phone"><Input /></Form.Item></Col>
          <Col xs={24} md={6}><Form.Item name="w_unit" label="Unit"><Input /></Form.Item></Col>
          <Col xs={24} md={6}><Form.Item name="w_address" label="Address"><Input /></Form.Item></Col>
        </Row>
        <Row gutter={16}>
          <Col xs={24}><Form.Item name="w_brief_case" label="Brief of Case"><TextArea rows={4} /></Form.Item></Col>
        </Row>

        <Divider orientation="left">6. Action Taken / Findings</Divider>
        <Row gutter={16}>
          <Col xs={24} md={6}><Form.Item name="e_finding" label="Finding"><Input /></Form.Item></Col>
          <Col xs={24}><Form.Item name="e_action_taken" label="Action Taken"><TextArea rows={4} /></Form.Item></Col>
          <Col xs={24}><Form.Item name="e_remarks" label="Remarks"><TextArea rows={3} /></Form.Item></Col>
        </Row>

        <Form.Item style={{ marginTop: 16 }}>
          <Space>
            <Button type="primary" htmlType="submit" icon={<SaveOutlined />} loading={loading}>
              {isEdit ? 'Update Report' : 'Save Report'}
            </Button>
            <Button onClick={() => window.print()} icon={<PrinterOutlined />}>Print</Button>
            <Button onClick={() => navigate('/reports/report2/list')}>Cancel</Button>
          </Space>
        </Form.Item>
      </Form>
    </Card>
  );
}
