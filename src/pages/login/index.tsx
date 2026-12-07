import { LockOutlined, UserOutlined } from "@ant-design/icons";
import { Button, Card, Checkbox, ConfigProvider, Form, Input, message, theme } from "antd";
import { useState } from "react";
import { IntlProvider, useIntl } from "react-intl";
import { useNavigate } from "react-router";
import zhCN from "@/locales/zh-CN";
import enUS from "@/locales/en-US";
import WardenLogo from "@/components/WardenLogo";

function LoginForm() {
  const intl = useIntl();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);

  const onFinish = () => {
    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      message.success(intl.formatMessage({ id: "login.success" }));
      navigate("/welcome");
    }, 250);
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "24px",
        background:
          "radial-gradient(circle at 72% 24%, rgba(185, 28, 28, 0.16), transparent 38%), radial-gradient(circle at 30% 66%, rgba(14, 33, 60, 0.34), transparent 52%), linear-gradient(180deg, #03060b 0%, #06101e 52%, #03060c 100%)",
      }}
    >
      <Card
        style={{
          width: "100%",
          maxWidth: "400px",
          borderRadius: "12px",
          background: "rgba(11, 13, 17, 0.9)",
          borderColor: "#23252d",
          backdropFilter: "blur(12px)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "24px" }}>
          <WardenLogo size={40} linearColor={["#ef4444", "#7f1d1d"]} />
          <div>
            <h1 style={{ margin: 0, fontSize: "20px", fontWeight: 700, color: "#f2f0ee" }}>
              {intl.formatMessage({ id: "login.title" })}
            </h1>
            <p style={{ margin: "2px 0 0", fontSize: "13px", color: "#a1a1aa" }}>
              {intl.formatMessage({ id: "login.subtitle" })}
            </p>
          </div>
        </div>

        <Form
          layout="vertical"
          initialValues={{ username: "admin", password: "••••••••", remember: true }}
          onFinish={onFinish}
        >
          <Form.Item
            name="username"
            label={intl.formatMessage({ id: "login.username" })}
            rules={[{ required: true }]}
          >
            <Input
              size="large"
              prefix={<UserOutlined />}
              placeholder={intl.formatMessage({ id: "login.username.placeholder" })}
            />
          </Form.Item>
          <Form.Item
            name="password"
            label={intl.formatMessage({ id: "login.password" })}
            rules={[{ required: true }]}
          >
            <Input.Password
              size="large"
              prefix={<LockOutlined />}
              placeholder={intl.formatMessage({ id: "login.password.placeholder" })}
            />
          </Form.Item>
          <Form.Item name="remember" valuePropName="checked">
            <Checkbox>{intl.formatMessage({ id: "login.remember" })}</Checkbox>
          </Form.Item>
          <Button type="primary" htmlType="submit" size="large" block loading={submitting}>
            {intl.formatMessage({ id: "login.submit" })}
          </Button>
        </Form>
      </Card>
    </div>
  );
}

export default function LoginPage() {
  const savedLocale = localStorage.getItem("adminui-locale") || "zh-CN";
  const messages = savedLocale === "en-US" ? enUS : zhCN;

  return (
    <ConfigProvider
      theme={{
        algorithm: theme.darkAlgorithm,
        token: {
          colorPrimary: "#c82323",
          colorLink: "#f87171",
          colorBgBase: "#050609",
          colorTextBase: "#f2f0ee",
          colorBgContainer: "#0b0d11",
          colorBorder: "#23252d",
        },
      }}
    >
      <IntlProvider locale={savedLocale} messages={messages}>
        <LoginForm />
      </IntlProvider>
    </ConfigProvider>
  );
}
