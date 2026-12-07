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
        src="/images/skins/vintage-brown/top-right-bg.svg"
        alt="top-right-bg.svg"
      />
      <LazyImage
        hasChild
        style={{ ...imgStyles, bottom: "0px", left: "0px" }}
        src="/images/skins/vintage-brown/bottom-left-bg.svg"
        alt="bottom-left-bg.svg"
      />
      <LazyImage
        hasChild
        style={{ ...imgStyles, top: "-50px", left: lg ? "40px" : "-60px" }}
        src="/images/skins/vintage-brown/center-left-bg.svg"
        alt="center-left-bg.svg"
      />
    </div>
  );
};

const skin: ThemeSkin = {
  name: "vintageBrown",
  label: "VintageBrown",
  author: "Gemini",
  description: "Warm vintage walnut & parchment wave effect",
  publishDate:"2026/12/4 05:32",
  skinType: "custom",
  layoutConfig: {
    theme: "light",
    primaryColor: "#8b4513",
    colorLink: "#a0522d",
    noneHeader: false,
    hideBorder: false,
    asideBlur: true,
    headerBlur: true,
    largeBrand: true,
    containerBlur: true,
    menuItemSelectColor: "primary",
  },
  antdToken: {
    colorBgBase: "#f5efe6",
    colorTextBase: "#241912",
    colorBgContainer: "#fbf8f3",
    colorBorder: "#dfd3c3",
    colorBorderSecondary: "#e8dfd1",
  },
  logo: "/images/skins/vintage-brown/app-logo-light.svg",
  icon: "/images/skins/vintage-brown/skin-icon-light.svg",
  backgroundContent: <ImageBackground />,
};

export default skin;
