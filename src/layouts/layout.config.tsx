import type { LayoutConfig } from "@adminui-dev/antd-layout";

export const layoutConfig: LayoutConfig = {
  theme: "light",
  skinName: "mossWash",
  primaryColor: "#3b694a",
  colorLink: "#4f825e",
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
    logo: "/images/skins/moss-wash/app-logo-light.webp",
  },
  userInfo: {
    uid: "Admin",
    title: "admin@admin-spring.dev",
    avatar: "/images/visitiors.webp",
  },
};
