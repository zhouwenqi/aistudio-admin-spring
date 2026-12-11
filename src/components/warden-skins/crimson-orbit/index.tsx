import { LazyImage } from "@adminui-dev/antd-layout";
import type { ThemeSkin } from "@adminui-dev/antd-layout";
import { Grid } from "antd";

const { useBreakpoint } = Grid;

const skinBgStyles: React.CSSProperties = {
  position: "absolute",
  inset: "0",
  background:
    "radial-gradient(circle at 82% 24%, rgba(127, 29, 29, 0.2) 0%, rgb(26 29 35 / 28%) 38%, rgba(4, 8, 16, 0.92) 78%, rgb(3, 6, 11) 100%), radial-gradient(circle at 62% 52%, rgba(14, 33, 60, 0.32) 0%, rgba(7, 16, 30, 0.16) 46%, transparent 74%), radial-gradient(circle at 26% 36%, rgba(11, 25, 46, 0.26) 0%, transparent 56%), linear-gradient(rgb(3, 6, 11) 0%, rgb(6, 16, 30) 50%, rgb(3, 6, 12) 100%);",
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
        src="/images/skins/crimson-orbit/top-right-bg.svg"
        alt="top-right-bg.svg"
      />
      <LazyImage
        hasChild
        style={{ ...imgStyles, top: "-140px", right: "0px" }}
        src="/images/skins/crimson-orbit/bottom-right-bg.svg"
        alt="bottom-right-bg.svg"
      />
      <LazyImage
        hasChild
        style={{ ...imgStyles, bottom: "0px", left: "0px" }}
        src="/images/skins/crimson-orbit/bottom-left-bg.svg"
        alt="bottom-left-bg.svg"
      />
      <LazyImage
        hasChild
        style={{ ...imgStyles, top: "-50px", left: lg ? "40px" : "-60px" }}
        src="/images/skins/crimson-orbit/center-left-bg.svg"
        alt="center-left-bg.svg"
      />
    </div>
  );
};

const skin: ThemeSkin = {
  name: "crimsonOrbit",
  label: "CrimsonOrbit",
  author: "Gemini",
  description:
    "Deep-space obsidian void, colossal rising crimson Mars horizon, falling meteor streaks & rocky ridge explorer dark theme",
  publishDate: "2026/12/7 17:00",
  skinType: "custom",
  layoutConfig: {
    theme: "dark",
    primaryColor: "#c82323",
    colorLink: "#f87171",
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
    colorBgBase: "#050609",
    colorTextBase: "#f2f0ee",
    colorBgContainer: "#0b0d11",
    colorBgElevated: "#13151b",
    colorBorder: "#23252d",
    colorBorderSecondary: "#171920",
  },
  logo: "/images/skins/crimson-orbit/app-logo-light.svg",
  icon: "/images/skins/crimson-orbit/skin-icon-light.svg",
  backgroundContent: <ImageBackground />,
};

export default skin;
