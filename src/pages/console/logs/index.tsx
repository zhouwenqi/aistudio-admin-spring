import { useMemo, useState } from "react";
import { Container } from "@adminui-dev/antd-layout";
import { App, Button, Descriptions, Drawer, Input, Select, Space, Table, Tag, theme } from "antd";
import type { ColumnsType } from "antd/es/table";
import { DownloadOutlined, ReloadOutlined, SearchOutlined } from "@ant-design/icons";
import { useIntl } from "react-intl";
import { PageHeader } from "@/components/PageHeader";
import { exportToCsv } from "@/utils/exportCsv";

type LogLevel = "INFO" | "WARN" | "ERROR";

interface LogEntry {
  id: string;
  traceId: string;
  level: LogLevel;
  service: string;
  endpoint: string;
  latencyMs: number;
  summaryZh: string;
  summaryEn: string;
  payload: string;
  time: string;
}

const LOG_DATA: LogEntry[] = [
  {
    id: "L-101",
    traceId: "tr-9b481c2e",
    level: "INFO",
    service: "order-service",
    endpoint: "POST /api/v1/orders/create",
    latencyMs: 38,
    summaryZh: "订单 #ORD-99418 创建成功并锁定库存",
    summaryEn: "Order #ORD-99418 created and inventory reserved",
    payload: JSON.stringify({ orderId: "ORD-99418", sku: "SP-102", qty: 2, warehouse: "SH-01" }, null, 2),
    time: "2026-12-02 14:32:09",
  },
  {
    id: "L-102",
    traceId: "tr-7c109a8f",
    level: "WARN",
    service: "payment-gateway",
    endpoint: "POST /api/v1/pay/notify",
    latencyMs: 842,
    summaryZh: "微信支付异步回调超时重试第 1 次成功",
    summaryEn: "WeChat Pay async callback succeeded on retry #1",
    payload: JSON.stringify({ batchId: "BATCH-1202", retry: 1, upstreamCode: "GATEWAY_TIMEOUT" }, null, 2),
    time: "2026-12-02 14:29:41",
  },
  {
    id: "L-103",
    traceId: "tr-4d218f02",
    level: "ERROR",
    service: "sms-dispatcher",
    endpoint: "POST /api/v1/sms/send",
    latencyMs: 1205,
    summaryZh: "第三方短信通道返回额度限制 (CODE 429)",
    summaryEn: "Upstream SMS provider rate-limit exceeded (HTTP 429)",
    payload: JSON.stringify({ provider: "AliyunSMS", template: "SMS_VERIFY_01", error: "QPS_LIMIT_EXCEEDED" }, null, 2),
    time: "2026-12-02 14:21:14",
  },
  {
    id: "L-104",
    traceId: "tr-2a885c19",
    level: "INFO",
    service: "auth-center",
    endpoint: "POST /api/v1/oauth/token",
    latencyMs: 19,
    summaryZh: "管理员 Token 刷新成功 (scope: admin:all)",
    summaryEn: "Admin access token refreshed (scope: admin:all)",
    payload: JSON.stringify({ uid: "admin", client: "admin-spring-web", expiresIn: 7200 }, null, 2),
    time: "2026-12-02 14:18:03",
  },
  {
    id: "L-105",
    traceId: "tr-8e771b40",
    level: "WARN",
    service: "promo-engine",
    endpoint: "GET /api/v1/campaigns/active",
    latencyMs: 312,
    summaryZh: "促销规则缓存未命中，已回源重建 Redis 索引",
    summaryEn: "Campaign rule cache miss; rebuilt Redis index from primary DB",
    payload: JSON.stringify({ cacheKey: "promo:winter:2026", ttl: 600, rebuiltItems: 14 }, null, 2),
    time: "2026-12-02 14:04:55",
  },
];

