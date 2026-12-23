import { useState } from "react";
import { App, Tag, Button, Divider, Space, theme, Popconfirm } from "antd";
import type { PopconfirmProps } from "antd";
import {
  useAvatarPopover,
  useConfigState,
  LazyAvatar,
  LazyImage,
  useBrandPopover,
} from "@adminui-dev/antd-layout";
import {
  UserOutlined,
  GroupOutlined,
  ClearOutlined,
  ThunderboltOutlined,
  AlertOutlined,
  LogoutOutlined,
  ExclamationCircleOutlined,
  CheckOutlined,
  PlusOutlined,
} from "@ant-design/icons";
import WardenLogo from "./WardenLogo";
import { useIntl } from "react-intl";
import { useNavigate } from "react-router";
import { useAuth } from "@/auth/AuthContext";
import { hasRouteAccess } from "@/auth/routeAccess";
import { routeHandleMap } from "@/routes";

const { useToken } = theme;

const boxStyles: React.CSSProperties = {
  display: "flex",
  flexFlow: "column",
  justifyContent: "flex-start",
  alignItems: "flex-start",
  maxWidth: "300px",
  minWidth: "200px",
};

const titleStyles: React.CSSProperties = {
  display: "flex",
  alignItems: "center",
  textAlign: "left",
  justifyContent: "flex-start",
  gap: "8px",
  width: "100%",
};

const titleText: React.CSSProperties = {
  flex: "1",
  display: "flex",
  flexFlow: "column",
  justifyContent: "flex-start",
  lineHeight: "1rem",
  whiteSpace: "nowrap",
  textOverflow: "ellipsis",
  width: "100%",
  overflow: "hidden",
};

const btnRootStyle: React.CSSProperties = {
  textAlign: "left",
  justifyContent: "flex-start",
};

interface BrandTeam {
  id: number;
  name: string;
  logo: string | React.ReactNode;
}

