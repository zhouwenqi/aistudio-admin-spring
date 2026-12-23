import { useMemo, useState } from "react";
import { Container } from "@adminui-dev/antd-layout";
import { App, Button, Form, Input, Modal, Segmented, Space, Table, Tag } from "antd";
import type { ColumnsType } from "antd/es/table";
import { PlusOutlined, SearchOutlined } from "@ant-design/icons";
import { useIntl } from "react-intl";
import { PageHeader } from "@/components/PageHeader";

type CampaignStatus = "active" | "scheduled" | "ended";

interface CampaignItem {
  id: string;
  nameZh: string;
  nameEn: string;
  typeZh: string;
  typeEn: string;
  window: string;
  participants: number;
  gmv: number;
  roi: string;
  status: CampaignStatus;
}

const INITIAL_CAMPAIGNS: CampaignItem[] = [
  {
    id: "CMP-2026-W1",
    nameZh: "2026 冬季硬件焕新大促",
    nameEn: "Winter 2026 Hardware Upgrade Sale",
    typeZh: "满减折扣",
    typeEn: "Tiered Discount",
    window: "2026-12-01 ~ 2026-12-15",
    participants: 14820,
    gmv: 894200,
    roi: "4.6x",
    status: "active",
  },
  {
    id: "CMP-2026-W2",
    nameZh: "双十二老客户续费返现周",
    nameEn: "12.12 Renewal Cashback Week",
    typeZh: "会员专享",
    typeEn: "VIP Rebate",
    window: "2026-12-10 ~ 2026-12-18",
    participants: 3200,
    gmv: 215000,
    roi: "5.2x",
    status: "scheduled",
  },
  {
    id: "CMP-2026-N1",
    nameZh: "11 月企业采购节秒杀专场",
    nameEn: "November B2B Flash Deal",
    typeZh: "限时秒杀",
    typeEn: "Flash Sale",
    window: "2026-11-11 ~ 2026-11-18",
    participants: 21490,
    gmv: 1320500,
    roi: "3.9x",
    status: "ended",
  },
];

