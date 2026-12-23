import { useMemo, useState } from "react";
import { Container } from "@adminui-dev/antd-layout";
import { App, Button, Form, Input, Modal, Select, Space, Switch, Table } from "antd";
import type { ColumnsType } from "antd/es/table";
import { PlusOutlined, SearchOutlined } from "@ant-design/icons";
import { useIntl } from "react-intl";
import { PageHeader } from "@/components/PageHeader";

interface AdPlacement {
  id: string;
  nameZh: string;
  nameEn: string;
  slotZh: string;
  slotEn: string;
  impressions: number;
  clicks: number;
  spend: number;
  roas: number;
  running: boolean;
}

const INITIAL_ADS: AdPlacement[] = [
  {
    id: "AD-01",
    nameZh: "主会场首屏焦距轮播 - 冬季焕新",
    nameEn: "Homepage Hero Carousel - Winter Launch",
    slotZh: "首屏 Banner",
    slotEn: "Hero Banner",
    impressions: 482900,
    clicks: 18420,
    spend: 32400,
    roas: 5.4,
    running: true,
  },
  {
    id: "AD-02",
    nameZh: "商户中心推荐流 - 智能硬件套装",
    nameEn: "Merchant Feed - Hardware Bundle",
    slotZh: "信息流卡片",
    slotEn: "Feed Card",
    impressions: 294100,
    clicks: 8210,
    spend: 18900,
    roas: 4.1,
    running: true,
  },
  {
    id: "AD-03",
    nameZh: "搜索关键词置顶 - POS 收银机",
    nameEn: "Search Keyword Top - Enterprise POS",
    slotZh: "搜索置顶",
    slotEn: "Search Top",
    impressions: 112400,
    clicks: 6950,
    spend: 14200,
    roas: 6.2,
    running: false,
  },
];

