import { useMemo, useState } from "react";
import { Container } from "@adminui-dev/antd-layout";
import { App, Button, Drawer, Input, Segmented, Space, Table, Tag, Typography } from "antd";
import type { ColumnsType } from "antd/es/table";
import { CheckOutlined, SearchOutlined } from "@ant-design/icons";
import { useIntl } from "react-intl";
import { PageHeader } from "@/components/PageHeader";

type MsgCategory = "system" | "order" | "security";

interface MessageRecord {
  id: string;
  titleZh: string;
  titleEn: string;
  bodyZh: string;
  bodyEn: string;
  category: MsgCategory;
  sender: string;
  time: string;
  read: boolean;
}

const INITIAL_MESSAGES: MessageRecord[] = [
  {
    id: "MSG-20261202-01",
    titleZh: "订单 gateway-node-03 支付回调延迟超过 800ms",
    titleEn: "Order gateway-node-03 webhook latency exceeded 800ms",
    bodyZh: "检测到华东区支付回调队列在 14:22 出现短暂抖动，已自动切换至备用节点，当前延迟恢复至 42ms。",
    bodyEn: "Transient spike detected on East China payment webhook queue at 14:22. Traffic automatically shifted to standby node; latency recovered to 42ms.",
    category: "system",
    sender: "spring-gateway",
    time: "2026-12-02 14:25:18",
    read: false,
  },
  {
    id: "MSG-20261202-02",
    titleZh: "大额订单 #ORD-99412 已完成企业对公汇款",
    titleEn: "Enterprise order #ORD-99412 bank transfer confirmed",
    bodyZh: "客户「星辰科技有限公司」提交的 ¥84,600.00 企业采购订单已完成入账核销，请安排仓储发货。",
    bodyEn: "Corporate purchase order ¥84,600.00 from Xingchen Tech has been reconciled and cleared for warehouse fulfillment.",
    category: "order",
    sender: "order-settlement",
    time: "2026-12-02 13:48:05",
    read: false,
  },
  {
    id: "MSG-20261202-03",
    titleZh: "管理员账号 li.wei 在新设备登录控制台",
    titleEn: "Admin account li.wei signed in from a new device",
    bodyZh: "IP 116.231.48.19（上海）于 11:12 通过二次验证登录系统，如非本人操作请及时冻结会话。",
    bodyEn: "Login verified via 2FA from IP 116.231.48.19 (Shanghai) at 11:12. Revoke session if unexpected.",
    category: "security",
    sender: "iam-auth-guard",
    time: "2026-12-02 11:12:44",
    read: false,
  },
  {
    id: "MSG-20261202-04",
    titleZh: "冬季促销 SKU「SP-409」库存低于预警线 (剩余 18 件)",
    titleEn: "Winter promo SKU SP-409 dropped below safety stock (18 left)",
    bodyZh: "近 2 小时售出 94 件，预计将在 4 小时内售罄，建议尽快触发补货单。",
    bodyEn: "94 units sold in the last 2 hours; stockout projected within 4 hours. Trigger replenishment immediately.",
    category: "order",
    sender: "inventory-watcher",
    time: "2026-12-02 10:05:31",
    read: true,
  },
  {
    id: "MSG-20261201-05",
    titleZh: "TLS 证书将于 28 天后到期，已自动发起续签",
    titleEn: "TLS certificate expires in 28 days; auto-renewal initiated",
    bodyZh: "边缘网关 *.admin-spring.dev 证书续签任务已提交 ACME 验证，预计 15 分钟内生效。",
    bodyEn: "ACME renewal challenge submitted for *.admin-spring.dev edge gateway. Propagation expected within 15 minutes.",
    category: "security",
    sender: "cert-manager",
    time: "2026-12-01 19:40:00",
    read: true,
  },
];

