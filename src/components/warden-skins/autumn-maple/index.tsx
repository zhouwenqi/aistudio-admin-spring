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
        src="/images/skins/autumn-maple/top-right-bg.svg"
        alt="top-right-bg.svg"
      />
      <LazyImage
        hasChild
        style={{ ...imgStyles, bottom: "0px", left: "0px" }}
        src="/images/skins/autumn-maple/bottom-left-bg.svg"
        alt="bottom-left-bg.svg"
      />
      <LazyImage
        hasChild
        style={{ ...imgStyles, top: "-50px", left: lg ? "40px" : "-60px" }}
        src="/images/skins/autumn-maple/center-left-bg.svg"
        alt="center-left-bg.svg"
      />
    </div>
  );
};

const skin: ThemeSkin = {
  name: "autumnMaple",
  label: "AutumnMaple",
  author: "Gemini",
  description: "Crisp autumn maple leaves, golden ginkgo, wheat & acorns theme",
  publishDate: "2026/12/7 02:32",
  skinType: "custom",
  layoutConfig: {
    theme: "light",
    primaryColor: "#c2410c",
    colorLink: "#d97706",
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
    colorBgBase: "#fbf6ef",
    colorTextBase: "#271911",
    colorBgContainer: "#fffcf7",
    colorBorder: "#ead9c8",
    colorBorderSecondary: "#f2e5d7",
  },
  logo: "/images/skins/autumn-maple/app-logo-light.svg",
  icon: "/images/skins/autumn-maple/skin-icon-light.svg",
  backgroundContent: <ImageBackground />,
};

export default skin;
