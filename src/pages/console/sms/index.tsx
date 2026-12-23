import { useMemo, useState } from "react";
import { Container } from "@adminui-dev/antd-layout";
import { App, Button, Form, Input, Modal, Segmented, Space, Table, Tag } from "antd";
import type { ColumnsType } from "antd/es/table";
import { SearchOutlined, SendOutlined } from "@ant-design/icons";
import { useIntl } from "react-intl";
import { PageHeader } from "@/components/PageHeader";

type SmsStatus = "delivered" | "pending" | "failed";

interface SmsRecord {
  id: string;
  phone: string;
  template: string;
  contentZh: string;
  contentEn: string;
  carrier: string;
  latencySec: number;
  status: SmsStatus;
  createdAt: string;
}

const INITIAL_SMS: SmsRecord[] = [
  {
    id: "SMS-88201",
    phone: "138****4912",
    template: "TPL_LOGIN_OTP",
    contentZh: "【admin-spring】您的登录验证码为 492815，5 分钟内有效。",
    contentEn: "[admin-spring] Your verification code is 492815. Valid for 5 minutes.",
    carrier: "Aliyun Cloud",
    latencySec: 1.2,
    status: "delivered",
    createdAt: "2026-12-02 14:31:04",
  },
  {
    id: "SMS-88202",
    phone: "139****8830",
    template: "TPL_ORDER_SHIP",
    contentZh: "【admin-spring】您的订单 #ORD-99410 已由顺丰速运发出。",
    contentEn: "[admin-spring] Your order #ORD-99410 has shipped via SF Express.",
    carrier: "Tencent Cloud",
    latencySec: 1.8,
    status: "delivered",
    createdAt: "2026-12-02 14:15:29",
  },
  {
    id: "SMS-88203",
    phone: "186****1024",
    template: "TPL_PROMO_VIP",
    contentZh: "【admin-spring】双十二会员专属礼券已到账，点击查看详情。",
    contentEn: "[admin-spring] Your VIP December coupon has arrived in your account.",
    carrier: "Aliyun Cloud",
    latencySec: 4.5,
    status: "failed",
    createdAt: "2026-12-02 13:52:10",
  },
  {
    id: "SMS-88204",
    phone: "135****7761",
    template: "TPL_PAY_NOTICE",
    contentZh: "【admin-spring】企业账单 ¥12,400.00 已完成结算入账。",
    contentEn: "[admin-spring] Invoice payment ¥12,400.00 has settled.",
    carrier: "Huawei Cloud",
    latencySec: 0.9,
    status: "pending",
    createdAt: "2026-12-02 14:33:12",
  },
];

