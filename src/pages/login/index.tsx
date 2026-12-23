import { LockOutlined, SafetyCertificateOutlined, UserOutlined } from "@ant-design/icons";
import { Alert, App, Button, Card, ConfigProvider, Form, Input, theme } from "antd";
import { useEffect, useState } from "react";
import { IntlProvider, useIntl } from "react-intl";
import { Link, Navigate, useLocation, useNavigate } from "react-router";
import zhCN from "@/locales/zh-CN";
import enUS from "@/locales/en-US";
import WardenLogo from "@/components/WardenLogo";
import { useAuth } from "@/auth/AuthContext";
import { ApiError } from "@/utils/apiClient";
import { getFirstAccessibleRoute } from "@/auth/routeAccess";
import { routeHandleMap } from "@/routes";

function LoginForm() {
  const { message } = App.useApp();
  const intl = useIntl();
  const isZh = intl.locale.startsWith("zh");
  const navigate = useNavigate();
  const location = useLocation();
  const { user, hasUsers, login, refreshStatus } = useAuth();
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    refreshStatus();
  }, [refreshStatus]);

  if (user) {
    const from = (location.state as { from?: string } | null)?.from;
    const target = from && from !== "/login" ? from : getFirstAccessibleRoute(routeHandleMap, user);
    return <Navigate to={target} replace />;
  }

  const onFinish = async (values: { username: string; password: string }) => {
    setSubmitting(true);
    try {
      const signedInUser = await login(values.username, values.password);
      message.success(intl.formatMessage({ id: "login.success" }));
      const from = (location.state as { from?: string } | null)?.from;
      const target =
        from && from !== "/login"
          ? from
          : getFirstAccessibleRoute(routeHandleMap, signedInUser);
      navigate(target, { replace: true });
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : isZh ? "登录失败" : "Login failed";
      message.error(msg);
    } finally {
      setSubmitting(false);
    }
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
        <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "20px" }}>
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

        {hasUsers === false ? (
          <Alert
            type="warning"
            showIcon
            icon={<SafetyCertificateOutlined />}
            style={{ marginBottom: "16px" }}
            title={
              isZh
                ? "系统暂无用户，请先注册首位超级管理员"
                : "No users yet — register the first Super Admin"
            }
            action={
              <Link to="/register">
                <Button size="small" type="primary">
                  {isZh ? "立即注册" : "Register"}
                </Button>
              </Link>
            }
          />
        ) : null}

        <Form layout="vertical" onFinish={onFinish}>
          <Form.Item
            name="username"
            label={intl.formatMessage({ id: "login.username" })}
            rules={[{ required: true, message: isZh ? "请输入账号" : "Please enter username" }]}
          >
            <Input
              size="large"
              prefix={<UserOutlined />}
              placeholder={intl.formatMessage({ id: "login.username.placeholder" })}
              autoComplete="username"
            />
          </Form.Item>
          <Form.Item
            name="password"
            label={intl.formatMessage({ id: "login.password" })}
            rules={[{ required: true, message: isZh ? "请输入密码" : "Please enter password" }]}
          >
            <Input.Password
              size="large"
              prefix={<LockOutlined />}
              placeholder={intl.formatMessage({ id: "login.password.placeholder" })}
              autoComplete="current-password"
            />
          </Form.Item>
          <Button type="primary" htmlType="submit" size="large" block loading={submitting}>
            {intl.formatMessage({ id: "login.submit" })}
          </Button>
        </Form>

        <div style={{ marginTop: "16px", textAlign: "center", fontSize: "13px", color: "#a1a1aa" }}>
          {isZh ? "还没有账号？" : "Need an account?"}{" "}
          <Link to="/register" style={{ color: "#f87171", fontWeight: 500 }}>
            {isZh
              ? hasUsers === false
                ? "注册超级管理员"
                : "注册普通用户"
              : hasUsers === false
                ? "Register Super Admin"
                : "Create account"}
          </Link>
        </div>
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
      <App>
        <IntlProvider locale={savedLocale} messages={messages}>
          <LoginForm />
        </IntlProvider>
      </App>
    </ConfigProvider>
  );
}
