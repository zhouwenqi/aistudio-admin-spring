import { LazyImage } from "@adminui-dev/antd-layout"
import type { ThemeSkin } from "@adminui-dev/antd-layout"
import { Grid } from "antd"

const { useBreakpoint } = Grid

const skinBgStyles: React.CSSProperties = {
    position: "absolute",
    inset: "0",
}
const imgStyles: React.CSSProperties = {
    position: "absolute",
    maxWidth: "none",
    transition: "width 0.3s, height 0.3s, opacity 0.3s",
}
const ImageBackground = () => {
    const { lg } = useBreakpoint()
    return (
        <div style={skinBgStyles}>
            <LazyImage hasChild style={{ ...imgStyles, top: "0px", right: "0px" }} src="/images/skins/red-waves-light/top-right-bg.webp" alt="top-right-bg.webp" />
            <LazyImage hasChild style={{ ...imgStyles, bottom: "0px", left: "0px" }} src="/images/skins/red-waves-light/bottom-left-bg.webp" alt="bottom-left-bg.webp" />
            <LazyImage hasChild style={{ ...imgStyles, top: "-50px", left: lg ? "40px" : "-60px" }} src="/images/skins/red-waves-light/center-left-bg.webp" alt="center-left-bg.webp" />
        </div>
    )
}
const skin: ThemeSkin = {
    "name": "redWavesLight",
    "label": "RedWavesLight",
    "author": "adminui.dev",
    "description": "Minimalist red light wave effect",
    "skinType": "system",
    "layoutConfig": {
        "theme": "light",
        "primaryColor": "#c64113",
        "colorLink": "#d1562b",
        "noneHeader": false,
        "hideBorder": false,
        "asideBlur": true,
        "headerBlur": true,
        "largeBrand": true,
        "containerBlur": true,
        "hideTitle": true,
        "menuItemSelectColor": "primary",
    },
    "antdToken": {
        "colorBgBase": "#f7f0ed",
        "colorTextBase": "#141313"
    },
    "logo": "/images/skins/red-waves-light/app-logo-light.webp",
    "icon": "/images/skins/red-waves-light/skin-icon-light.webp",
    "backgroundContent": <ImageBackground />
}
export default skin