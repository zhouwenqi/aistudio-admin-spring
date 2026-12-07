import { BrandPopoverPanel, UserPopoverPanel } from "@/components/PopoverPanel";
import { ThemeButton } from "@/components/ThemeButton";
import { LanguageButton } from "@/components/LanguageButton";
import themeSkins from "@/components/warden-skins";
import { AntdLayout } from "@adminui-dev/antd-layout";
import { menuData } from "./menuData";
import { layoutConfig } from "./layout.config";
import { localeMessages } from "./localeMessages";

// Ensure existing browser storage updates cleanly when skin/layout defaults change
const SKIN_MIGRATION_KEY = "admin-spring-active-skin-version";
if (typeof window !== "undefined" && window.localStorage.getItem(SKIN_MIGRATION_KEY) !== "crimsonOrbit-v2") {
  Object.keys(window.localStorage).forEach((key) => {
    if (key.startsWith("/") || key === "adminui-default-config") {
      window.localStorage.removeItem(key);
    }
  });
  window.localStorage.setItem(SKIN_MIGRATION_KEY, "crimsonOrbit-v2");
}

/**
 * Main layout shell for admin-spring using @adminui-dev/antd-layout
 * with crimsonOrbit, midnightOwl, smokyPurple, winterFrost, coolSummer, autumnMaple, springVitality, pinkRomance, vintageBrown, and redWavesLight skins registered.
 */
export default function DashboardLayout() {
  return (
    <AntdLayout
      layoutConfig={layoutConfig}
      menuData={menuData}
      localeMessages={localeMessages}
      themeSkins={themeSkins}
    >
      <AntdLayout.BrandPopoverContent>
        <BrandPopoverPanel />
      </AntdLayout.BrandPopoverContent>
      <AntdLayout.AvatarPopoverContent>
        <UserPopoverPanel />
      </AntdLayout.AvatarPopoverContent>
      <AntdLayout.HeaderToolbarExtra>
        <LanguageButton />
        <ThemeButton />
      </AntdLayout.HeaderToolbarExtra>
    </AntdLayout>
  );
}