function UserPopoverPanel() {
  const { message } = App.useApp();
  const { token } = useToken();
  const { layoutConfig } = useConfigState();
  const { close } = useAvatarPopover();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const intl = useIntl();
  const isZh = intl.locale.startsWith("zh");
  const { userInfo } = layoutConfig;
  const [cacheSize, setCacheSize] = useState("2.8G");

  const s1Style: React.CSSProperties = {
    whiteSpace: "nowrap",
    textOverflow: "ellipsis",
    width: "100%",
    fontWeight: 600,
    overflow: "hidden",
  };

  const s2Style: React.CSSProperties = {
    whiteSpace: "nowrap",
    textOverflow: "ellipsis",
    width: "100%",
    overflow: "hidden",
    color: token.colorTextSecondary,
  };

  if (!userInfo) {
    return null;
  }

  let faceElement: React.ReactNode = null;
  if (userInfo.avatar) {
    if (typeof userInfo.avatar === "string") {
      faceElement = (
        <LazyAvatar shape="square" size={32} src={userInfo.avatar} alt={userInfo.uid} />
      );
    } else {
      faceElement = userInfo.avatar;
    }
  }

  const navigateAndClose = (path: string) => {
    close?.();
    navigate(path);
  };

  const onClearCache = () => {
    setCacheSize("0M");
    message.success(intl.formatMessage({ id: "profile.popover.cachecleaned" }));
    close?.();
  };

  const confirmHandler: PopconfirmProps["onConfirm"] = async () => {
    close?.();
    await logout();
    navigate("/login", { replace: true });
  };

  const canAccess = (path: string) =>
    hasRouteAccess(routeHandleMap.get(path), user).allowed;

  return (
    <div style={boxStyles}>
      <div style={titleStyles}>
        {faceElement}
        <div style={titleText}>
          <span style={s1Style}>{user ? user.realName || user.username : userInfo.uid}</span>
          <span style={s2Style}>
            {user ? `${isZh ? user.roleNameZh : user.roleNameEn} · ${user.username}` : userInfo.title}
          </span>
        </div>
      </div>
      <Divider style={{ marginTop: "12px", marginBottom: "4px" }} />
      {canAccess("/system/users") ? (
        <Button
          onClick={() => navigateAndClose("/system/users")}
          type="text"
          block
          icon={<UserOutlined />}
          styles={{ root: btnRootStyle }}
        >
          {intl.formatMessage({ id: "profile.popover.profile" })}
        </Button>
      ) : null}
      {canAccess("/console/messages") ? (
        <Button
          onClick={() => navigateAndClose("/console/messages")}
          type="text"
          block
          icon={<AlertOutlined />}
          styles={{ root: btnRootStyle }}
        >
          {intl.formatMessage({ id: "profile.popover.notice" })}
        </Button>
      ) : null}
      {canAccess("/system/advanced") ? (
        <Button
          onClick={() => navigateAndClose("/system/advanced")}
          type="text"
          block
          icon={<GroupOutlined />}
          styles={{ root: btnRootStyle }}
        >
          {intl.formatMessage({ id: "profile.popover.account" })}
        </Button>
      ) : null}
      <Button
        onClick={onClearCache}
        type="text"
        block
        icon={<ClearOutlined />}
        styles={{ root: btnRootStyle }}
      >
        <div
          style={{
            display: "flex",
            width: "100%",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <span>{intl.formatMessage({ id: "profile.popover.cacheclean" })}</span>
          <Tag
            color={cacheSize === "0M" ? "success" : "warning"}
            icon={<ExclamationCircleOutlined />}
          >
            {cacheSize}
          </Tag>
        </div>
      </Button>
      <Divider style={{ marginTop: "4px", marginBottom: "4px" }} />
      <Space style={{ marginBottom: "0px" }} separator={<Divider orientation="vertical" />}>
        <Button
          onClick={() => navigateAndClose("/system/advanced")}
          type="text"
          block
          icon={<ThunderboltOutlined />}
          styles={{ root: btnRootStyle }}
        >
          {intl.formatMessage({ id: "profile.popover.upgrade" })}
        </Button>
        <Popconfirm
          onConfirm={confirmHandler}
          title={intl.formatMessage({ id: "profile.logout.confirm.title" })}
          description={intl.formatMessage({ id: "profile.logout.confirm.description" })}
        >
          <Button type="text" block icon={<LogoutOutlined />} styles={{ root: btnRootStyle }}>
            {intl.formatMessage({ id: "profile.popover.logout" })}
          </Button>
        </Popconfirm>
      </Space>
    </div>
  );
}

const btnContentStyle: React.CSSProperties = {
  whiteSpace: "nowrap",
  textOverflow: "ellipsis",
  width: "100%",
  gap: "10px",
  overflow: "hidden",
};

function BrandPopoverPanel() {
  const { message } = App.useApp();
  const { close } = useBrandPopover();
  const { token } = useToken();
  const intl = useIntl();
  const navigate = useNavigate();
  const [activeTeamId, setActiveTeamId] = useState(1);

  const brandTeams: BrandTeam[] = [
    { id: 1, name: "admin-spring", logo: <WardenLogo size={20} color={token.colorPrimary} /> },
    { id: 2, name: "Spring Commerce", logo: "/svg/project/p1.svg" },
    { id: 3, name: "Spring Growth", logo: "/svg/project/p2.svg" },
    { id: 4, name: "Spring Ops", logo: "/svg/project/p4.svg" },
  ];

  return (
    <div style={boxStyles}>
      <h4 style={{ margin: "0px" }}>{intl.formatMessage({ id: "brand.popover.title" })}</h4>
      <Divider style={{ marginTop: "10px", marginBottom: "4px" }} />
      {brandTeams.map((item) => (
        <BrandItem
          key={item.id}
          team={item}
          selected={item.id === activeTeamId}
          onSelect={() => {
            setActiveTeamId(item.id);
            message.success(`${item.name}`);
            close?.();
          }}
        />
      ))}
      <Divider style={{ marginTop: "4px", marginBottom: "4px" }} />
      <Button
        onClick={() => {
          close?.();
          navigate("/system/departments");
        }}
        type="text"
        block
        icon={<PlusOutlined />}
        styles={{ root: btnRootStyle }}
      >
        {intl.formatMessage({ id: "brand.popover.create" })}
      </Button>
    </div>
  );
}

function BrandItem(props: { team: BrandTeam; selected?: boolean; onSelect: () => void }) {
  const { team, selected, onSelect } = props;
  const itemStyles: React.CSSProperties = {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    width: "100%",
  };
  const btnStyles = {
    root: {
      ...btnRootStyle,
      height: "36px",
    },
    content: btnContentStyle,
  };
  const icon =
    typeof team.logo === "string" ? (
      <LazyImage src={team.logo} style={{ width: "20px", height: "20px" }} alt={team.name} />
    ) : (
      team.logo
    );

  return (
    <Button type="text" block icon={icon} styles={btnStyles} onClick={onSelect}>
      <div style={itemStyles}>
        <span>{team.name}</span>
        {selected ? <CheckOutlined /> : null}
      </div>
    </Button>
  );
}

export { UserPopoverPanel, BrandPopoverPanel };