export default function ConsoleSmsPage() {
  const { message } = App.useApp();
  const intl = useIntl();
  const isZh = intl.locale.startsWith("zh");
  const [rows, setRows] = useState<SmsRecord[]>(INITIAL_SMS);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [keyword, setKeyword] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [form] = Form.useForm();

  const filtered = useMemo(() => {
    return rows.filter((item) => {
      if (statusFilter !== "all" && item.status !== statusFilter) return false;
      if (keyword.trim()) {
        const q = keyword.trim().toLowerCase();
        return (
          item.phone.toLowerCase().includes(q) ||
          item.template.toLowerCase().includes(q) ||
          item.id.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [rows, statusFilter, keyword]);

  const handleResend = (record: SmsRecord) => {
    setRows((prev) =>
      prev.map((r) => (r.id === record.id ? { ...r, status: "delivered", latencySec: 1.1 } : r))
    );
    message.success(intl.formatMessage({ id: "sms.modal.success" }));
  };

  const handleSendTest = async () => {
    const values = await form.validateFields();
    const newRecord: SmsRecord = {
      id: `SMS-${Math.floor(88205 + Math.random() * 900)}`,
      phone: values.phone,
      template: values.template,
      contentZh: values.content,
      contentEn: values.content,
      carrier: "Aliyun Cloud",
      latencySec: 1.0,
      status: "delivered",
      createdAt: "2026-12-02 14:35:00",
    };
    setRows((prev) => [newRecord, ...prev]);
    setModalOpen(false);
    form.resetFields();
    message.success(intl.formatMessage({ id: "sms.modal.success" }));
  };

  const columns: ColumnsType<SmsRecord> = [
    {
      title: intl.formatMessage({ id: "sms.col.id" }),
      dataIndex: "id",
      width: 120,
      render: (v: string) => <span className="font-mono-num text-xs">{v}</span>,
    },
    {
      title: intl.formatMessage({ id: "sms.col.phone" }),
      dataIndex: "phone",
      width: 130,
      render: (v: string) => <span className="tabular-nums">{v}</span>,
    },
    {
      title: intl.formatMessage({ id: "sms.col.template" }),
      dataIndex: "template",
      width: 150,
      render: (v: string) => <span className="font-mono-num text-xs">{v}</span>,
    },
    {
      title: intl.formatMessage({ id: "sms.col.content" }),
      key: "content",
      render: (_, r) => (isZh ? r.contentZh : r.contentEn),
    },
    {
      title: intl.formatMessage({ id: "sms.col.carrier" }),
      dataIndex: "carrier",
      width: 130,
    },
    {
      title: intl.formatMessage({ id: "sms.col.latency" }),
      dataIndex: "latencySec",
      align: "right",
      width: 110,
      render: (v: number) => <span className="tabular-nums">{v.toFixed(1)}s</span>,
    },
    {
      title: intl.formatMessage({ id: "global.status" }),
      dataIndex: "status",
      width: 110,
      render: (st: SmsStatus) => (
        <Tag color={st === "delivered" ? "green" : st === "pending" ? "blue" : "red"}>
          {intl.formatMessage({ id: `sms.status.${st}` })}
        </Tag>
      ),
    },
    {
      title: intl.formatMessage({ id: "global.createdAt" }),
      dataIndex: "createdAt",
      width: 170,
      render: (v: string) => <span className="tabular-nums text-xs">{v}</span>,
    },
    {
      title: intl.formatMessage({ id: "global.actions" }),
      key: "actions",
      width: 90,
      render: (_, r) =>
        r.status === "failed" ? (
          <Button size="small" type="link" onClick={() => handleResend(r)}>
            {intl.formatMessage({ id: "sms.resend" })}
          </Button>
        ) : (
          <span style={{ opacity: 0.4 }}>—</span>
        ),
    },
  ];

  return (
    <Container mode="box">
      <PageHeader
        title={intl.formatMessage({ id: "sms.title" })}
        subtitle={intl.formatMessage({ id: "sms.subtitle" })}
        extra={
          <Button type="primary" icon={<SendOutlined />} onClick={() => setModalOpen(true)}>
            {intl.formatMessage({ id: "sms.sendTest" })}
          </Button>
        }
      />

      <Space wrap style={{ width: "100%", justifyContent: "space-between", marginBottom: "16px" }}>
        <Segmented
          value={statusFilter}
          onChange={(v) => setStatusFilter(String(v))}
          options={[
            { label: intl.formatMessage({ id: "global.all" }), value: "all" },
            { label: intl.formatMessage({ id: "sms.status.delivered" }), value: "delivered" },
            { label: intl.formatMessage({ id: "sms.status.pending" }), value: "pending" },
            { label: intl.formatMessage({ id: "sms.status.failed" }), value: "failed" },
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

      <Table<SmsRecord>
        rowKey="id"
        size="middle"
        columns={columns}
        dataSource={filtered}
        scroll={{ x: 1050 }}
        pagination={{ pageSize: 8 }}
      />

      <Modal
        open={modalOpen}
        title={intl.formatMessage({ id: "sms.modal.title" })}
        onCancel={() => setModalOpen(false)}
        onOk={handleSendTest}
      >
        <Form
          form={form}
          layout="vertical"
          initialValues={{
            phone: "13800138000",
            template: "TPL_LOGIN_OTP",
            content: isZh
              ? "【admin-spring】测试验证码：123456"
              : "[admin-spring] Test verification code: 123456",
          }}
        >
          <Form.Item name="phone" label={intl.formatMessage({ id: "sms.col.phone" })} rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="template" label={intl.formatMessage({ id: "sms.col.template" })} rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="content" label={intl.formatMessage({ id: "sms.col.content" })} rules={[{ required: true }]}>
            <Input.TextArea rows={3} />
          </Form.Item>
        </Form>
      </Modal>
    </Container>
  );
}
