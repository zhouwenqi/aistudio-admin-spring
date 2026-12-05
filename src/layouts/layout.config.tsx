import type { LayoutConfig } from "@adminui-dev/antd-layout";

export const layoutConfig: LayoutConfig = {
  theme: "light",
  skinName: "vintageBrown",
  primaryColor: "#8b4513",
  colorLink: "#a0522d",
  layoutType: "leftMenu",
  splitMenu: false,
  asideBlur: true,
  headerBlur: true,
  largeBrand: true,
  containerBlur: true,
  hideTitle: true,
  menuItemSelectColor: "primary",
  locale: "zh-CN",
  brandInfo: {
    name: "admin-spring",
    title: "Admin Spring",
    logo: "/images/skins/vintage-brown/app-logo-light.svg",
  },
  userInfo: {
    uid: "Admin",
    title: "admin@admin-spring.dev",
    avatar: "/images/visitiors.webp",
  },
};
