import { LazyImage } from "@adminui-dev/antd-layout";
import type { ThemeSkin } from "@adminui-dev/antd-layout";
import { Grid } from "antd";

const { useBreakpoint } = Grid;

const skinBgStyles: React.CSSProperties = {
  position: "absolute",
  inset: "0",
};

const imgStyles: React.CSSProperties = {
  position: "absolute",
  maxWidth: "none",
  transition: "width 0.3s, height 0.3s, opacity 0.3s",
};

const ImageBackground = () => {
  const { lg } = useBreakpoint();
  return (
    <div style={skinBgStyles}>
      <LazyImage
        hasChild
        style={{ ...imgStyles, top: "0px", right: "0px" }}
        src="/images/skins/pink-romance/top-right-bg.svg"
        alt="top-right-bg.svg"
      />
      <LazyImage
        hasChild
        style={{ ...imgStyles, bottom: "0px", left: "0px" }}
        src="/images/skins/pink-romance/bottom-left-bg.svg"
        alt="bottom-left-bg.svg"
      />
      <LazyImage
        hasChild
        style={{ ...imgStyles, top: "-50px", left: lg ? "40px" : "-60px" }}
        src="/images/skins/pink-romance/center-left-bg.svg"
        alt="center-left-bg.svg"
      />
    </div>
  );
};

const skin: ThemeSkin = {
  name: "pinkRomance",
  label: "PinkRomance",
  author: "Getmini",
  description: "Romantic sakura & rose silk light wave effect",
  publishDate:"2026/12/3 02:28",
  skinType: "custom",
  layoutConfig: {
    theme: "light",
    primaryColor: "#c94a72",
    colorLink: "#d85c84",
    noneHeader: false,
    hideBorder: false,
    asideBlur: true,
    headerBlur: true,
    largeBrand: true,
    containerBlur: true,
    menuItemSelectColor: "primary",
  },
  antdToken: {
    colorBgBase: "#fdf4f6",
    colorTextBase: "#28181f",
    colorBgContainer: "#fffbfc",
    colorBorder: "#f0d8df",
    colorBorderSecondary: "#f5e4e9",
  },
  logo: "/images/skins/pink-romance/app-logo-light.svg",
  icon: "/images/skins/pink-romance/skin-icon-light.svg",
  backgroundContent: <ImageBackground />,
};

export default skin;
