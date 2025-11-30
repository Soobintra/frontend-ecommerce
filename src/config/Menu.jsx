import {
  FiHome,
  FiPackage,
  FiShoppingCart,
  FiUsers,
  FiTag,
  FiLayers,
  FiBox,
  FiClipboard,
  FiTrendingUp,
  FiDatabase,
  FiBarChart2,
  FiUserCheck,
  FiTruck,
  FiArchive,
} from "react-icons/fi";
import { RiFolderUserLine, RiCustomerService2Line } from "react-icons/ri";
import { TbReportAnalytics, TbShoppingBagPlus } from "react-icons/tb";
import { AiOutlineDollarCircle } from "react-icons/ai";
import { BsBoxes, BsCartCheck, BsPeople, BsPersonBadge } from "react-icons/bs";
import { MdInventory2 } from "react-icons/md";

const menu = [
  {
    key: "/dashboard",
    label: "Dashboard",
    to: "/dashboard",
    icon: FiHome,
  },
 
  {
    key: "/products",
    label: "Products",
    icon: BsBoxes,
    children: [
      { key: "/products", label: "Product List", to: "/products", icon: FiBox },

      {
        key: "/expire-product",
        label: "Expire Products",
        to: "/expire-product",
        icon: FiArchive,
      },
      {
        key: "/category-list",
        label: "Category",
        to: "/category-list",
        icon: FiLayers,
      },
      {
        key: "/brand-list",
        label: "Brands",
        to: "/brand-list",
        icon: FiTag,
      },
    ],
  },
  {
    key: "/reports",
    label: "Reports",
    icon: TbReportAnalytics,
    children: [
      {
        key: "/report-sale",
        label: "Report Sale",
        to: "/report-sale",
        icon: FiTrendingUp,
      },
      {
        key: "/report-purchase",
        label: "Report Purchase",
        to: "/report-purchase",
        icon: FiClipboard,
      },
      {
        key: "/report-stock",
        label: "Report Stock",
        to: "/report-stock",
        icon: FiDatabase,
      },
    ],
  },
  {
    key: "/orders",
    label: "Sales",
    to: "/orders",
    icon: BsCartCheck,
  },
  {
    key: "/customers",
    label: "Customers",
    to: "/customers",
    icon: BsPeople,
  },
  {
    key: "/supplier",
    label: "Suppliers",
    to: "/supplier",
    icon: FiTruck,
  },
  {
    key: "/supplies",
    label: "Supplies",
    icon: FiPackage,
    children: [
      {
        key: "/supplies",
        label: "Add Supply",
        to: "/supplies",
        icon: FiBox,
      },
      {
        key: "/supplies-list",
        label: "Supplies List",
        to: "/supplies-list",
        icon: FiClipboard,
      },
      {
        key: "/supplies-item",
        label: "Supply Items",
        to: "/supplies-item",
        icon: FiPackage,
      },
    ],
  },
  {
    key: "/promotions",
    label: "Promotions",
    to: "/promotions",
    icon: AiOutlineDollarCircle,
  },
  {
    key: "/inventory",
    label: "Inventory",
    to: "/inventory",
    icon: MdInventory2,
  },
];

export default menu;
