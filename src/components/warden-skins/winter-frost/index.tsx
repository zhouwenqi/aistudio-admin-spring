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
        src="/images/skins/winter-frost/top-right-bg.svg"
        alt="top-right-bg.svg"
      />
      <LazyImage
        hasChild
        style={{ ...imgStyles, bottom: "0px", left: "0px" }}
        src="/images/skins/winter-frost/bottom-left-bg.svg"
        alt="bottom-left-bg.svg"
      />
      <LazyImage
        hasChild
        style={{ ...imgStyles, top: "-50px", left: lg ? "40px" : "-60px" }}
        src="/images/skins/winter-frost/center-left-bg.svg"
        alt="center-left-bg.svg"
      />
    </div>
  );
};

const skin: ThemeSkin = {
  name: "winterFrost",
  label: "WinterFrost",
  author: "Gemini",
  description: "Crisp arctic snowflakes, alpine snow-capped peaks & frosted pine theme",
  publishDate:"2026/12/7 02:48",
  skinType: "custom",
  layoutConfig: {
    theme: "light",
    primaryColor: "#334e7b",
    colorLink: "#4b6ea8",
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
    colorBgBase: "#f3f6fb",
    colorTextBase: "#111927",
    colorBgContainer: "#fbfcfe",
    colorBorder: "#d5dfed",
    colorBorderSecondary: "#e4ebf5",
  },
  logo: "/images/skins/winter-frost/app-logo-light.svg",
  icon: "/images/skins/winter-frost/skin-icon-light.svg",
  backgroundContent: <ImageBackground />,
};

export default skin;
