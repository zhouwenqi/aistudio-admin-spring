import { Container } from "@adminui-dev/antd-layout";
import { App, Button, Card, Form, Input, InputNumber, Select, Space, Switch, Tabs } from "antd";
import { useIntl } from "react-intl";
import { PageHeader } from "@/components/PageHeader";

export default function SystemAdvancedPage() {
  const { message } = App.useApp();
  const intl = useIntl();
  const isZh = intl.locale.startsWith("zh");
  const [form] = Form.useForm();

  const handleSave = async () => {
    await form.validateFields();
    message.success(intl.formatMessage({ id: "advanced.saveSuccess" }));
  };

  const handleReset = () => {
    form.resetFields();
    message.info(intl.formatMessage({ id: "advanced.resetSuccess" }));
  };

  return (
    <Container mode="box">
      <PageHeader
        title={intl.formatMessage({ id: "advanced.title" })}
        subtitle={intl.formatMessage({ id: "advanced.subtitle" })}
        extra={
          <Space>
            <Button onClick={handleReset}>{intl.formatMessage({ id: "global.reset" })}</Button>
            <Button type="primary" onClick={handleSave}>
              {intl.formatMessage({ id: "global.save" })}
            </Button>
          </Space>
        }
      />

      <Card size="small">
        <Form
          form={form}
          layout="vertical"
          style={{ maxWidth: "680px" }}
          initialValues={{
            siteName: "admin-spring",
            domain: "https://spring.adminui.dev",
            defaultRegion: "cn-hangzhou",
            maintenanceMode: false,
            sessionTimeoutMin: 120,
            enforceMfa: true,
            ipWhitelist: "10.0.0.0/8, 192.168.1.0/24",
            smsProvider: "aliyun",
            webhookUrl: "https://hooks.admin-spring.dev/v1/events",
            auditRetentionDays: 180,
          }}
        >
          <Tabs
            items={[
              {
                key: "general",
                label: intl.formatMessage({ id: "advanced.tab.general" }),
                children: (
                  <>
                    <Form.Item name="siteName" label={isZh ? "系统名称" : "Platform Name"} rules={[{ required: true }]}>
                      <Input />
                    </Form.Item>
                    <Form.Item name="domain" label={isZh ? "控制台访问域名" : "Console Base URL"} rules={[{ required: true }]}>
                      <Input />
                    </Form.Item>
                    <Form.Item name="defaultRegion" label={isZh ? "默认主区域节点" : "Primary Cluster Region"}>
                      <Select
                        options={[
                          { label: isZh ? "华东 1（杭州）" : "China East 1 (Hangzhou)", value: "cn-hangzhou" },
                          { label: isZh ? "华东 2（上海）" : "China East 2 (Shanghai)", value: "cn-shanghai" },
                          { label: isZh ? "华南 1（深圳）" : "China South 1 (Shenzhen)", value: "cn-shenzhen" },
                        ]}
                      />
                    </Form.Item>
                    <Form.Item
                      name="maintenanceMode"
                      valuePropName="checked"
                      label={isZh ? "维护模式（只读冻结）" : "Maintenance Mode (Read-Only)"}
                    >
                      <Switch />
                    </Form.Item>
                  </>
                ),
              },
              {
                key: "security",
                label: intl.formatMessage({ id: "advanced.tab.security" }),
                children: (
                  <>
                    <Form.Item name="sessionTimeoutMin" label={isZh ? "会话超时时间（分钟）" : "Session Timeout (Minutes)"}>
                      <InputNumber min={15} max={1440} style={{ width: "200px" }} />
                    </Form.Item>
                    <Form.Item
                      name="enforceMfa"
                      valuePropName="checked"
                      label={isZh ? "强制管理员开启双因素验证 (2FA)" : "Enforce Admin 2FA"}
                    >
                      <Switch />
                    </Form.Item>
                    <Form.Item name="ipWhitelist" label={isZh ? "后台管理 IP 白名单" : "Admin Access IP Allowlist"}>
                      <Input.TextArea rows={3} />
                    </Form.Item>
                  </>
                ),
              },
              {
                key: "gateway",
                label: intl.formatMessage({ id: "advanced.tab.gateway" }),
                children: (
                  <>
                    <Form.Item name="smsProvider" label={isZh ? "默认短信通道商" : "Default SMS Gateway"}>
                      <Select
                        options={[
                          { label: "Aliyun Cloud SMS", value: "aliyun" },
                          { label: "Tencent Cloud SMS", value: "tencent" },
                          { label: "Huawei Cloud SMS", value: "huawei" },
                        ]}
                      />
                    </Form.Item>
                    <Form.Item name="webhookUrl" label={isZh ? "全局事件 Webhook 回调地址" : "Event Webhook Endpoint"}>
                      <Input />
                    </Form.Item>
                    <Form.Item name="auditRetentionDays" label={isZh ? "审计日志留存天数" : "Audit Log Retention (Days)"}>
                      <InputNumber min={30} max={3650} style={{ width: "200px" }} />
                    </Form.Item>
                  </>
                ),
              },
            ]}
          />
        </Form>
      </Card>
    </Container>
  );
}
