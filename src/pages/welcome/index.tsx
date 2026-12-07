import { useMemo } from "react";
import { Container, useConfigState } from "@adminui-dev/antd-layout";
import { Button, Card, Col, Listy, Row, Statistic, theme } from "antd";
import {
  ArrowUpOutlined,
  BellOutlined,
  CarryOutOutlined,
  GiftOutlined,
  ProductOutlined,
  SafetyCertificateOutlined,
  TeamOutlined,
} from "@ant-design/icons";
import { useIntl } from "react-intl";
import { useNavigate } from "react-router";
import { generate } from "@ant-design/colors";
import AppChart, { type AppChartOption } from "@/components/AppChart";
import { PageHeader } from "@/components/PageHeader";

export default function WelcomePage() {
  const intl = useIntl();
  const navigate = useNavigate();
  const { token } = theme.useToken();
  const { layoutConfig } = useConfigState();
  const isDark = layoutConfig.theme === "dark";
  const isZh = intl.locale.startsWith("zh");
  const primaryPalette = useMemo(() => generate(token.colorPrimary), [token.colorPrimary]);

  const revenueOption = useMemo<AppChartOption>(
    () => ({
      tooltip: { trigger: "axis" },
      legend: {
        top: 0,
        right: 0,
        data: [
          intl.formatMessage({ id: "welcome.chart.revenueSeries" }),
          intl.formatMessage({ id: "welcome.chart.ordersSeries" }),
        ],
      },
      grid: { left: 44, right: 44, top: 40, bottom: 28 },
      xAxis: {
        type: "category",
        data: [
          "11-19",
          "11-20",
          "11-21",
          "11-22",
          "11-23",
          "11-24",
          "11-25",
          "11-26",
          "11-27",
          "11-28",
          "11-29",
          "11-30",
          "12-01",
          "12-02",
        ],
      },
      yAxis: [
        { type: "value", splitLine: { lineStyle: { type: "dashed", opacity: 0.35 } } },
        { type: "value", splitLine: { show: false } },
      ],
      series: [
        {
          name: intl.formatMessage({ id: "welcome.chart.revenueSeries" }),
          type: "bar",
          barMaxWidth: 20,
          itemStyle: { color: token.colorPrimary, borderRadius: [4, 4, 0, 0] },
          data: [42.4, 48.1, 51.9, 46.2, 58.6, 63.4, 61.2, 67.8, 72.3, 69.5, 76.1, 82.4, 79.8, 88.6],
        },
        {
          name: intl.formatMessage({ id: "welcome.chart.ordersSeries" }),
          type: "line",
          smooth: true,
          yAxisIndex: 1,
          itemStyle: {
            color: isDark
              ? layoutConfig.skinName === "crimsonOrbit" || layoutConfig.primaryColor?.toLowerCase() === "#c82323"
                ? "#f59e0b"
                : "#38bdf8"
              : ["#c2410c", "#c64113", "#8b4513"].includes(token.colorPrimary.toLowerCase())
                ? "#0f766e"
                : "#d97706",
          },
          lineStyle: { width: 2.5 },
          data: [920, 1040, 1130, 995, 1260, 1390, 1340, 1480, 1590, 1510, 1680, 1810, 1740, 1924],
        },
      ],
    }),
    [intl, token.colorPrimary, isDark, layoutConfig.skinName, layoutConfig.primaryColor]
  );

  const channelOption = useMemo<AppChartOption>(
    () => ({
      tooltip: { trigger: "item", formatter: "{b}: {c}% ({d}%)" },
      legend: { bottom: 0, left: "center" },
      series: [
        {
          type: "pie",
          radius: ["48%", "72%"],
          center: ["50%", "44%"],
          label: { show: false },
          data: [
            { value: 44, name: isZh ? "微信小程序" : "Mini Program", itemStyle: { color: primaryPalette[5] || token.colorPrimary } },
            { value: 28, name: isZh ? "Web 商城" : "Web Store", itemStyle: { color: primaryPalette[3] || "#ea8aa8" } },
            { value: 18, name: isZh ? "App 客户端" : "Mobile App", itemStyle: { color: primaryPalette[2] || "#f2a7be" } },
            { value: 10, name: isZh ? "企业采购" : "B2B Direct", itemStyle: { color: primaryPalette[1] || "#a3b8ab" } },
          ],
        },
      ],
    }),
    [isZh, token.colorPrimary, primaryPalette]
  );

  const shortcuts = [
    { path: "/console/orders", icon: <CarryOutOutlined />, label: intl.formatMessage({ id: "menu.console.orders" }) },
    { path: "/console/messages", icon: <BellOutlined />, label: intl.formatMessage({ id: "menu.console.messages" }) },
    { path: "/sales/products", icon: <ProductOutlined />, label: intl.formatMessage({ id: "menu.sales.products" }) },
    { path: "/sales/campaigns", icon: <GiftOutlined />, label: intl.formatMessage({ id: "menu.sales.campaigns" }) },
    { path: "/system/users", icon: <TeamOutlined />, label: intl.formatMessage({ id: "menu.system.users" }) },
    { path: "/system/roles", icon: <SafetyCertificateOutlined />, label: intl.formatMessage({ id: "menu.system.roles" }) },
  ];

  const activities = isZh
    ? [
        { title: "冬季大促主会场活动已上线，首小时成交破 ¥128,400", time: "10 分钟前", target: "/sales/campaigns" },
        { title: "订单网关自动完成 12 月 01 日支付宝与微信支付对账", time: "32 分钟前", target: "/console/payments" },
        { title: "3 个高周转 SKU 库存低于安全阈值，请及时补货", time: "1 小时前", target: "/sales/products" },
        { title: "新增角色「区域运营主管」并同步华东大区 14 名成员权限", time: "2 小时前", target: "/system/roles" },
      ]
    : [
        { title: "Winter Flash Sale campaign went live; first-hour GMV reached ¥128,400", time: "10m ago", target: "/sales/campaigns" },
        { title: "Payment gateway reconciled Dec 01 Alipay & WeChat Pay batches", time: "32m ago", target: "/console/payments" },
        { title: "3 high-velocity SKUs fell below safety stock threshold", time: "1h ago", target: "/sales/products" },
        { title: "Created role Regional Ops Lead and synced 14 East China accounts", time: "2h ago", target: "/system/roles" },
      ];

  return (
    <Container mode="box">
      <PageHeader
        title={intl.formatMessage({ id: "welcome.greeting" })}
        subtitle={intl.formatMessage({ id: "welcome.subtitle" })}
        extra={
          <Button type="primary" onClick={() => navigate("/console/orders")}>
            {intl.formatMessage({ id: "menu.console.orders" })}
          </Button>
        }
      />

      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} xl={6}>
          <Card size="small">
            <Statistic
              title={intl.formatMessage({ id: "welcome.kpi.gmv" })}
              value={2486920}
              prefix="¥"
              precision={0}
              className="tabular-nums"
              suffix={
                <span style={{ fontSize: "12px", color: "#16a34a", marginLeft: "6px" }}>
                  <ArrowUpOutlined /> 14.2%
                </span>
              }
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} xl={6}>
          <Card size="small">
            <Statistic
              title={intl.formatMessage({ id: "welcome.kpi.orders" })}
              value={1924}
              className="tabular-nums"
              suffix={
                <span style={{ fontSize: "12px", color: "#16a34a", marginLeft: "6px" }}>
                  <ArrowUpOutlined /> 8.6%
                </span>
              }
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} xl={6}>
          <Card size="small">
            <Statistic
              title={intl.formatMessage({ id: "welcome.kpi.conversion" })}
              value={6.84}
              precision={2}
              suffix="%"
              className="tabular-nums"
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} xl={6}>
          <Card size="small">
            <Statistic
              title={intl.formatMessage({ id: "welcome.kpi.availability" })}
              value={99.98}
              precision={2}
              suffix="%"
              className="tabular-nums"
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: "16px" }}>
        <Col xs={24} lg={16}>
          <Card title={intl.formatMessage({ id: "welcome.chart.revenue" })} size="small">
            <AppChart option={revenueOption} style={{ height: "300px", width: "100%" }} />
          </Card>
        </Col>
        <Col xs={24} lg={8}>
          <Card title={intl.formatMessage({ id: "welcome.chart.channels" })} size="small">
            <AppChart option={channelOption} style={{ height: "300px", width: "100%" }} />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: "16px" }}>
        <Col xs={24} lg={10}>
          <Card title={intl.formatMessage({ id: "welcome.shortcuts.title" })} size="small">
            <Row gutter={[12, 12]}>
              {shortcuts.map((item) => (
                <Col span={12} key={item.path}>
                  <Button
                    block
                    icon={item.icon}
                    onClick={() => navigate(item.path)}
                    style={{
                      height: "44px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "flex-start",
                    }}
                  >
                    {item.label}
                  </Button>
                </Col>
              ))}
            </Row>
          </Card>
        </Col>
        <Col xs={24} lg={14}>
          <Card title={intl.formatMessage({ id: "welcome.activity.title" })} size="small">
            <Listy
              items={activities}
              rowKey="target"
              rowHoverable={false}
              styles={{
                item: {
                  padding: "10px 0",
                  borderBottom: `1px solid ${token.colorBorderSecondary}`,
                },
              }}
              itemRender={(item) => (
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "12px",
                    width: "100%",
                  }}
                >
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: "13px", fontWeight: 500 }}>{item.title}</div>
                    <div style={{ fontSize: "12px", color: token.colorTextSecondary }} className="tabular-nums">
                      {item.time}
                    </div>
                  </div>
                  <Button
                    type="link"
                    size="small"
                    onClick={() => navigate(item.target)}
                    style={{ flexShrink: 0 }}
                  >
                    {intl.formatMessage({ id: "global.viewDetail" })}
                  </Button>
                </div>
              )}
            />
          </Card>
        </Col>
      </Row>
    </Container>
  );
}