export default function ConsoleLogsPage() {
  const { message } = App.useApp();
  const intl = useIntl();
  const isZh = intl.locale.startsWith("zh");
  const { token } = theme.useToken();
  const [level, setLevel] = useState<string>("ALL");
  const [service, setService] = useState<string>("ALL");
  const [keyword, setKeyword] = useState("");
  const [activeLog, setActiveLog] = useState<LogEntry | null>(null);

  const filtered = useMemo(() => {
    return LOG_DATA.filter((item) => {
      if (level !== "ALL" && item.level !== level) return false;
      if (service !== "ALL" && item.service !== service) return false;
      if (keyword.trim()) {
        const q = keyword.trim().toLowerCase();
        const summary = (isZh ? item.summaryZh : item.summaryEn).toLowerCase();
        return (
          item.traceId.toLowerCase().includes(q) ||
          item.endpoint.toLowerCase().includes(q) ||
          summary.includes(q)
        );
      }
      return true;
    });
  }, [level, service, keyword, isZh]);

  const handleExport = () => {
    exportToCsv(
      "admin-spring-logs.csv",
      ["Trace ID", "Level", "Service", "Endpoint", "Latency(ms)", "Summary", "Time"],
      filtered.map((r) => [
        r.traceId,
        r.level,
        r.service,
        r.endpoint,
        r.latencyMs,
        isZh ? r.summaryZh : r.summaryEn,
        r.time,
      ])
    );
    message.success(intl.formatMessage({ id: "global.export" }));
  };

  const columns: ColumnsType<LogEntry> = [
    {
      title: intl.formatMessage({ id: "logs.col.traceId" }),
      dataIndex: "traceId",
      width: 130,
      render: (v: string) => <span className="font-mono-num text-xs">{v}</span>,
    },
    {
      title: intl.formatMessage({ id: "logs.col.level" }),
      dataIndex: "level",
      width: 90,
      render: (lvl: LogLevel) => (
        <Tag color={lvl === "ERROR" ? "red" : lvl === "WARN" ? "orange" : "green"}>{lvl}</Tag>
      ),
    },
    {
      title: intl.formatMessage({ id: "logs.col.service" }),
      dataIndex: "service",
      width: 150,
    },
    {
      title: intl.formatMessage({ id: "logs.col.endpoint" }),
      dataIndex: "endpoint",
      width: 220,
      render: (v: string) => <span className="font-mono-num text-xs">{v}</span>,
    },
    {
      title: intl.formatMessage({ id: "logs.col.latency" }),
      dataIndex: "latencyMs",
      align: "right",
      width: 110,
      render: (ms: number) => (
        <span className="tabular-nums" style={{ color: ms > 500 ? token.colorError : undefined }}>
          {ms} ms
        </span>
      ),
    },
    {
      title: intl.formatMessage({ id: "logs.col.message" }),
      key: "summary",
      render: (_, r) => (isZh ? r.summaryZh : r.summaryEn),
    },
    {
      title: intl.formatMessage({ id: "logs.col.time" }),
      dataIndex: "time",
      width: 170,
      render: (v: string) => <span className="tabular-nums text-xs">{v}</span>,
    },
    {
      title: intl.formatMessage({ id: "global.actions" }),
      key: "action",
      width: 100,
      render: (_, r) => (
        <Button size="small" type="link" onClick={() => setActiveLog(r)}>
          {intl.formatMessage({ id: "global.viewDetail" })}
        </Button>
      ),
    },
  ];

  return (
    <Container mode="box">
      <PageHeader
        title={intl.formatMessage({ id: "logs.title" })}
        subtitle={intl.formatMessage({ id: "logs.subtitle" })}
        extra={
          <>
            <Button
              icon={<ReloadOutlined />}
              onClick={() => message.success(intl.formatMessage({ id: "global.refresh" }))}
            >
              {intl.formatMessage({ id: "global.refresh" })}
            </Button>
            <Button type="primary" icon={<DownloadOutlined />} onClick={handleExport}>
              {intl.formatMessage({ id: "global.export" })}
            </Button>
          </>
        }
      />

      <Space wrap style={{ marginBottom: "16px" }}>
        <Select
          value={level}
          onChange={setLevel}
          style={{ width: "140px" }}
          options={[
            { label: `${intl.formatMessage({ id: "logs.level" })}: ${intl.formatMessage({ id: "global.all" })}`, value: "ALL" },
            { label: "INFO", value: "INFO" },
            { label: "WARN", value: "WARN" },
            { label: "ERROR", value: "ERROR" },
          ]}
        />
        <Select
          value={service}
          onChange={setService}
          style={{ width: "180px" }}
          options={[
            { label: `${intl.formatMessage({ id: "logs.service" })}: ${intl.formatMessage({ id: "global.all" })}`, value: "ALL" },
            { label: "order-service", value: "order-service" },
            { label: "payment-gateway", value: "payment-gateway" },
            { label: "sms-dispatcher", value: "sms-dispatcher" },
            { label: "auth-center", value: "auth-center" },
            { label: "promo-engine", value: "promo-engine" },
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

      <Table<LogEntry>
        rowKey="id"
        size="middle"
        columns={columns}
        dataSource={filtered}
        scroll={{ x: 1000 }}
        pagination={{ pageSize: 8 }}
      />

      <Drawer
        open={Boolean(activeLog)}
        onClose={() => setActiveLog(null)}
        title={intl.formatMessage({ id: "logs.drawer.title" })}
        size={520}
      >
        {activeLog ? (
          <Space orientation="vertical" size="middle" style={{ width: "100%" }}>
            <Descriptions column={1} bordered size="small">
              <Descriptions.Item label={intl.formatMessage({ id: "logs.col.traceId" })}>
                <span className="font-mono-num">{activeLog.traceId}</span>
              </Descriptions.Item>
              <Descriptions.Item label={intl.formatMessage({ id: "logs.col.service" })}>
                {activeLog.service}
              </Descriptions.Item>
              <Descriptions.Item label={intl.formatMessage({ id: "logs.col.endpoint" })}>
                <span className="font-mono-num">{activeLog.endpoint}</span>
              </Descriptions.Item>
              <Descriptions.Item label={intl.formatMessage({ id: "logs.col.latency" })}>
                <span className="tabular-nums">{activeLog.latencyMs} ms</span>
              </Descriptions.Item>
              <Descriptions.Item label={intl.formatMessage({ id: "logs.col.time" })}>
                <span className="tabular-nums">{activeLog.time}</span>
              </Descriptions.Item>
            </Descriptions>
            <pre
              style={{
                padding: "12px",
                borderRadius: "8px",
                background: token.colorFillAlter,
                fontSize: "12px",
                overflowX: "auto",
                margin: 0,
              }}
            >
              {activeLog.payload}
            </pre>
          </Space>
        ) : null}
      </Drawer>
    </Container>
  );
}
