import antdZhCn from 'antd/locale/zh_CN';
import antdEnUs from 'antd/locale/en_US';
import zhCn from "@/locales/zh-CN";
import enUs from "@/locales/en-US";
import type { LocaleMessage } from "@adminui-dev/antd-layout";
export const localeMessages: Record<string, LocaleMessage> = {
  "zh-CN": {
    locale: antdZhCn.locale,
    name: "简体中文",
    flag: "🇨🇳",
    messages: zhCn,
    antdLocale: antdZhCn,
  },
  "en-US": {
    locale: antdEnUs.locale,
    name: "English",
    flag: "🇺🇸",
    messages: enUs,
    antdLocale: antdEnUs,
  },
};
