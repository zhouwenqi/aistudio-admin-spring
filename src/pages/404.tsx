import { Result, Button, ConfigProvider, Flex } from "antd";
import { useNavigate } from "react-router";

export default function NotFound() {
  const navigate = useNavigate();

  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: "#027ac0",
          colorLink: "#0284c7",
          colorBgBase: "#edf8ff",
          colorTextBase: "#0a2540",
        },
      }}
    >
      <Flex
        style={{ width: "100vw", height: "100vh", background: "#edf8ff" }}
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