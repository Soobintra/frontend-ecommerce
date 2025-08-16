import {
  FiHome,
  FiPackage,
  FiShoppingCart,
  FiUsers,
  FiTag,
  FiLayers,
  FiSettings,
} from "react-icons/fi";
import { RiPagesLine } from "react-icons/ri";
import { LuMessageSquareText } from "react-icons/lu";
import { IoChatboxEllipsesOutline } from "react-icons/io5";
import { TbReportAnalytics } from "react-icons/tb";
import { RiFolderUserLine } from "react-icons/ri";

export const menu = [
  { key: "/dashboard", label: "Dashboard", to: "/dashboard", icon: FiHome },
  { key: "/profile", label: "Profile", to: "/profile", icon: RiFolderUserLine },

  {
    key: "/products",
    label: "Products",
    icon: FiPackage,
    children: [
      { key: "/product-list", label: "Product List", to: "/products" },
      { key: "/expire-product", label: "Expire", to: "/expire-product" },
      { key: "/category-list", label: "Category", to: "/category-list" },
      { key: "/unit-list", label: "Unit", to: "/unit-list" },
    ],
  },
  {
    key: "/reports",
    label: "Reports",
    icon: TbReportAnalytics,
    children: [
      { key: "/report-sale", label: "Report Sale", to: "/report-sale" },
      {
        key: "/report-purchase",
        label: "Report Purchase",
        to: "/report-purchase",
      },
      { key: "/report-stock", label: "Report Stock", to: "/report-stock" },
    ],
  },

  {
    key: "/orders",
    label: "Orders",
    icon: FiShoppingCart,
    to: "/orders",
  },
  { key: "customers", label: "Customers", to: "/customers", icon: FiUsers },
  { key: "promotions", label: "Promotions", to: "/promotions", icon: FiTag },
  { key: "inventory", label: "Inventory", to: "/inventory", icon: FiLayers },

  {
    key: "/page",
    label: "Pages",
    icon: RiPagesLine,
    children: [
      { label: "Sign In", to: "/auth/sign-in" },
      { label: "Sign Up", to: "/auth/sign-up" },
      { label: "Forget Password", to: "/auth/forgot-password" },
    ],
  },
  {
    key: "/message",
    label: "Message",
    icon: LuMessageSquareText,
    children: [{ label: "Notification", to: "/notifications" }],
  },
  {
    key: "/chat",
    label: "Chat",
    icon: IoChatboxEllipsesOutline,
    children: [{ label: "Conversation", to: "/chat" }],
  },
  { key: "settings", label: "Settings", to: "/settings", icon: FiSettings },
];
