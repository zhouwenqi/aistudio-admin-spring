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
        src="/images/skins/spring-vitality/top-right-bg.svg"
        alt="top-right-bg.svg"
      />
      <LazyImage
        hasChild
        style={{ ...imgStyles, bottom: "0px", left: "0px" }}
        src="/images/skins/spring-vitality/bottom-left-bg.svg"
        alt="bottom-left-bg.svg"
      />
      <LazyImage
        hasChild
        style={{ ...imgStyles, top: "-50px", left: lg ? "40px" : "-60px" }}
        src="/images/skins/spring-vitality/center-left-bg.svg"
        alt="center-left-bg.svg"
      />
    </div>
  );
};

const skin: ThemeSkin = {
  name: "springVitality",
  label: "SpringVitality",
  author: "Gemini",
  description: "Vibrant spring meadow, sunbeams, and botanical foliage theme",
  publishDate:"2026/12/6 01:43",
  skinType: "custom",
  layoutConfig: {
    theme: "light",
    primaryColor: "#1f8a4c",
    colorLink: "#28a35b",
    noneHeader: false,
    hideBorder: false,
    asideBlur: true,
    headerBlur: true,
    largeBrand: true,
    containerBlur: true,
    menuItemSelectColor: "primary",
  },
  antdToken: {
    colorBgBase: "#f2f9f4",
    colorTextBase: "#132419",
    colorBgContainer: "#fafdfb",
    colorBorder: "#cfe5d6",
    colorBorderSecondary: "#dfeee3",
  },
  logo: "/images/skins/spring-vitality/app-logo-light.svg",
  icon: "/images/skins/spring-vitality/skin-icon-light.svg",
  backgroundContent: <ImageBackground />,
};

export default skin;
