import type { LayoutConfig } from "@adminui-dev/antd-layout";

export const layoutConfig: LayoutConfig = {
  theme: "dark",
  skinName: "crimsonOrbit",
  primaryColor: "#c82323",
  colorLink: "#f87171",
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
    logo: "/images/skins/crimson-orbit/app-logo-light.svg",
  },
  userInfo: {
    uid: "Admin",
    title: "admin@admin-spring.dev",
    avatar: "/images/visitiors.webp",
  },
};
