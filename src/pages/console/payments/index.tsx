import { useMemo, useState } from "react";
import { Container, useConfigState } from "@adminui-dev/antd-layout";
import { App, Button, Card, Col, Row, Segmented, Statistic, Table, theme } from "antd";
import type { ColumnsType } from "antd/es/table";
import { CheckCircleOutlined, DownloadOutlined } from "@ant-design/icons";
import { useIntl } from "react-intl";
import { generate } from "@ant-design/colors";
import AppChart, { type AppChartOption } from "@/components/AppChart";
import { PageHeader } from "@/components/PageHeader";
import { exportToCsv } from "@/utils/exportCsv";

interface SettlementBatch {
  batchNo: string;
  channelZh: string;
  channelEn: string;
  txCount: number;
  gross: number;
  fee: number;
  net: number;
}

const BATCHES_BY_PERIOD: Record<string, SettlementBatch[]> = {
  "7d": [
    { batchNo: "STL-20261202-01", channelZh: "微信支付", channelEn: "WeChat Pay", txCount: 4120, gross: 482900, fee: 2897.4, net: 480002.6 },
    { batchNo: "STL-20261202-02", channelZh: "支付宝", channelEn: "Alipay", txCount: 3380, gross: 396400, fee: 2378.4, net: 394021.6 },
    { batchNo: "STL-20261202-03", channelZh: "银联云闪付", channelEn: "UnionPay", txCount: 740, gross: 142600, fee: 713.0, net: 141887.0 },
    { batchNo: "STL-20261202-04", channelZh: "企业网银", channelEn: "Corporate Wire", txCount: 64, gross: 218000, fee: 320.0, net: 217680.0 },
  ],
  "30d": [
    { batchNo: "STL-202611-01", channelZh: "微信支付", channelEn: "WeChat Pay", txCount: 18420, gross: 2145000, fee: 12870.0, net: 2132130.0 },
    { batchNo: "STL-202611-02", channelZh: "支付宝", channelEn: "Alipay", txCount: 15110, gross: 1782000, fee: 10692.0, net: 1771308.0 },
    { batchNo: "STL-202611-03", channelZh: "银联云闪付", channelEn: "UnionPay", txCount: 3190, gross: 589400, fee: 2947.0, net: 586453.0 },
    { batchNo: "STL-202611-04", channelZh: "企业网银", channelEn: "Corporate Wire", txCount: 286, gross: 964000, fee: 1446.0, net: 962554.0 },
  ],
  "90d": [
    { batchNo: "STL-Q4-01", channelZh: "微信支付", channelEn: "WeChat Pay", txCount: 54100, gross: 6320000, fee: 37920.0, net: 6282080.0 },
    { batchNo: "STL-Q4-02", channelZh: "支付宝", channelEn: "Alipay", txCount: 44800, gross: 5190000, fee: 31140.0, net: 5158860.0 },
    { batchNo: "STL-Q4-03", channelZh: "银联云闪付", channelEn: "UnionPay", txCount: 9240, gross: 1742000, fee: 8710.0, net: 1733290.0 },
    { batchNo: "STL-Q4-04", channelZh: "企业网银", channelEn: "Corporate Wire", txCount: 812, gross: 2890000, fee: 4335.0, net: 2885665.0 },
  ],
};

