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
        src="/images/skins/smoky-purple/top-right-bg.svg"
        alt="top-right-bg.svg"
      />
      <LazyImage
        hasChild
        style={{ ...imgStyles, bottom: "0px", left: "0px" }}
        src="/images/skins/smoky-purple/bottom-left-bg.svg"
        alt="bottom-left-bg.svg"
      />
      <LazyImage
        hasChild
        style={{ ...imgStyles, top: "-50px", left: lg ? "40px" : "-60px" }}
        src="/images/skins/smoky-purple/center-left-bg.svg"
        alt="center-left-bg.svg"
      />
    </div>
  );
};

const skin: ThemeSkin = {
  name: "smokyPurple",
  label: "SmokyPurple",
  author: "Gemini",
  description: "Misty smoky-purple mountain valley, pine forest silhouettes & glowing moon orb theme",
  publishDate: "2026/12/7 15:02",
  skinType: "custom",
  layoutConfig: {
    theme: "light",
    primaryColor: "#6b4c8c",
    colorLink: "#7e5ca3",
    noneHeader: false,
    hideBorder: false,
    asideBlur: true,
    headerBlur: true,
    largeBrand: true,
    containerBlur: true,
    hideTitle: true,
    menuItemSelectColor: "primary",
  },
  antdToken: {
    colorBgBase: "#f5f1f8",
    colorTextBase: "#1f162b",
    colorBgContainer: "#fcfafe",
    colorBorder: "#e2d7ec",
    colorBorderSecondary: "#ece4f3",
  },
  logo: "/images/skins/smoky-purple/app-logo-light.svg",
  icon: "/images/skins/smoky-purple/skin-icon-light.svg",
  backgroundContent: <ImageBackground />,
};

export default skin;
