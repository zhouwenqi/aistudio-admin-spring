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
    "radial-gradient(circle at 78% 16%, rgba(93, 133, 99, 0.08) 0%, transparent 46%), radial-gradient(circle at 18% 82%, rgba(154, 174, 139, 0.09) 0%, transparent 48%), linear-gradient(180deg, #f8f2e9 0%, #f5ede1 55%, #f4ebde 100%)",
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
          top: "0px",
          right: "0px",
          width: xl ? "540px" : lg ? "460px" : "320px",
          opacity: 0.92,
        }}
        src="/images/skins/moss-wash/top-right-bg.webp"
        alt="top-right-bg.webp"
      />
      <LazyImage
        hasChild
        style={{
          ...imgStyles,
          top: "92px",
          left: lg ? "16px" : "-80px",
          width: lg ? "460px" : "360px",
          opacity: 0.72,
        }}
        src="/images/skins/moss-wash/center-left-bg.webp"
        alt="center-left-bg.webp"
      />
      <LazyImage
        hasChild
        style={{
          ...imgStyles,
          bottom: "0px",
          left: "0px",
          width: xl ? "348px" : lg ? "348px" : "240px",
          opacity: 0.94,
        }}
        src="/images/skins/moss-wash/bottom-left-bg.webp"
        alt="bottom-left-bg.webp"
      />
      <LazyImage
        hasChild
        style={{
          ...imgStyles,
          bottom: "0px",
          right: "0px",
          width: xl ? "260px" : lg ? "220px" : "160px",
          opacity: 0.95,
        }}
        src="/images/skins/moss-wash/bottom-right-bg.webp"
        alt="bottom-right-bg.webp"
      />
    </div>
  );
};

const skin: ThemeSkin = {
  name: "mossWash",
  label: "MossWash",
  author: "Gemini",
  description:
    "Warm rice-paper watercolor jade washes, etched cobalt contours, ink blossom branches & galloping horse light theme",
  publishDate: "2026/12/23 12:28",
  skinType: "custom",
  layoutConfig: {
    theme: "light",
    primaryColor: "#3b694a",
    colorLink: "#4f825e",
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
    colorBgBase: "#f6efe5",
    colorTextBase: "#1e2420",
    colorBgContainer: "#fcf9f4",
    colorBgElevated: "#fdfbf7",
    colorBorder: "#ddd5c7",
    colorBorderSecondary: "#eae3d6",
  },
  logo: "/images/skins/moss-wash/app-logo-light.webp",
  icon: "/images/skins/moss-wash/skin-icon-light.webp",
  backgroundContent: <ImageBackground />,
};

export default skin;