export default function ConsolePaymentsPage() {
  const { message } = App.useApp();
  const intl = useIntl();
  const isZh = intl.locale.startsWith("zh");
  const { token } = theme.useToken();
  const { layoutConfig } = useConfigState();
  const isDark = layoutConfig.theme === "dark";
  const primaryPalette = useMemo(() => generate(token.colorPrimary), [token.colorPrimary]);
  const [period, setPeriod] = useState<string>("30d");

  const rows = BATCHES_BY_PERIOD[period] || BATCHES_BY_PERIOD["30d"];
  const totals = useMemo(() => {
    return rows.reduce(
      (acc, r) => ({
        net: acc.net + r.net,
        fee: acc.fee + r.fee,
        txCount: acc.txCount + r.txCount,
      }),
      { net: 0, fee: 0, txCount: 0 }
    );
  }, [rows]);

  const barOption = useMemo<AppChartOption>(
    () => ({
      tooltip: { trigger: "axis" },
      grid: { left: 68, right: 24, top: 24, bottom: 28 },
      xAxis: {
        type: "category",
        data: rows.map((r) => (isZh ? r.channelZh : r.channelEn)),
      },
      yAxis: { type: "value", splitLine: { lineStyle: { type: "dashed", opacity: 0.35 } } },
      series: [
        {
          type: "bar",
          barMaxWidth: 38,
          itemStyle: { color: token.colorPrimary, borderRadius: [4, 4, 0, 0] },
          data: rows.map((r) => r.net),
        },
      ],
    }),
    [rows, isZh, token.colorPrimary]
  );

  const pieOption = useMemo<AppChartOption>(
    () => ({
      tooltip: { trigger: "item", formatter: "{b}: ¥{c} ({d}%)" },
      legend: { bottom: 0, left: "center" },
      series: [
        {
          type: "pie",
          radius: ["45%", "70%"],
          center: ["50%", "44%"],
          label: { show: false },
          data: rows.map((r, i) => ({
            value: r.net,
            name: isZh ? r.channelZh : r.channelEn,
            itemStyle: {
              color: [
                primaryPalette[5] || token.colorPrimary,
                primaryPalette[3] || "#ea8aa8",
                primaryPalette[2] || "#f2a7be",
                primaryPalette[1] || "#e5c1a1",
              ][i % 4],
            },
          })),
        },
      ],
    }),
    [rows, isZh, token.colorPrimary, primaryPalette]
  );

  const columns: ColumnsType<SettlementBatch> = [
    {
      title: intl.formatMessage({ id: "payments.col.batchNo" }),
      dataIndex: "batchNo",
      render: (v: string) => <span className="font-mono-num text-xs">{v}</span>,
    },
    {
      title: intl.formatMessage({ id: "payments.col.channel" }),
      key: "channel",
      render: (_, r) => (isZh ? r.channelZh : r.channelEn),
    },
    {
      title: intl.formatMessage({ id: "payments.col.txCount" }),
      dataIndex: "txCount",
      align: "right",
      render: (v: number) => <span className="tabular-nums">{v.toLocaleString()}</span>,
    },
    {
      title: intl.formatMessage({ id: "payments.col.gross" }),
      dataIndex: "gross",
      align: "right",
      render: (v: number) => <span className="tabular-nums">¥{v.toLocaleString("en-US", { minimumFractionDigits: 2 })}</span>,
    },
    {
      title: intl.formatMessage({ id: "payments.col.fee" }),
      dataIndex: "fee",
      align: "right",
      render: (v: number) => <span className="tabular-nums">¥{v.toLocaleString("en-US", { minimumFractionDigits: 2 })}</span>,
    },
    {
      title: intl.formatMessage({ id: "payments.col.net" }),
      dataIndex: "net",
      align: "right",
      render: (v: number) => (
        <span className="tabular-nums font-semibold" style={{ color: isDark ? token.colorLink : token.colorPrimary }}>
          ¥{v.toLocaleString("en-US", { minimumFractionDigits: 2 })}
        </span>
      ),
    },
  ];

  const handleExport = () => {
    exportToCsv(
      `admin-spring-payments-${period}.csv`,
      ["Batch No", "Channel", "Transactions", "Gross", "Fee", "Net"],
      rows.map((r) => [r.batchNo, isZh ? r.channelZh : r.channelEn, r.txCount, r.gross, r.fee, r.net])
    );
    message.success(intl.formatMessage({ id: "global.export" }));
  };

  return (
    <Container mode="box">
      <PageHeader
        title={intl.formatMessage({ id: "payments.title" })}
        subtitle={intl.formatMessage({ id: "payments.subtitle" })}
        extra={
          <>
            <Segmented
              value={period}
              onChange={(v) => setPeriod(String(v))}
              options={[
                { label: intl.formatMessage({ id: "payments.period.7d" }), value: "7d" },
                { label: intl.formatMessage({ id: "payments.period.30d" }), value: "30d" },
                { label: intl.formatMessage({ id: "payments.period.90d" }), value: "90d" },
              ]}
            />
            <Button
              icon={<CheckCircleOutlined />}
              onClick={() => message.success(intl.formatMessage({ id: "payments.reconcileDone" }))}
            >
              {intl.formatMessage({ id: "payments.reconcile" })}
            </Button>
            <Button type="primary" icon={<DownloadOutlined />} onClick={handleExport}>
              {intl.formatMessage({ id: "global.export" })}
            </Button>
          </>
        }
      />

      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} xl={6}>
          <Card size="small">
            <Statistic
              title={intl.formatMessage({ id: "payments.kpi.total" })}
              value={totals.net}
              prefix="¥"
              precision={2}
              className="tabular-nums"
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} xl={6}>
          <Card size="small">
            <Statistic
              title={intl.formatMessage({ id: "payments.kpi.refund" })}
              value={period === "7d" ? 8420 : period === "30d" ? 34180 : 98450}
              prefix="¥"
              precision={2}
              className="tabular-nums"
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} xl={6}>
          <Card size="small">
            <Statistic
              title={intl.formatMessage({ id: "payments.kpi.fee" })}
              value={totals.fee}
              prefix="¥"
              precision={2}
              className="tabular-nums"
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} xl={6}>
          <Card size="small">
            <Statistic
              title={intl.formatMessage({ id: "payments.kpi.settled" })}
              value={totals.txCount}
              className="tabular-nums"
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: "16px" }}>
        <Col xs={24} lg={14}>
          <Card title={intl.formatMessage({ id: "payments.chart.channel" })} size="small">
            <AppChart key={`bar-${period}`} option={barOption} style={{ height: "280px", width: "100%" }} />
          </Card>
        </Col>
        <Col xs={24} lg={10}>
          <Card title={intl.formatMessage({ id: "payments.chart.share" })} size="small">
            <AppChart key={`pie-${period}`} option={pieOption} style={{ height: "280px", width: "100%" }} />
          </Card>
        </Col>
      </Row>

      <Card size="small" style={{ marginTop: "16px" }}>
        <Table<SettlementBatch>
          rowKey="batchNo"
          size="middle"
          columns={columns}
          dataSource={rows}
          pagination={false}
        />
      </Card>
    </Container>
  );
}
