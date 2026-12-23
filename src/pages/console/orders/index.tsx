import { useMemo, useState } from "react";
import { Container } from "@adminui-dev/antd-layout";
import { App, Button, Descriptions, Drawer, Input, Segmented, Space, Table, Tag } from "antd";
import type { ColumnsType } from "antd/es/table";
import { DownloadOutlined, SearchOutlined } from "@ant-design/icons";
import { useIntl } from "react-intl";
import { PageHeader } from "@/components/PageHeader";
import { exportToCsv } from "@/utils/exportCsv";

type OrderStatus = "pending" | "processing" | "shipped" | "completed" | "refunded";

interface OrderRecord {
  orderNo: string;
  customerZh: string;
  customerEn: string;
  amount: number;
  channel: string;
  payment: string;
  status: OrderStatus;
  createdAt: string;
}

const INITIAL_ORDERS: OrderRecord[] = [
  {
    orderNo: "ORD-20261202-99418",
    customerZh: "林思远 · 杭州未来科技",
    customerEn: "Siyuan Lin · Hangzhou Future Tech",
    amount: 4280.0,
    channel: "Web Store",
    payment: "Alipay",
    status: "processing",
    createdAt: "2026-12-02 14:32:09",
  },
  {
    orderNo: "ORD-20261202-99417",
    customerZh: "陈晓敏 · 上海云脉商贸",
    customerEn: "Xiaomin Chen · Shanghai CloudTrade",
    amount: 12980.0,
    channel: "B2B Direct",
    payment: "UnionPay",
    status: "shipped",
    createdAt: "2026-12-02 13:55:21",
  },
  {
    orderNo: "ORD-20261202-99416",
    customerZh: "张子轩",
    customerEn: "Zixuan Zhang",
    amount: 699.0,
    channel: "Mini Program",
    payment: "WeChat Pay",
    status: "completed",
    createdAt: "2026-12-02 12:18:45",
  },
  {
    orderNo: "ORD-20261202-99415",
    customerZh: "王语嫣",
    customerEn: "Yuyan Wang",
    amount: 1599.0,
    channel: "Mobile App",
    payment: "Alipay",
    status: "pending",
    createdAt: "2026-12-02 11:44:02",
  },
  {
    orderNo: "ORD-20261201-99411",
    customerZh: "赵明哲",
    customerEn: "Mingzhe Zhao",
    amount: 349.0,
    channel: "Mini Program",
    payment: "WeChat Pay",
    status: "refunded",
    createdAt: "2026-12-01 20:10:33",
  },
];

const NEXT_STATUS: Partial<Record<OrderStatus, OrderStatus>> = {
  pending: "processing",
  processing: "shipped",
  shipped: "completed",
};

