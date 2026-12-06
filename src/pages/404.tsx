import { Result, Button, ConfigProvider, Flex } from "antd";
import { useNavigate } from "react-router";

export default function NotFound() {
  const navigate = useNavigate();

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
      <Flex
        style={{ width: "100vw", height: "100vh", background: "#fbf6ef" }}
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