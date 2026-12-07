import { LazyImage } from "@adminui-dev/antd-layout";
import type { ThemeSkin } from "@adminui-dev/antd-layout";
import { Grid } from "antd";

const { useBreakpoint } = Grid;

const skinBgStyles: React.CSSProperties = {
  position: "absolute",
  inset: "0",
  background:
    "radial-gradient(circle at 60% 34%, rgba(28, 66, 98, 0.52) 0%, rgba(15, 38, 60, 0.36) 40%, rgba(5, 11, 20, 0.82) 78%, #03060b 100%), radial-gradient(circle at 36% 62%, rgba(22, 54, 82, 0.32) 0%, rgba(8, 18, 30, 0.18) 52%, transparent 80%), linear-gradient(180deg, #040911 0%, #091828 48%, #04080e 100%)",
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
        src="/images/skins/midnight-owl/top-right-bg.svg"
        alt="top-right-bg.svg"
      />
      <LazyImage
        hasChild
        style={{ ...imgStyles, bottom: "0px", left: "0px" }}
        src="/images/skins/midnight-owl/bottom-left-bg.svg"
        alt="bottom-left-bg.svg"
      />
      <LazyImage
        hasChild
        style={{ ...imgStyles, top: "-50px", left: lg ? "40px" : "-60px" }}
        src="/images/skins/midnight-owl/center-left-bg.svg"
        alt="center-left-bg.svg"
      />
    </div>
  );
};

const skin: ThemeSkin = {
  name: "midnightOwl",
  label: "MidnightOwl",
  author: "Gemini",
  description:
    "Starry midnight sky, glowing harvest-amber moon, horned owl & bare winter branches dark theme",
  publishDate: "2026/12/7 16:02",
  skinType: "custom",
  layoutConfig: {
    theme: "dark",
    primaryColor: "#bf4b12",
    colorLink: "#f59e0b",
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
    colorBgBase: "#060c15",
    colorTextBase: "#ebf0f6",
    colorBgContainer: "#0d1726",
    colorBgElevated: "#121f31",
    colorBorder: "#1e2f44",
    colorBorderSecondary: "#162334",
  },
  logo: "/images/skins/midnight-owl/app-logo-light.svg",
  icon: "/images/skins/midnight-owl/skin-icon-light.svg",
  backgroundContent: <ImageBackground />,
};

export default skin;