export default function ConsoleOrdersPage() {
  const { message } = App.useApp();
  const intl = useIntl();
  const isZh = intl.locale.startsWith("zh");
  const [rows, setRows] = useState<OrderRecord[]>(INITIAL_ORDERS);
  const [status, setStatus] = useState<string>("all");
  const [keyword, setKeyword] = useState("");
  const [activeOrder, setActiveOrder] = useState<OrderRecord | null>(null);

  const filtered = useMemo(() => {
    return rows.filter((item) => {
      if (status !== "all" && item.status !== status) return false;
      if (keyword.trim()) {
        const q = keyword.trim().toLowerCase();
        const customer = (isZh ? item.customerZh : item.customerEn).toLowerCase();
        return item.orderNo.toLowerCase().includes(q) || customer.includes(q);
      }
      return true;
    });
  }, [rows, status, keyword, isZh]);

  const advanceOrder = (orderNo: string) => {
    setRows((prev) =>
      prev.map((o) => {
        if (o.orderNo !== orderNo) return o;
        const next = NEXT_STATUS[o.status];
        if (!next) return o;
        const updated = { ...o, status: next };
        if (activeOrder?.orderNo === orderNo) {
          setActiveOrder(updated);
        }
        return updated;
      })
    );
    message.success(intl.formatMessage({ id: "orders.advanceStatus" }));
  };

  const handleExport = () => {
    exportToCsv(
      "admin-spring-orders.csv",
      ["Order No", "Customer", "Amount", "Channel", "Payment", "Status", "Created At"],
      filtered.map((r) => [
        r.orderNo,
        isZh ? r.customerZh : r.customerEn,
        r.amount.toFixed(2),
        r.channel,
        r.payment,
        r.status,
        r.createdAt,
      ])
    );
    message.success(intl.formatMessage({ id: "global.export" }));
  };

  const statusColor: Record<OrderStatus, string> = {
    pending: "gold",
    processing: "blue",
    shipped: "cyan",
    completed: "green",
    refunded: "default",
  };

  const columns: ColumnsType<OrderRecord> = [
    {
      title: intl.formatMessage({ id: "orders.col.orderNo" }),
      dataIndex: "orderNo",
      width: 190,
      render: (v: string) => <span className="font-mono-num text-xs">{v}</span>,
    },
    {
      title: intl.formatMessage({ id: "orders.col.customer" }),
      key: "customer",
      render: (_, r) => (isZh ? r.customerZh : r.customerEn),
    },
    {
      title: intl.formatMessage({ id: "orders.col.amount" }),
      dataIndex: "amount",
      align: "right",
      width: 130,
      render: (v: number) => <span className="tabular-nums font-medium">¥{v.toLocaleString("en-US", { minimumFractionDigits: 2 })}</span>,
    },
    {
      title: intl.formatMessage({ id: "orders.col.channel" }),
      dataIndex: "channel",
      width: 130,
    },
    {
      title: intl.formatMessage({ id: "orders.col.payment" }),
      dataIndex: "payment",
      width: 120,
    },
    {
      title: intl.formatMessage({ id: "global.status" }),
      dataIndex: "status",
      width: 110,
      render: (st: OrderStatus) => (
        <Tag color={statusColor[st]}>{intl.formatMessage({ id: `orders.status.${st}` })}</Tag>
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
      width: 180,
      render: (_, r) => (
        <Space size="small">
          <Button size="small" type="link" onClick={() => setActiveOrder(r)}>
            {intl.formatMessage({ id: "global.viewDetail" })}
          </Button>
          {NEXT_STATUS[r.status] ? (
            <Button size="small" type="link" onClick={() => advanceOrder(r.orderNo)}>
              {intl.formatMessage({ id: "orders.advanceStatus" })}
            </Button>
          ) : null}
        </Space>
      ),
    },
  ];

  return (
    <Container mode="box">
      <PageHeader
        title={intl.formatMessage({ id: "orders.title" })}
        subtitle={intl.formatMessage({ id: "orders.subtitle" })}
        extra={
          <Button type="primary" icon={<DownloadOutlined />} onClick={handleExport}>
            {intl.formatMessage({ id: "global.export" })}
          </Button>
        }
      />

      <Space wrap style={{ width: "100%", justifyContent: "space-between", marginBottom: "16px" }}>
        <Segmented
          value={status}
          onChange={(v) => setStatus(String(v))}
          options={[
            { label: intl.formatMessage({ id: "global.all" }), value: "all" },
            { label: intl.formatMessage({ id: "orders.status.pending" }), value: "pending" },
            { label: intl.formatMessage({ id: "orders.status.processing" }), value: "processing" },
            { label: intl.formatMessage({ id: "orders.status.shipped" }), value: "shipped" },
            { label: intl.formatMessage({ id: "orders.status.completed" }), value: "completed" },
            { label: intl.formatMessage({ id: "orders.status.refunded" }), value: "refunded" },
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

      <Table<OrderRecord>
        rowKey="orderNo"
        size="middle"
        columns={columns}
        dataSource={filtered}
        scroll={{ x: 1050 }}
        pagination={{ pageSize: 8 }}
      />

      <Drawer
        open={Boolean(activeOrder)}
        onClose={() => setActiveOrder(null)}
        title={intl.formatMessage({ id: "orders.drawer.title" })}
        size={480}
      >
        {activeOrder ? (
          <Space orientation="vertical" size="middle" style={{ width: "100%" }}>
            <Descriptions column={1} bordered size="small">
              <Descriptions.Item label={intl.formatMessage({ id: "orders.col.orderNo" })}>
                <span className="font-mono-num">{activeOrder.orderNo}</span>
              </Descriptions.Item>
              <Descriptions.Item label={intl.formatMessage({ id: "orders.col.customer" })}>
                {isZh ? activeOrder.customerZh : activeOrder.customerEn}
              </Descriptions.Item>
              <Descriptions.Item label={intl.formatMessage({ id: "orders.col.amount" })}>
                <span className="tabular-nums">¥{activeOrder.amount.toFixed(2)}</span>
              </Descriptions.Item>
              <Descriptions.Item label={intl.formatMessage({ id: "orders.col.channel" })}>
                {activeOrder.channel}
              </Descriptions.Item>
              <Descriptions.Item label={intl.formatMessage({ id: "orders.col.payment" })}>
                {activeOrder.payment}
              </Descriptions.Item>
              <Descriptions.Item label={intl.formatMessage({ id: "global.status" })}>
                <Tag color={statusColor[activeOrder.status]}>
                  {intl.formatMessage({ id: `orders.status.${activeOrder.status}` })}
                </Tag>
              </Descriptions.Item>
            </Descriptions>
            {NEXT_STATUS[activeOrder.status] ? (
              <Button type="primary" block onClick={() => advanceOrder(activeOrder.orderNo)}>
                {intl.formatMessage({ id: "orders.advanceStatus" })}
              </Button>
            ) : null}
          </Space>
        ) : null}
      </Drawer>
    </Container>
  );
}