export default function SalesCampaignsPage() {
  const { message } = App.useApp();
  const intl = useIntl();
  const isZh = intl.locale.startsWith("zh");
  const [rows, setRows] = useState<CampaignItem[]>(INITIAL_CAMPAIGNS);
  const [status, setStatus] = useState<string>("all");
  const [keyword, setKeyword] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [form] = Form.useForm();

  const filtered = useMemo(() => {
    return rows.filter((item) => {
      if (status !== "all" && item.status !== status) return false;
      if (keyword.trim()) {
        const q = keyword.trim().toLowerCase();
        const name = (isZh ? item.nameZh : item.nameEn).toLowerCase();
        return name.includes(q) || item.id.toLowerCase().includes(q);
      }
      return true;
    });
  }, [rows, status, keyword, isZh]);

  const handleCreate = async () => {
    const values = await form.validateFields();
    const created: CampaignItem = {
      id: `CMP-${Math.floor(2026 + Math.random() * 90)}`,
      nameZh: values.name,
      nameEn: values.name,
      typeZh: values.type,
      typeEn: values.type,
      window: values.window,
      participants: 0,
      gmv: 0,
      roi: "—",
      status: "scheduled",
    };
    setRows((prev) => [created, ...prev]);
    setModalOpen(false);
    form.resetFields();
    message.success(intl.formatMessage({ id: "global.save" }));
  };

  const toggleStatus = (id: string) => {
    setRows((prev) =>
      prev.map((c) => {
        if (c.id !== id) return c;
        return { ...c, status: c.status === "active" ? "ended" : "active" };
      })
    );
  };

  const columns: ColumnsType<CampaignItem> = [
    {
      title: intl.formatMessage({ id: "campaigns.col.name" }),
      key: "name",
      render: (_, r) => (
        <div>
          <div style={{ fontWeight: 500 }}>{isZh ? r.nameZh : r.nameEn}</div>
          <div className="font-mono-num text-xs" style={{ opacity: 0.6 }}>{r.id}</div>
        </div>
      ),
    },
    {
      title: intl.formatMessage({ id: "campaigns.col.type" }),
      key: "type",
      width: 140,
      render: (_, r) => (isZh ? r.typeZh : r.typeEn),
    },
    {
      title: intl.formatMessage({ id: "campaigns.col.window" }),
      dataIndex: "window",
      width: 210,
      render: (v: string) => <span className="tabular-nums text-xs">{v}</span>,
    },
    {
      title: intl.formatMessage({ id: "campaigns.col.participants" }),
      dataIndex: "participants",
      align: "right",
      width: 120,
      render: (v: number) => <span className="tabular-nums">{v.toLocaleString()}</span>,
    },
    {
      title: intl.formatMessage({ id: "campaigns.col.gmv" }),
      dataIndex: "gmv",
      align: "right",
      width: 130,
      render: (v: number) => <span className="tabular-nums font-medium">¥{v.toLocaleString()}</span>,
    },
    {
      title: intl.formatMessage({ id: "campaigns.col.roi" }),
      dataIndex: "roi",
      align: "right",
      width: 100,
      render: (v: string) => <span className="tabular-nums">{v}</span>,
    },
    {
      title: intl.formatMessage({ id: "global.status" }),
      dataIndex: "status",
      width: 110,
      render: (st: CampaignStatus) => (
        <Tag color={st === "active" ? "red" : st === "scheduled" ? "blue" : "default"}>
          {intl.formatMessage({ id: `campaigns.status.${st}` })}
        </Tag>
      ),
    },
    {
      title: intl.formatMessage({ id: "global.actions" }),
      key: "actions",
      width: 120,
      render: (_, r) => (
        <Button size="small" type="link" onClick={() => toggleStatus(r.id)}>
          {r.status === "active"
            ? isZh
              ? "结束"
              : "End"
            : isZh
              ? "上线"
              : "Launch"}
        </Button>
      ),
    },
  ];

  return (
    <Container mode="box">
      <PageHeader
        title={intl.formatMessage({ id: "campaigns.title" })}
        subtitle={intl.formatMessage({ id: "campaigns.subtitle" })}
        extra={
          <Button type="primary" icon={<PlusOutlined />} onClick={() => setModalOpen(true)}>
            {intl.formatMessage({ id: "campaigns.add" })}
          </Button>
        }
      />

      <Space wrap style={{ width: "100%", justifyContent: "space-between", marginBottom: "16px" }}>
        <Segmented
          value={status}
          onChange={(v) => setStatus(String(v))}
          options={[
            { label: intl.formatMessage({ id: "global.all" }), value: "all" },
            { label: intl.formatMessage({ id: "campaigns.status.active" }), value: "active" },
            { label: intl.formatMessage({ id: "campaigns.status.scheduled" }), value: "scheduled" },
            { label: intl.formatMessage({ id: "campaigns.status.ended" }), value: "ended" },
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

      <Table<CampaignItem>
        rowKey="id"
        size="middle"
        columns={columns}
        dataSource={filtered}
        scroll={{ x: 960 }}
        pagination={{ pageSize: 8 }}
      />

      <Modal
        open={modalOpen}
        title={intl.formatMessage({ id: "campaigns.add" })}
        onCancel={() => setModalOpen(false)}
        onOk={handleCreate}
      >
        <Form
          form={form}
          layout="vertical"
          initialValues={{ type: isZh ? "满减折扣" : "Tiered Discount", window: "2026-12-20 ~ 2026-12-31" }}
        >
          <Form.Item name="name" label={intl.formatMessage({ id: "campaigns.col.name" })} rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="type" label={intl.formatMessage({ id: "campaigns.col.type" })} rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="window" label={intl.formatMessage({ id: "campaigns.col.window" })} rules={[{ required: true }]}>
            <Input />
          </Form.Item>
        </Form>
      </Modal>
    </Container>
  );
}