export default function SalesAdsPage() {
  const { message } = App.useApp();
  const intl = useIntl();
  const isZh = intl.locale.startsWith("zh");
  const [rows, setRows] = useState<AdPlacement[]>(INITIAL_ADS);
  const [slotFilter, setSlotFilter] = useState<string>("all");
  const [keyword, setKeyword] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [form] = Form.useForm();

  const filtered = useMemo(() => {
    return rows.filter((item) => {
      if (slotFilter !== "all" && item.slotEn !== slotFilter) return false;
      if (keyword.trim()) {
        const q = keyword.trim().toLowerCase();
        const name = (isZh ? item.nameZh : item.nameEn).toLowerCase();
        return name.includes(q) || item.id.toLowerCase().includes(q);
      }
      return true;
    });
  }, [rows, slotFilter, keyword, isZh]);

  const toggleRunning = (id: string, running: boolean) => {
    setRows((prev) => prev.map((a) => (a.id === id ? { ...a, running } : a)));
  };

  const handleCreate = async () => {
    const values = await form.validateFields();
    const created: AdPlacement = {
      id: `AD-0${rows.length + 1}`,
      nameZh: values.name,
      nameEn: values.name,
      slotZh: values.slot === "Hero Banner" ? "首屏 Banner" : values.slot === "Feed Card" ? "信息流卡片" : "搜索置顶",
      slotEn: values.slot,
      impressions: 0,
      clicks: 0,
      spend: 0,
      roas: 0,
      running: true,
    };
    setRows((prev) => [created, ...prev]);
    setModalOpen(false);
    form.resetFields();
    message.success(intl.formatMessage({ id: "global.save" }));
  };

  const columns: ColumnsType<AdPlacement> = [
    {
      title: intl.formatMessage({ id: "ads.col.name" }),
      key: "name",
      render: (_, r) => (
        <div>
          <div style={{ fontWeight: 500 }}>{isZh ? r.nameZh : r.nameEn}</div>
          <div className="font-mono-num text-xs" style={{ opacity: 0.6 }}>{r.id}</div>
        </div>
      ),
    },
    {
      title: intl.formatMessage({ id: "ads.col.slot" }),
      key: "slot",
      width: 140,
      render: (_, r) => (isZh ? r.slotZh : r.slotEn),
    },
    {
      title: intl.formatMessage({ id: "ads.col.impressions" }),
      dataIndex: "impressions",
      align: "right",
      width: 120,
      render: (v: number) => <span className="tabular-nums">{v.toLocaleString()}</span>,
    },
    {
      title: intl.formatMessage({ id: "ads.col.clicks" }),
      dataIndex: "clicks",
      align: "right",
      width: 110,
      render: (v: number) => <span className="tabular-nums">{v.toLocaleString()}</span>,
    },
    {
      title: intl.formatMessage({ id: "ads.col.ctr" }),
      key: "ctr",
      align: "right",
      width: 90,
      render: (_, r) => (
        <span className="tabular-nums">
          {r.impressions > 0 ? ((r.clicks / r.impressions) * 100).toFixed(2) : "0.00"}%
        </span>
      ),
    },
    {
      title: intl.formatMessage({ id: "ads.col.spend" }),
      dataIndex: "spend",
      align: "right",
      width: 120,
      render: (v: number) => <span className="tabular-nums">¥{v.toLocaleString()}</span>,
    },
    {
      title: intl.formatMessage({ id: "ads.col.roas" }),
      dataIndex: "roas",
      align: "right",
      width: 90,
      render: (v: number) => <span className="tabular-nums font-medium">{v.toFixed(1)}x</span>,
    },
    {
      title: intl.formatMessage({ id: "global.status" }),
      dataIndex: "running",
      width: 130,
      render: (running: boolean, r) => (
        <Space size={8}>
          <Switch checked={running} size="small" onChange={(checked) => toggleRunning(r.id, checked)} />
          <span style={{ fontSize: "12px" }}>
            {intl.formatMessage({ id: running ? "ads.status.running" : "ads.status.paused" })}
          </span>
        </Space>
      ),
    },
  ];

  return (
    <Container mode="box">
      <PageHeader
        title={intl.formatMessage({ id: "ads.title" })}
        subtitle={intl.formatMessage({ id: "ads.subtitle" })}
        extra={
          <Button type="primary" icon={<PlusOutlined />} onClick={() => setModalOpen(true)}>
            {intl.formatMessage({ id: "ads.add" })}
          </Button>
        }
      />

      <Space wrap style={{ width: "100%", justifyContent: "space-between", marginBottom: "16px" }}>
        <Select
          value={slotFilter}
          onChange={setSlotFilter}
          style={{ width: "180px" }}
          options={[
            { label: `${intl.formatMessage({ id: "ads.col.slot" })}: ${intl.formatMessage({ id: "global.all" })}`, value: "all" },
            { label: isZh ? "首屏 Banner" : "Hero Banner", value: "Hero Banner" },
            { label: isZh ? "信息流卡片" : "Feed Card", value: "Feed Card" },
            { label: isZh ? "搜索置顶" : "Search Top", value: "Search Top" },
          ]}
        />
        <Input
          allowClear
          prefix={<SearchOutlined />}
          placeholder={intl.formatMessage({ id: "global.search" })}
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          style={{ width: "260px" }}
        />
      </Space>

      <Table<AdPlacement>
        rowKey="id"
        size="middle"
        columns={columns}
        dataSource={filtered}
        scroll={{ x: 960 }}
        pagination={{ pageSize: 8 }}
      />

      <Modal
        open={modalOpen}
        title={intl.formatMessage({ id: "ads.add" })}
        onCancel={() => setModalOpen(false)}
        onOk={handleCreate}
      >
        <Form form={form} layout="vertical" initialValues={{ slot: "Hero Banner" }}>
          <Form.Item name="name" label={intl.formatMessage({ id: "ads.col.name" })} rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="slot" label={intl.formatMessage({ id: "ads.col.slot" })} rules={[{ required: true }]}>
            <Select
              options={[
                { label: isZh ? "首屏 Banner" : "Hero Banner", value: "Hero Banner" },
                { label: isZh ? "信息流卡片" : "Feed Card", value: "Feed Card" },
                { label: isZh ? "搜索置顶" : "Search Top", value: "Search Top" },
              ]}
            />
          </Form.Item>
        </Form>
      </Modal>
    </Container>
  );
}
