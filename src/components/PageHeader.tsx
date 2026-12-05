import { theme } from "antd";

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  extra?: React.ReactNode;
}

export function PageHeader({ title, subtitle, extra }: PageHeaderProps) {
  const { token } = theme.useToken();

  return (
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        alignItems: "flex-end",
        justifyContent: "space-between",
        gap: "16px",
        paddingBottom: "16px",
        marginBottom: "20px",
        borderBottom: `1px solid ${token.colorBorderSecondary}`,
      }}
    >
      <div style={{ minWidth: 0 }}>
        <h1
          style={{
            margin: 0,
            fontSize: "22px",
            lineHeight: 1.3,
            fontWeight: 600,
            color: token.colorText,
            letterSpacing: "-0.01em",
          }}
        >
          {title}
        </h1>
        {subtitle ? (
          <p
            style={{
              margin: "4px 0 0",
              fontSize: "13px",
              lineHeight: 1.5,
              color: token.colorTextSecondary,
            }}
          >
            {subtitle}
          </p>
        ) : null}
      </div>
      {extra ? (
        <div style={{ display: "flex", alignItems: "center", gap: "8px", flexShrink: 0 }}>
          {extra}
        </div>
      ) : null}
    </div>
  );
}
