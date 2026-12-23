import { Button, ConfigProvider, Flex, Result, Space, theme } from "antd";
import { useIntl, IntlProvider } from "react-intl";
import { useLocation, useNavigate } from "react-router";
import enUS from "@/locales/en-US";
import zhCN from "@/locales/zh-CN";
import { useAuth } from "@/auth/AuthContext";
import { getFirstAccessibleRoute } from "@/auth/routeAccess";
import { routeHandleMap } from "@/routes";

function ForbiddenContent() {
  const intl = useIntl();
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const isZh = intl.locale.startsWith("zh");
  const fromPath = (location.state as { from?: string } | null)?.from;

  const handleBackHome = () => {
    const target = getFirstAccessibleRoute(routeHandleMap, user);
    navigate(target === "/403" ? "/login" : target);
  };

  const handleSwitchAccount = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  return (
    <Flex
      style={{
        width: "100vw",
        height: "100vh",
        background:
          "radial-gradient(circle at 60% 36%, rgba(127, 29, 29, 0.16), transparent 52%), #030508",
      }}
      align="center"
      justify="center"
    >
      <Result
        status="403"
        title="403"
        subTitle={
          fromPath
            ? isZh
              ? `当前角色暂无权限访问页面：${fromPath}`
              : `Your current role does not have permission to access: ${fromPath}`
            : isZh
              ? "抱歉，您当前的角色没有权限访问该页面。"
              : "Sorry, you are not authorized to access this page."
        }
        extra={
          <Space>
            <Button type="primary" onClick={handleBackHome}>
              {isZh ? "返回工作台" : "Back Home"}
            </Button>
            <Button onClick={handleSwitchAccount}>
              {isZh ? "切换账号" : "Switch Account"}
            </Button>
          </Space>
        }
      />
    </Flex>
  );
}

export default function ForbiddenPage() {
  const savedLocale = localStorage.getItem("adminui-locale") || "zh-CN";
  const messages = savedLocale === "en-US" ? enUS : zhCN;

  return (
    <ConfigProvider
      theme={{
        algorithm: theme.darkAlgorithm,
        token: {
          colorPrimary: "#c82323",
          colorLink: "#f87171",
          colorBgBase: "#030508",
          colorTextBase: "#edeff3",
          colorBgContainer: "#090c12",
          colorBorder: "#1b212c",
        },
      }}
    >
      <IntlProvider locale={savedLocale} messages={messages}>
        <ForbiddenContent />
      </IntlProvider>
    </ConfigProvider>
  );
}
