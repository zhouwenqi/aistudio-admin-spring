import { HomeOutlined, HomeFilled, SmileOutlined, SmileFilled, DashboardOutlined, BellOutlined, BellFilled, CodeOutlined, CodeFilled, MessageOutlined, MessageFilled, CarryOutOutlined, CarryOutFilled, AccountBookOutlined, AccountBookFilled, ShopOutlined, ShopFilled, ProductOutlined, ProductFilled, GiftOutlined, GiftFilled, NotificationOutlined, SettingOutlined, SettingFilled, ControlOutlined, TeamOutlined, SafetyCertificateOutlined, SafetyCertificateFilled, ApartmentOutlined } from "@ant-design/icons";
import type { MenuData } from "@adminui-dev/antd-layout";
export const menuData: MenuData = 
  {
    path: "/",
    name: "",
    label: "Home",
    icon: <HomeOutlined />,
    selectedIcon: <HomeFilled />,
    children: [
    {
      path: "welcome",
      name: "welcome",
      label: "Welcome",
      icon: <SmileOutlined />,
      selectedIcon: <SmileFilled />,
    },
    {
      path: "console",
      name: "console",
      label: "Console",
      icon: <DashboardOutlined />,
      children: [
      {
        path: "messages",
        name: "messages",
        label: "Messages",
        icon: <BellOutlined />,
        selectedIcon: <BellFilled />,
      },
      {
        path: "logs",
        name: "logs",
        label: "Log Monitor",
        icon: <CodeOutlined />,
        selectedIcon: <CodeFilled />,
      },
      {
        path: "sms",
        name: "sms",
        label: "SMS Logs",
        icon: <MessageOutlined />,
        selectedIcon: <MessageFilled />,
      },
      {
        path: "orders",
        name: "orders",
        label: "Orders",
        icon: <CarryOutOutlined />,
        selectedIcon: <CarryOutFilled />,
      },
      {
        path: "payments",
        name: "payments",
        label: "Payment Reports",
        icon: <AccountBookOutlined />,
        selectedIcon: <AccountBookFilled />,
      }
      ],
    },
    {
      path: "sales",
      name: "sales",
      label: "Sales",
      icon: <ShopOutlined />,
      selectedIcon: <ShopFilled />,
      children: [
      {
        path: "products",
        name: "products",
        label: "Products",
        icon: <ProductOutlined />,
        selectedIcon: <ProductFilled />,
      },
      {
        path: "campaigns",
        name: "campaigns",
        label: "Campaigns",
        icon: <GiftOutlined />,
        selectedIcon: <GiftFilled />,
      },
      {
        path: "ads",
        name: "ads",
        label: "Advertising",
        icon: <NotificationOutlined />,
      }
      ],
    },
    {
      path: "system",
      name: "system",
      label: "System",
      icon: <SettingOutlined />,
      selectedIcon: <SettingFilled />,
      children: [
      {
        path: "advanced",
        name: "advanced",
        label: "Advanced",
        icon: <ControlOutlined />,
      },
      {
        path: "users",
        name: "users",
        label: "Users",
        icon: <TeamOutlined />,
      },
      {
        path: "roles",
        name: "roles",
        label: "Roles",
        icon: <SafetyCertificateOutlined />,
        selectedIcon: <SafetyCertificateFilled />,
      },
      {
        path: "departments",
        name: "departments",
        label: "Departments",
        icon: <ApartmentOutlined />,
      }
      ],
    }
    ],
  }
;