export default function ConsoleMessagesPage() {
  const { message } = App.useApp();
  const intl = useIntl();
  const isZh = intl.locale.startsWith("zh");
  const [rows, setRows] = useState<MessageRecord[]>(INITIAL_MESSAGES);
  const [filter, setFilter] = useState<string>("all");
  const [keyword, setKeyword] = useState("");
  const [activeMsg, setActiveMsg] = useState<MessageRecord | null>(null);

  const filtered = useMemo(() => {
    return rows.filter((item) => {
      if (filter === "unread" && item.read) return false;
      if (filter !== "all" && filter !== "unread" && item.category !== filter) return false;
      if (keyword.trim()) {
        const q = keyword.trim().toLowerCase();
        const title = (isZh ? item.titleZh : item.titleEn).toLowerCase();
        return title.includes(q) || item.sender.toLowerCase().includes(q) || item.id.toLowerCase().includes(q);
      }
      return true;
    });
  }, [rows, filter, keyword, isZh]);

  const markRead = (id: string) => {
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, read: true } : r)));
  };

  const markAllRead = () => {
    setRows((prev) => prev.map((r) => ({ ...r, read: true })));
    message.success(intl.formatMessage({ id: "messages.markAllRead" }));
  };

  const categoryLabel = (cat: MsgCategory) => {
    if (cat === "system") return intl.formatMessage({ id: "messages.tab.system" });
    if (cat === "order") return intl.formatMessage({ id: "messages.tab.order" });
    return intl.formatMessage({ id: "messages.tab.security" });
  };

  const columns: ColumnsType<MessageRecord> = [
    {
      title: intl.formatMessage({ id: "messages.col.title" }),
      key: "title",
      render: (_, record) => (
        <Button
          type="link"
          style={{ padding: 0, height: "auto", fontWeight: record.read ? 400 : 600, textAlign: "left" }}
          onClick={() => {
            markRead(record.id);
            setActiveMsg({ ...record, read: true });
          }}
        >
          {isZh ? record.titleZh : record.titleEn}
        </Button>
      ),
    },
    {
      title: intl.formatMessage({ id: "messages.col.category" }),
      dataIndex: "category",
      width: 130,
      render: (cat: MsgCategory) => (
        <Tag color={cat === "security" ? "red" : cat === "system" ? "orange" : "blue"}>
          {categoryLabel(cat)}
        </Tag>
      ),
    },
    {
      title: intl.formatMessage({ id: "messages.col.sender" }),
      dataIndex: "sender",
      width: 160,
      render: (v: string) => <span className="font-mono-num text-xs">{v}</span>,
    },
    {
      title: intl.formatMessage({ id: "global.status" }),
      dataIndex: "read",
      width: 100,
      render: (read: boolean) => (
        <Tag color={read ? "default" : "volcano"}>
          {intl.formatMessage({ id: read ? "messages.read" : "messages.unread" })}
        </Tag>
      ),
    },
    {
      title: intl.formatMessage({ id: "messages.col.time" }),
      dataIndex: "time",
      width: 180,
      render: (v: string) => <span className="tabular-nums text-xs">{v}</span>,
    },
    {
      title: intl.formatMessage({ id: "global.actions" }),
      key: "actions",
      width: 150,
      render: (_, record) => (
        <Space size="small">
          {!record.read ? (
            <Button size="small" type="link" onClick={() => markRead(record.id)}>
              {intl.formatMessage({ id: "messages.markRead" })}
            </Button>
          ) : null}
          <Button
            size="small"
            type="link"
            onClick={() => {
              markRead(record.id);
              setActiveMsg({ ...record, read: true });
            }}
          >
            {intl.formatMessage({ id: "global.viewDetail" })}
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <Container mode="box">
      <PageHeader
        title={intl.formatMessage({ id: "messages.title" })}
        subtitle={intl.formatMessage({ id: "messages.subtitle" })}
        extra={
          <Button type="primary" icon={<CheckOutlined />} onClick={markAllRead}>
            {intl.formatMessage({ id: "messages.markAllRead" })}
          </Button>
        }
      />

      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "space-between",
          gap: "12px",
          marginBottom: "16px",
        }}
      >
        <Segmented
          value={filter}
          onChange={(v) => setFilter(String(v))}
          options={[
            { label: intl.formatMessage({ id: "messages.tab.all" }), value: "all" },
            { label: intl.formatMessage({ id: "messages.tab.unread" }), value: "unread" },
            { label: intl.formatMessage({ id: "messages.tab.system" }), value: "system" },
            { label: intl.formatMessage({ id: "messages.tab.order" }), value: "order" },
            { label: intl.formatMessage({ id: "messages.tab.security" }), value: "security" },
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
      </div>

      <Table<MessageRecord>
        rowKey="id"
        size="middle"
        columns={columns}
        dataSource={filtered}
        pagination={{ pageSize: 8 }}
      />

      <Drawer
        open={Boolean(activeMsg)}
        onClose={() => setActiveMsg(null)}
        title={activeMsg ? (isZh ? activeMsg.titleZh : activeMsg.titleEn) : ""}
        size={480}
      >
        {activeMsg ? (
          <Space orientation="vertical" size="middle" style={{ width: "100%" }}>
            <div className="tabular-nums text-xs" style={{ opacity: 0.7 }}>
              {activeMsg.id} · {activeMsg.sender} · {activeMsg.time}
            </div>
            <Typography.Paragraph style={{ marginBottom: 0 }}>
              {isZh ? activeMsg.bodyZh : activeMsg.bodyEn}
            </Typography.Paragraph>
          </Space>
        ) : null}
      </Drawer>
    </Container>
  );
}
