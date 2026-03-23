import React, { useState, useEffect } from 'react';
import {
  Form, Input, Select, Button, Card, Typography, Row, Col,
  Divider, message, Space, Tag
} from 'antd';
import { PlusOutlined, MinusCircleOutlined, PrinterOutlined, SaveOutlined } from '@ant-design/icons';
import { useNavigate, useParams } from 'react-router-dom';
import { db } from '../../db/database';
import dayjs from 'dayjs';

const { Title, Text } = Typography;
const { Option, OptGroup } = Select;
const { TextArea } = Input;

export default function Report1Form() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  // Master data
  const [ranks, setRanks] = useState([]);
  const [units, setUnits] = useState([]);
  const [brigades, setBrigades] = useState([]);
  const [divisions, setDivisions] = useState([]);
  const [corps, setCorps] = useState([]);
  const [commandAreas, setCommandAreas] = useState([]);
  const [makeTypes, setMakeTypes] = useState([]);
  const [offenses, setOffenses] = useState([]);
  const [installation, setInstallation] = useState(null);

  useEffect(() => {
    async function loadAll() {
      const [rks, uts, bdes, divs, cps, cas, mts, offs, installs] = await Promise.all([
        db.ranks.filter(r => !r.deleted_at).toArray(),
        db.units.filter(r => !r.deleted_at).toArray(),
        db.brigades.filter(r => !r.deleted_at).toArray(),
        db.divisions.filter(r => !r.deleted_at).toArray(),
        db.corps_sub_areas.filter(r => !r.deleted_at).toArray(),
        db.command_areas.filter(r => !r.deleted_at).toArray(),
        db.make_types.filter(r => !r.deleted_at).toArray(),
        db.offenses.filter(r => !r.deleted_at).toArray(),
        db.installations.filter(r => !r.deleted_at).toArray(),
      ]);
      setRanks(rks); setUnits(uts); setBrigades(bdes); setDivisions(divs);
      setCorps(cps); setCommandAreas(cas); setMakeTypes(mts); setOffenses(offs);
      if (installs.length > 0) setInstallation(installs[0]);
    }

    async function calcReportNo() {
      const count = await db.mps_reports.filter(r => r.report_type === '1').count();
      form.setFieldValue('report_no', `MP-1-${String(count + 1).padStart(4, '0')}`);
      form.setFieldValue('e_date', dayjs().format('YYYY-MM-DD'));
      form.setFieldValue('e_time', dayjs().format('HH:mm'));
      form.setFieldValue('e_totime', dayjs().format('HH:mm'));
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
      const payload = { ...values, report_type: '1', status: 1 };
      delete payload.offense_ids;

      let reportId;
      if (isEdit) {
        await db.mps_reports.update(Number(id), { ...payload, updated_at: new Date().toISOString() });
        reportId = Number(id);
        // refresh offenses
        const existing = await db.mp_report_offenses.where('mp_report_id').equals(reportId).toArray();
        await Promise.all(existing.map(e => db.mp_report_offenses.delete(e.id)));
      } else {
        reportId = await db.mps_reports.add({ ...payload, created_at: new Date().toISOString() });
      }
      await Promise.all(offenseIds.map(oid => db.mp_report_offenses.add({ mp_report_id: reportId, offense_id: oid })));
      message.success('Report saved successfully');
      navigate('/reports/report1/list');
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
        {corps.map(c => <Option key={`corps-${c.id}`} value={`Corps-${c.corps_sub_area_name}`}>{c.corps_sub_area_name}</Option>)}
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
        <div style={{ textAlign: 'right', fontSize: 12 }}><Text>IAFP-1479</Text></div>
        <Title level={4} style={{ margin: '4px 0' }}>MILITARY POLICE REPORT<br />(GEN AND TRAFFIC OFFENCE)</Title>
      </div>

      <Form form={form} layout="vertical" onFinish={onFinish}>

        {/* Section 1 – Report No */}
        <Divider orientation="left">1. Report No</Divider>
        <Row gutter={16}>
          <Col xs={24} md={6}><Form.Item name="report_no" label="Report No" rules={[{ required: true }]}><Input /></Form.Item></Col>
        </Row>

        {/* Section 2 – Driver / Offender */}
        <Divider orientation="left">2. Particulars of Driver / Offender</Divider>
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
            <Form.Item name="bde_id" label="Brigade">
              <Select placeholder="Select Bde" allowClear showSearch filterOption={(i, o) => o.children.toLowerCase().includes(i.toLowerCase())}>
                {brigades.map(b => <Option key={b.id} value={String(b.id)}>{b.brigade_name}</Option>)}
              </Select>
            </Form.Item>
          </Col>
          <Col xs={24} md={8}>
            <Form.Item name="div_id" label="Div / Sub Area">
              <Select placeholder="Select Div" allowClear showSearch filterOption={(i, o) => o.children.toLowerCase().includes(i.toLowerCase())}>
                {divisions.map(d => <Option key={d.id} value={String(d.id)}>{d.division_name}</Option>)}
              </Select>
            </Form.Item>
          </Col>
        </Row>
        <Row gutter={16}>
          <Col xs={24} md={8}>
            <Form.Item name="corps_id" label="Corps / Area">
              <Select placeholder="Select Corps" allowClear showSearch filterOption={(i, o) => o.children.toLowerCase().includes(i.toLowerCase())}>
                {corps.map(c => <Option key={c.id} value={String(c.id)}>{c.corps_sub_area_name}</Option>)}
              </Select>
            </Form.Item>
          </Col>
          <Col xs={24} md={8}>
            <Form.Item name="command_id" label="Command">
              <Select placeholder="Select Command" allowClear showSearch filterOption={(i, o) => o.children.toLowerCase().includes(i.toLowerCase())}>
                {commandAreas.map(c => <Option key={c.id} value={String(c.id)}>{c.command_area_name}</Option>)}
              </Select>
            </Form.Item>
          </Col>
          <Col xs={24} md={8}><Form.Item name="address" label="Address"><Input /></Form.Item></Col>
        </Row>

        {/* Vehicle */}
        <Row gutter={16}>
          <Col xs={24} md={6}><Form.Item name="army_vechicale_no" label="Vehicle BA No"><Input /></Form.Item></Col>
          <Col xs={24} md={6}>
            <Form.Item name="make_type" label="Make & Type">
              <Select placeholder="Select" allowClear showSearch filterOption={(i, o) => o.children.toLowerCase().includes(i.toLowerCase())}>
                {makeTypes.map(m => <Option key={m.id} value={String(m.id)}>{m.make_type}</Option>)}
              </Select>
            </Form.Item>
          </Col>
          <Col xs={24} md={6}><Form.Item name="tac_no" label="Tac No"><Input /></Form.Item></Col>
        </Row>
        <Row gutter={16}>
          <Col xs={24} md={6}><Form.Item name="civil_vechicale_reg_no" label="Civil Veh Reg No"><Input /></Form.Item></Col>
          <Col xs={24} md={6}>
            <Form.Item name="civil_make_type" label="Civil Make & Type">
              <Select placeholder="Select" allowClear showSearch filterOption={(i, o) => o.children.toLowerCase().includes(i.toLowerCase())}>
                {makeTypes.map(m => <Option key={m.id} value={String(m.id)}>{m.make_type}</Option>)}
              </Select>
            </Form.Item>
          </Col>
          <Col xs={24} md={6}><Form.Item name="civil_color" label="Civil Veh Color"><Input /></Form.Item></Col>
        </Row>

        {/* Co-Driver */}
        <Divider orientation="left">Co-Driver</Divider>
        <Row gutter={16}>
          <Col xs={24} md={6}><Form.Item name="co_army_no" label="Army No"><Input /></Form.Item></Col>
          <Col xs={24} md={6}>
            <Form.Item name="co_rank" label="Rank">
              <Select placeholder="Select rank" allowClear showSearch filterOption={(i, o) => o.children.toLowerCase().includes(i.toLowerCase())}>
                {ranks.map(r => <Option key={r.id} value={String(r.id)}>{r.rank_name}</Option>)}
              </Select>
            </Form.Item>
          </Col>
          <Col xs={24} md={12}><Form.Item name="co_name" label="Name"><Input /></Form.Item></Col>
        </Row>
        <Row gutter={16}>
          <Col xs={24} md={8}>
            <Form.Item name="co_unit" label="Unit">
              <Select placeholder="Select unit" allowClear showSearch filterOption={(i, o) => o.children.toLowerCase().includes(i.toLowerCase())}>
                {units.map(u => <Option key={u.id} value={String(u.id)}>{u.unit_name}</Option>)}
              </Select>
            </Form.Item>
          </Col>
          <Col xs={24} md={8}>
            <Form.Item name="co_fmn" label="Formation">
              <Select placeholder="Select" allowClear showSearch filterOption={(i, o) => o.children.toLowerCase().includes(i.toLowerCase())}>
                {fmnOptions}
              </Select>
            </Form.Item>
          </Col>
          <Col xs={24} md={8}><Form.Item name="co_address" label="Address"><Input /></Form.Item></Col>
        </Row>

        {/* Section 3 – Evidence / Occurrence */}
        <Divider orientation="left">3. Statement of Evidence / Occurrence</Divider>
        <Row gutter={16}>
          <Col xs={24} md={6}><Form.Item name="e_date" label="Main Tarikh (Date)"><Input type="date" /></Form.Item></Col>
          <Col xs={24} md={6}><Form.Item name="e_time" label="Ko (Time From)"><Input type="time" /></Form.Item></Col>
          <Col xs={24} md={6}><Form.Item name="e_totime" label="Baje Se (Time To)"><Input type="time" /></Form.Item></Col>
          <Col xs={24} md={6}>
            <Form.Item name="e_evidence_rank" label="Rank">
              <Select placeholder="Select rank" allowClear showSearch filterOption={(i, o) => o.children.toLowerCase().includes(i.toLowerCase())}>
                {ranks.map(r => <Option key={r.id} value={String(r.id)}>{r.rank_name}</Option>)}
              </Select>
            </Form.Item>
          </Col>
        </Row>
        <Row gutter={16}>
          <Col xs={24} md={8}><Form.Item name="e_name" label="Name"><Input /></Form.Item></Col>
          <Col xs={24} md={8}><Form.Item name="e_station" label="Station"><Input /></Form.Item></Col>
          <Col xs={24} md={8}><Form.Item name="e_place" label="Place"><Input /></Form.Item></Col>
        </Row>
        <Row gutter={16}>
          <Col xs={24} md={8}><Form.Item name="e_main" label="Main"><Input /></Form.Item></Col>
          <Col xs={24} md={8}><Form.Item name="e_time" label="Duty Time"><Input type="time" /></Form.Item></Col>
          <Col xs={24} md={8}>
            <Form.Item name="e_unit" label="Unit">
              <Select placeholder="Select unit" allowClear showSearch filterOption={(i, o) => o.children.toLowerCase().includes(i.toLowerCase())}>
                {units.map(u => <Option key={u.id} value={String(u.id)}>{u.unit_name}</Option>)}
              </Select>
            </Form.Item>
          </Col>
        </Row>
        <Row gutter={16}>
          <Col xs={24}>
            <Form.Item name="e_brief_case" label="Brief of Case">
              <TextArea rows={4} />
            </Form.Item>
          </Col>
        </Row>

        {/* Section 4 – Offenses */}
        <Divider orientation="left">4. Offence Committed / Orders Contravened</Divider>
        <Row gutter={16}>
          <Col xs={24} md={16}>
            <Form.Item name="offense_ids" label="Select Offence(s)">
              <Select mode="multiple" placeholder="Select offenses" allowClear showSearch
                filterOption={(i, o) => o.children.toLowerCase().includes(i.toLowerCase())}>
                {offenses.map(o => <Option key={o.id} value={o.id}>{o.offense_name}</Option>)}
              </Select>
            </Form.Item>
          </Col>
        </Row>

        {/* Section 5 – Action Taken */}
        <Divider orientation="left">6. Action Taken</Divider>
        <Row gutter={16}>
          <Col xs={24}>
            <Form.Item name="e_action_taken" label="Action Taken">
              <TextArea rows={4} />
            </Form.Item>
          </Col>
        </Row>

        {/* Section 6 – Witness */}
        <Divider orientation="left">7. Witness</Divider>
        <Row gutter={16}>
          <Col xs={24} md={12}>
            <Card size="small" title="Signature of Witness">
              <Form.Item name="w_army_no" label="Army No"><Input /></Form.Item>
              <Form.Item name="w_evidence_rank" label="Rank">
                <Select placeholder="Select rank" allowClear showSearch filterOption={(i, o) => o.children.toLowerCase().includes(i.toLowerCase())}>
                  {ranks.map(r => <Option key={r.id} value={String(r.id)}>{r.rank_name}</Option>)}
                </Select>
              </Form.Item>
              <Form.Item name="w_name" label="Name"><Input /></Form.Item>
              <Form.Item name="w_unit" label="Unit">
                <Select placeholder="Select unit" allowClear showSearch filterOption={(i, o) => o.children.toLowerCase().includes(i.toLowerCase())}>
                  {units.map(u => <Option key={u.id} value={String(u.id)}>{u.unit_name}</Option>)}
                </Select>
              </Form.Item>
            </Card>
          </Col>
          <Col xs={24} md={12}>
            <Card size="small" title="Signature of MP NCO / JCO">
              <Form.Item name="c_army_no" label="Army No"><Input /></Form.Item>
              <Form.Item name="c_rank" label="Rank">
                <Select placeholder="Select rank" allowClear showSearch filterOption={(i, o) => o.children.toLowerCase().includes(i.toLowerCase())}>
                  {ranks.map(r => <Option key={r.id} value={String(r.id)}>{r.rank_name}</Option>)}
                </Select>
              </Form.Item>
              <Form.Item name="c_name" label="Name"><Input /></Form.Item>
              <Form.Item name="c_unit" label="Unit">
                <Select placeholder="Select unit" allowClear showSearch filterOption={(i, o) => o.children.toLowerCase().includes(i.toLowerCase())}>
                  {units.map(u => <Option key={u.id} value={String(u.id)}>{u.unit_name}</Option>)}
                </Select>
              </Form.Item>
            </Card>
          </Col>
        </Row>

        {/* Section 7 – CO Remark */}
        <Divider orientation="left">8. Remark of CO Provost Unit</Divider>
        <Row gutter={16}>
          <Col xs={24}>
            <Form.Item name="e_remarks" label="Remarks">
              <TextArea rows={4} />
            </Form.Item>
          </Col>
        </Row>

        <Form.Item style={{ marginTop: 16 }}>
          <Space>
            <Button type="primary" htmlType="submit" icon={<SaveOutlined />} loading={loading}>
              {isEdit ? 'Update Report' : 'Save Report'}
            </Button>
            <Button onClick={() => window.print()} icon={<PrinterOutlined />}>Print</Button>
            <Button onClick={() => navigate('/reports/report1/list')}>Cancel</Button>
          </Space>
        </Form.Item>
      </Form>
    </Card>
  );
}
