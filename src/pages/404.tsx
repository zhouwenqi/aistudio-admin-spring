import { Result, Button, ConfigProvider, Flex, theme } from "antd";
import { useNavigate } from "react-router";

export default function NotFound() {
  const navigate = useNavigate();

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
          status="404"
          title="404"
          subTitle="Oops! The page you visited does not exist."
          extra={
            <Button type="primary" onClick={() => navigate("/welcome")}>
              Back Home
            </Button>
          }
        />
      </Flex>
    </ConfigProvider>
  );
}