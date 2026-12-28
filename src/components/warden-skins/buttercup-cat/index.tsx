import { LazyImage } from "@adminui-dev/antd-layout";
import type { ThemeSkin } from "@adminui-dev/antd-layout";
import { Grid } from "antd";

const { useBreakpoint } = Grid;

const skinBgStyles: React.CSSProperties = {
  position: "absolute",
  inset: "0",
  overflow: "hidden",
  pointerEvents: "none",
  background:
    "radial-gradient(circle at 82% 14%, rgba(255, 206, 61, 0.08) 0%, transparent 42%), radial-gradient(circle at 18% 82%, rgba(242, 184, 75, 0.08) 0%, transparent 46%), radial-gradient(circle at 88% 88%, rgba(124, 135, 101, 0.06) 0%, transparent 40%), linear-gradient(180deg, #fcf6e8 0%, #fbf4e3 55%, #f9f0dc 100%)",
};

const imgStyles: React.CSSProperties = {
  position: "absolute",
  maxWidth: "none",
  userSelect: "none",
  pointerEvents: "none",
  transition: "width 0.3s, height 0.3s, opacity 0.3s",
};

const ImageBackground = () => {
  const { lg, xl } = useBreakpoint();
  return (
    <div style={skinBgStyles}>
      <LazyImage
        hasChild
        style={{
          ...imgStyles,
          top: "50%",
          transform: "translateY(-50%)",
          left: "0px",
          width: xl ? "165px" : lg ? "145px" : "115px",
          opacity: 0.78,
        }}
        src="/images/skins/buttercup-cat/center-left-bg.webp"
        alt="center-left-bg.webp"
      />
      <LazyImage
        hasChild
        style={{
          ...imgStyles,
          top: "0px",
          right: "0px",
          width: xl ? "265px" : lg ? "225px" : "175px",
          opacity: 0.96,
        }}
        src="/images/skins/buttercup-cat/top-right-bg.webp"
        alt="top-right-bg.webp"
      />
      <LazyImage
        hasChild
        style={{
          ...imgStyles,
          bottom: "0px",
          left: "0px",
          width: xl ? "310px" : lg ? "285px" : "200px",
          opacity: 0.96,
        }}
        src="/images/skins/buttercup-cat/bottom-left-bg.webp"
        alt="bottom-left-bg.webp"
      />
      <LazyImage
        hasChild
        style={{
          ...imgStyles,
          bottom: "0px",
          right: "0px",
          width: xl ? "305px" : lg ? "265px" : "195px",
          opacity: 0.98,
        }}
        src="/images/skins/buttercup-cat/bottom-right-bg.webp"
        alt="bottom-right-bg.webp"
      />
    </div>
  );
};

const skin: ThemeSkin = {
  name: "buttercupCat",
  label: "ButtercupCat",
  author: "Gemini",
  description:
    "Warm vanilla-cream matte gouache theme with golden buttercup blossoms, falling petals, and a curious espresso cat",
  publishDate: "2026/12/24 04:15",
  skinType: "custom",
  layoutConfig: {
    theme: "light",
    primaryColor: "#38271e",
    colorLink: "#c07a14",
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
    colorBgBase: "#fbf5e8",
    colorTextBase: "#2f221b",
    colorBgContainer: "#fffdf8",
    colorBgElevated: "#fffef9",
    colorBorder: "#e4d8c1",
    colorBorderSecondary: "#efe6d4",
  },
  logo: "/images/skins/buttercup-cat/app-logo-light.webp",
  icon: "/images/skins/buttercup-cat/skin-icon-light.webp",
  backgroundContent: <ImageBackground />,
};

export default skin;
