import { LockOutlined, UserOutlined } from "@ant-design/icons";
import { Button, Card, Checkbox, ConfigProvider, Form, Input, message } from "antd";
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
          "radial-gradient(circle at 85% 15%, rgba(194, 65, 12, 0.16), transparent 45%), radial-gradient(circle at 12% 85%, rgba(245, 158, 11, 0.20), transparent 42%), #fbf6ef",
      }}
    >
      <Card
        style={{
          width: "100%",
          maxWidth: "400px",
          borderRadius: "12px",
          borderColor: "rgba(194, 65, 12, 0.20)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "24px" }}>
          <WardenLogo size={40} color="#c2410c" />
          <div>
            <h1 style={{ margin: 0, fontSize: "20px", fontWeight: 700, color: "#271911" }}>
              {intl.formatMessage({ id: "login.title" })}
            </h1>
            <p style={{ margin: "2px 0 0", fontSize: "13px", color: "#664c3b" }}>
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
        token: {
          colorPrimary: "#c2410c",
          colorLink: "#d97706",
          colorBgBase: "#fbf6ef",
          colorTextBase: "#271911",
        },
      }}
    >
      <IntlProvider locale={savedLocale} messages={messages}>
        <LoginForm />
      </IntlProvider>
    </ConfigProvider>
  );
}
