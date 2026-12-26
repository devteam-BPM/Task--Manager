import {
    LuLayoutDashboard,
    LuUsers,
    LuClipboardCheck,
    LuSquarePlus,
    LuLogOut,
    LuSquare,
    LuUser,
} from  "react-icons/lu";

export const SIDE_MENU_DATA = [
    {
        id: "01",
        label: "Dashboard",
        icon: LuLayoutDashboard,
        path: "/admin/dashboard"
    },
    {
        id: "02",
        label: "Manage Tasks",
        icon: LuClipboardCheck,
        path: "/admin/tasks"
    },
    {
        id: "03",
        label: "Create Task",
        icon: LuSquarePlus,
        path: "/admin/create-task"
    },
    {
        id: "04",
        label: "Team Members",
        icon: LuUsers,
        path: "/admin/users"
    },
    {
        id: "05",
        label: "Social Media Data",
        icon: LuSquare,
        path: "/admin/socials"
    },
    {
        id: "06",
        label: "Profile",
        icon: LuUser,
        path: "/admin/profile"
    },
    {
        id: "07",
        label: "Logout",
        icon: LuLogOut,
        path: "logout"
    }    
];

export const SIDE_MENU_USER_DATA = [
    {
        id: "01",
        label: "Dashboard",
        icon: LuLayoutDashboard,
        path: "/user/dashboard"
    },
    {
        id: "02",
        label: "My Tasks",
        icon: LuClipboardCheck,
        path: "/user/tasks"
    },
    {
        id: "03",
        label: "Create Task",
        icon: LuSquarePlus,
        path: "/user/create-task"
    },
    {
        id: "04",
        label: "Profile",
        icon: LuUser,
        path: "/user/profile"
    },
    {
        id: "05",
        label: "Logout",
        icon: LuLogOut,
        path: "logout"
    }
];

export const PRIORITY_DATA = [
    { label: "Low", value: "Low" },
    { label: "Medium", value: "Medium" },
    { label: "High", value: "High" },
    { label: "Critical", value: "Critical" }
]

export const STATUS_DATA = [
    { label: "Pending", value: "Pending" },
    { label: "In Progress", value: "In progress" },
    { label: "Completed", value: "Completed" }
]

// export const PROJECT_DATA = [
//   { label: "Dashboard", value: "Dashboard" },
//   { label: "BPM-Internal", value: "BPM-Internal" },
//   { label: "Hemali", value: "Hemali" },
//   { label: "NutriByte", value: "NutriByte" },
//   { label: "SKIDS", value: "SKIDS" },
//   { label: "GreyBrain", value: "GreyBrain" },
//   { label: "Santaan", value: "Santaan" },
//   { label: "IIHMR", value: "IIHMR" },
//   {label: "Other", value: "Other"}
// ];
// Full list of every project that has ever existed.
// Old projects stay here (hidden: true) so old tasks can still show their project name.
export const PROJECT_DATA = [
  // Active projects (shown in the dropdown)
  { label: "Dahej Clinic", value: "Dahej Clinic" },
  { label: "Prashanti Clinic", value: "Prashanti Clinic" },
  { label: "Bbsr Screenings", value: "Bbsr Screenings" },
  { label: "Solapur Digitisation", value: "Solapur Digitisation" },
  { label: "AI Classes", value: "AI Classes" },
  { label: "Social Media", value: "Social Media" },
  { label: "Newsletter", value: "Newsletter" },
  { label: "Internal", value: "Internal" },
  { label: "Hiring", value: "Hiring" },
  { label: "BD", value: "BD" },
  { label: "AI Screener", value: "AI Screener" },
  { label: "Other", value: "Other" },

  // Old projects (hidden from the dropdown, but still exist)
  { label: "Dashboard", value: "Dashboard", hidden: true },
  { label: "BPM-Internal", value: "BPM-Internal", hidden: true },
  { label: "Hemali", value: "Hemali", hidden: true },
  { label: "NutriByte", value: "NutriByte", hidden: true },
  { label: "SKIDS", value: "SKIDS", hidden: true },
  { label: "GreyBrain", value: "GreyBrain", hidden: true },
  { label: "Santaan", value: "Santaan", hidden: true },
  { label: "IIHMR", value: "IIHMR", hidden: true },
];

// Only the projects that should appear in the dropdown
export const ACTIVE_PROJECT_DATA = PROJECT_DATA.filter((p) => !p.hidden);

export const DOMAIN_DATA = [
  { label: "IT & Technical", value: "IT & Technical" },
  { label: "Testing", value: "Testing" },
  { label: "Operations", value: "Operations" },
  { label: "Marketing", value: "Marketing" },
  { label: "Sales", value: "Sales" },
  { label: "Management", value: "Management" }
];

