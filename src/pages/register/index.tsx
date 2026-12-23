import { LockOutlined, MailOutlined, SafetyCertificateOutlined, TeamOutlined, UserOutlined } from "@ant-design/icons";
import { Alert, App, Button, Card, ConfigProvider, Form, Input, Select, theme } from "antd";
import { useEffect, useState } from "react";
import { IntlProvider, useIntl } from "react-intl";
import { Link, Navigate, useNavigate } from "react-router";
import zhCN from "@/locales/zh-CN";
import enUS from "@/locales/en-US";
import WardenLogo from "@/components/WardenLogo";
import { useAuth } from "@/auth/AuthContext";
import { ApiError } from "@/utils/apiClient";
import { getFirstAccessibleRoute } from "@/auth/routeAccess";
import { routeHandleMap } from "@/routes";

function RegisterForm() {
  const { message } = App.useApp();
  const intl = useIntl();
  const isZh = intl.locale.startsWith("zh");
  const navigate = useNavigate();
  const { user, hasUsers, register, refreshStatus } = useAuth();
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    refreshStatus();
  }, [refreshStatus]);

  if (user) {
    return <Navigate to={getFirstAccessibleRoute(routeHandleMap, user)} replace />;
  }

  const onFinish = async (values: {
    username: string;
    realName: string;
    email?: string;
    department?: string;
    password: string;
  }) => {
    setSubmitting(true);
    try {
      const { user: createdUser, isFirstUser } = await register({
        username: values.username,
        realName: values.realName,
        email: values.email,
        department: values.department,
        password: values.password,
      });
      message.success(
        isFirstUser
          ? isZh
            ? "注册成功，您已成为系统首位「超级管理员」"
            : "Registered as the initial Super Admin"
          : isZh
            ? "注册成功，已为您分配「普通用户」角色"
            : "Registered with the Regular User role"
      );
      navigate(getFirstAccessibleRoute(routeHandleMap, createdUser), { replace: true });
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : isZh ? "注册失败" : "Registration failed";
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
          maxWidth: "430px",
          borderRadius: "12px",
          background: "rgba(11, 13, 17, 0.92)",
          borderColor: "#23252d",
          backdropFilter: "blur(12px)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "18px" }}>
          <WardenLogo size={40} linearColor={["#ef4444", "#7f1d1d"]} />
          <div>
            <h1 style={{ margin: 0, fontSize: "20px", fontWeight: 700, color: "#f2f0ee" }}>
              {isZh ? "注册 admin-spring 账号" : "Create admin-spring Account"}
            </h1>
            <p style={{ margin: "2px 0 0", fontSize: "13px", color: "#a1a1aa" }}>
              {isZh ? "完成注册即可进入企业管理控制台" : "Register to access the operations console"}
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
                ? "系统初始化：首位注册用户将自动成为超级管理员"
                : "Initial Setup: First registered user becomes Super Admin"
            }
          />
        ) : (
          <Alert
            type="info"
            showIcon
            style={{ marginBottom: "16px" }}
            title={
              isZh
                ? "新注册账号默认授予「普通用户」角色"
                : "New accounts are assigned the Regular User role"
            }
          />
        )}

        <Form layout="vertical" initialValues={{ department: "Engineering" }} onFinish={onFinish}>
          <Form.Item
            name="username"
            label={intl.formatMessage({ id: "users.col.username" })}
            rules={[
              { required: true, message: isZh ? "请输入用户名" : "Please enter username" },
              {
                pattern: /^[a-zA-Z0-9_.-]{3,32}$/,
                message: isZh
                  ? "用户名需为 3-32 位字母、数字或 _.-"
                  : "3-32 chars (letters, numbers, _, ., -)",
              },
            ]}
          >
            <Input
              size="large"
              prefix={<UserOutlined />}
              placeholder={isZh ? "请输入 3-32 位英文或数字账号" : "Enter 3-32 character username"}
              autoComplete="username"
            />
          </Form.Item>

          <Form.Item
            name="realName"
            label={intl.formatMessage({ id: "users.col.realName" })}
            rules={[{ required: true, message: isZh ? "请输入姓名" : "Please enter full name" }]}
          >
            <Input
              size="large"
              prefix={<TeamOutlined />}
              placeholder={isZh ? "请输入显示姓名" : "Enter display name"}
            />
          </Form.Item>

          <Form.Item
            name="email"
            label={intl.formatMessage({ id: "users.col.email" })}
            rules={[{ type: "email", message: isZh ? "邮箱格式不正确" : "Invalid email address" }]}
          >
            <Input
              size="large"
              prefix={<MailOutlined />}
              placeholder={isZh ? "可选：name@company.com" : "Optional: name@company.com"}
              autoComplete="email"
            />
          </Form.Item>

          <Form.Item
            name="department"
            label={intl.formatMessage({ id: "users.col.department" })}
          >
            <Select
              size="large"
              options={[
                { label: isZh ? "研发中心" : "Engineering", value: "Engineering" },
                { label: isZh ? "华东运营部" : "East China Ops", value: "East China Ops" },
                { label: isZh ? "财务结算部" : "Finance", value: "Finance" },
                { label: isZh ? "市场推广部" : "Marketing", value: "Marketing" },
              ]}
            />
          </Form.Item>

          <Form.Item
            name="password"
            label={intl.formatMessage({ id: "login.password" })}
            rules={[
              { required: true, message: isZh ? "请输入登录密码" : "Please enter password" },
              { min: 6, message: isZh ? "密码至少需要 6 位" : "Password must be at least 6 characters" },
            ]}
          >
            <Input.Password
              size="large"
              prefix={<LockOutlined />}
              placeholder={isZh ? "请设置至少 6 位登录密码" : "Set password (min 6 characters)"}
              autoComplete="new-password"
            />
          </Form.Item>

          <Form.Item
            name="confirmPassword"
            label={isZh ? "确认密码" : "Confirm Password"}
            dependencies={["password"]}
            rules={[
              { required: true, message: isZh ? "请再次输入密码" : "Please confirm your password" },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (!value || getFieldValue("password") === value) {
                    return Promise.resolve();
                  }
                  return Promise.reject(
                    new Error(isZh ? "两次输入的密码不一致" : "Passwords do not match")
                  );
                },
              }),
            ]}
          >
            <Input.Password
              size="large"
              prefix={<LockOutlined />}
              placeholder={isZh ? "请再次输入密码" : "Re-enter password"}
              autoComplete="new-password"
            />
          </Form.Item>

          <Button type="primary" htmlType="submit" size="large" block loading={submitting}>
            {hasUsers === false
              ? isZh
                ? "注册超级管理员并进入"
                : "Register Super Admin & Enter"
              : isZh
                ? "注册普通用户并进入"
                : "Create Account & Enter"}
          </Button>
        </Form>

        <div style={{ marginTop: "16px", textAlign: "center", fontSize: "13px", color: "#a1a1aa" }}>
          {isZh ? "已有账号？" : "Already have an account?"}{" "}
          <Link to="/login" style={{ color: "#f87171", fontWeight: 500 }}>
            {isZh ? "返回登录" : "Sign in"}
          </Link>
        </div>
      </Card>
    </div>
  );
}

export default function RegisterPage() {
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
          <RegisterForm />
        </IntlProvider>
      </App>
    </ConfigProvider>
  );
}
