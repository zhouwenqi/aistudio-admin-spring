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
        src="/images/skins/cool-summer/top-right-bg.svg"
        alt="top-right-bg.svg"
      />
      <LazyImage
        hasChild
        style={{ ...imgStyles, bottom: "0px", left: "0px" }}
        src="/images/skins/cool-summer/bottom-left-bg.svg"
        alt="bottom-left-bg.svg"
      />
      <LazyImage
        hasChild
        style={{ ...imgStyles, top: "-50px", left: lg ? "40px" : "-60px" }}
        src="/images/skins/cool-summer/center-left-bg.svg"
        alt="center-left-bg.svg"
      />
    </div>
  );
};

const skin: ThemeSkin = {
  name: "coolSummer",
  label: "CoolSummer",
  author: "Gemini",
  description: "Refreshing sky-blue lagoon ripples, sailboat, sea coral & ice-crystal theme",
  publishDate: "2026/12/7 08:40",
  skinType: "custom",
  layoutConfig: {
    theme: "light",
    primaryColor: "#027ac0",
    colorLink: "#0284c7",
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
    colorBgBase: "#edf8ff",
    colorTextBase: "#0a2540",
    colorBgContainer: "#fafdff",
    colorBorder: "#c4e4fa",
    colorBorderSecondary: "#daf0fe",
  },
  logo: "/images/skins/cool-summer/app-logo-light.svg",
  icon: "/images/skins/cool-summer/skin-icon-light.svg",
  backgroundContent: <ImageBackground />,
};

export default skin;
