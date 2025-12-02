import { Chip } from "@heroui/react";
import { Icon } from "@iconify/react";

import { type SidebarItem, SidebarItemType } from "./sidebar";
import TeamAvatar from "./team-avatar";

/**
 * Please check the https://heroui.com/docs/guide/routing to have a seamless router integration
 */

// export const items: SidebarItem[] = [
//   {
//     key: "home",
//     href: "#",
//     icon: "solar:home-2-linear",
//     title: "Home",
//   },
//   {
//     key: "projects",
//     href: "#",
//     icon: "solar:widget-2-outline",
//     title: "Projects",
//     endContent: (
//       <Icon className="text-default-400" icon="solar:add-circle-line-duotone" width={24} />
//     ),
//   },
//   {
//     key: "tasks",
//     href: "#",
//     icon: "solar:checklist-minimalistic-outline",
//     title: "Tasks",
//     endContent: (
//       <Icon className="text-default-400" icon="solar:add-circle-line-duotone" width={24} />
//     ),
//   },
//   {
//     key: "team",
//     href: "#",
//     icon: "solar:users-group-two-rounded-outline",
//     title: "Team",
//   },
//   {
//     key: "tracker",
//     href: "#",
//     icon: "solar:sort-by-time-linear",
//     title: "Tracker",
//     endContent: (
//       <Chip size="sm" variant="flat">
//         New
//       </Chip>
//     ),
//   },
//   {
//     key: "analytics",
//     href: "#",
//     icon: "solar:chart-outline",
//     title: "Analytics",
//   },
//   {
//     key: "perks",
//     href: "#",
//     icon: "solar:gift-linear",
//     title: "Perks",
//     endContent: (
//       <Chip size="sm" variant="flat">
//         3
//       </Chip>
//     ),
//   },
//   {
//     key: "expenses",
//     href: "#",
//     icon: "solar:bill-list-outline",
//     title: "Expenses",
//   },
//   {
//     key: "settings",
//     href: "#",
//     icon: "solar:settings-outline",
//     title: "Settings",
//   },
// ];

export const sectionItems: SidebarItem[] = [

  {
    key: "1",
    href: "/dashboard/reservas",
    icon: "solar:calendar-outline",
    title: "Reservas",
  },
  {
    key: "2",
    href: "/dashboard/recepcion",
    icon: "solar:home-2-linear",
    title: "Recepción",
  },
  {
    key: "3",
    href: "/dashboard/comprobante_de_pago",
    icon: "solar:widget-2-outline",
    title: "Comprobante de pago",
  },
  {
    key: "4",
    // href: "#",
    icon: "solar:checklist-minimalistic-outline",
    title: "Punto de venta",
    type: SidebarItemType.Nest,
    items: [
      {
        key: "1",
        href: "#",
        title: "Vender",
      },
      {
        key: "2",
        href: "#",
        title: "Lista de ventas",
      },
      {
        key: "3",
        href: "#",
        title: "Venta a crédito",
      },
      {
        key: "4",
        href: "#",
        title: "Productos",
      },
      {
        key: "5",
        href: "#",
        title: "Reporte por producto",
      },
      {
        key: "6",
        href: "#",
        title: "Categoria producto",
      },
      {
        key: "7",
        href: "#",
        title: "Proveedor producto",
      },
    ],
  },
  {
    key: "5",
    href: "#",
    icon: "solar:box-outline",
    title: "Inventario",
    type: SidebarItemType.Nest,
    items: [
      {
        key: "1",
        href: "#",
        title: "Kardex",
      },
      {
        key: "2",
        href: "#",
        title: "Reabastecer",
      },
      {
        key: "3",
        href: "#",
        title: "Compras a crédito",
      },
      {
        key: "4",
        href: "#",
        title: "Proveedores",
      },
      {
        key: "5",
        href: "#",
        title: "Compra por fecha",
      },
      {
        key: "6",
        href: "#",
        title: "Reporte proveedor",
      },
    ],
  },
  {
    key: "6",
    href: "#",
    icon: "solar:chat-round-money-line-duotone",
    title: "Caja",
  },
  {
    key: "7",
    icon: "solar:hand-money-outline",
    title: "Otros Ingresos",
    type: SidebarItemType.Nest,
    items: [
      {
        key: "1",
        href: "#",
        title: "Registar otros ingresos",
      },
      {
        key: "2",
        href: "#",
        title: "Listar otros ingresos",
      },
      {
        key: "3",
        href: "#",
        title: "Reporte",
      },
    ],
  },
  {
    key: "8",
    icon: "solar:bone-broken-outline",
    title: "Egresos",
    type: SidebarItemType.Nest,
    items: [
      {
        key: "1",
        href: "#",
        title: "Registar egresos",
      },
      {
        key: "2",
        href: "#",
        title: "Listar egresos",
      },
      {
        key: "3",
        href: "#",
        title: "Reporte",
      },
    ],
  },
  {
    key: "9",
    href: "#",
    icon: "solar:sort-by-time-linear",
    title: "Facturación electrónica",
    type: SidebarItemType.Nest,
    items: [
      {
        key: "1",
        href: "#",
        title: "Documentos electrónicos",
      },
      {
        key: "2",
        href: "#",
        title: "Nota de débito",
      },
      {
        key: "3",
        href: "#",
        title: "Nota de crédito",
      },
      {
        key: "4",
        href: "#",
        title: 'Comunicaciones de baja'
      }
    ],
  },
  {
    key: '10',
    href: '#',
    icon: 'solar:settings-outline',
    title: 'Configuraciones',
    type: SidebarItemType.Nest,
    items: [
      {
        key: "1",
        href: "#",
        title: "Habitaciones",
      },
      {
        key: "2",
        href: '#',
        title: 'Categorias'
      },
      {
        key: "3",
        href: '#',
        title: 'Tarifas'
      },
      {
        key: "4",
        href: '#',
        title: 'Nivel habitacion'
      },
      {
        key: "5",
        href: '#',
        title: 'Tipo venta'
      },
      {
        key: "6",
        href: '#',
        title: 'Bancos'
      },
    ]
  },
  {
    key: "11",
    href: "#",
    icon: "solar:users-group-two-rounded-outline",
    title: "Clientes",
  },
  {
    key: "12",
    href: "#",
    icon: "solar:chart-outline",
    title: "Reportes",
  },
  {
    key: "13",
    href: "#",
    icon: "solar:settings-outline",
    title: "Administración",
  }
];

// export const sectionItemsWithTeams: SidebarItem[] = [
//   ...sectionItems,
//   // {
//   //   key: "your-teams",
//   //   title: "Your Teams",
//   //   items: [
//   //     {
//   //       key: "heroui",
//   //       href: "#",
//   //       title: "HeroUI",
//   //       startContent: <TeamAvatar name="Hero UI" />,
//   //     },
//   //     {
//   //       key: "tailwind-variants",
//   //       href: "#",
//   //       title: "Tailwind Variants",
//   //       startContent: <TeamAvatar name="Tailwind Variants" />,
//   //     },
//   //     {
//   //       key: "heroui-pro",
//   //       href: "#",
//   //       title: "HeroUI Pro",
//   //       startContent: <TeamAvatar name="HeroUI Pro" />,
//   //     },
//   //   ],
//   // },
// ];

// export const brandItems: SidebarItem[] = [
//   {
//     key: "overview",
//     title: "Overview",
//     items: [
//       {
//         key: "home",
//         href: "#",
//         icon: "solar:home-2-linear",
//         title: "Home",
//       },
//       {
//         key: "projects",
//         href: "#",
//         icon: "solar:widget-2-outline",
//         title: "Projects",
//         endContent: (
//           <Icon
//             className="text-primary-foreground/60"
//             icon="solar:add-circle-line-duotone"
//             width={24}
//           />
//         ),
//       },
//       {
//         key: "tasks",
//         href: "#",
//         icon: "solar:checklist-minimalistic-outline",
//         title: "Tasks",
//         endContent: (
//           <Icon
//             className="text-primary-foreground/60"
//             icon="solar:add-circle-line-duotone"
//             width={24}
//           />
//         ),
//       },
//       {
//         key: "team",
//         href: "#",
//         icon: "solar:users-group-two-rounded-outline",
//         title: "Team",
//       },
//       {
//         key: "tracker",
//         href: "#",
//         icon: "solar:sort-by-time-linear",
//         title: "Tracker",
//         endContent: (
//           <Chip className="bg-primary-foreground font-medium text-primary" size="sm" variant="flat">
//             New
//           </Chip>
//         ),
//       },
//     ],
//   },
//   {
//     key: "your-teams",
//     title: "Your Teams",
//     items: [
//       {
//         key: "heroui",
//         href: "#",
//         title: "HeroUI",
//         startContent: (
//           <TeamAvatar
//             classNames={{
//               base: "border-1 border-primary-foreground/20",
//               name: "text-primary-foreground/80",
//             }}
//             name="Hero UI"
//           />
//         ),
//       },
//       {
//         key: "tailwind-variants",
//         href: "#",
//         title: "Tailwind Variants",
//         startContent: (
//           <TeamAvatar
//             classNames={{
//               base: "border-1 border-primary-foreground/20",
//               name: "text-primary-foreground/80",
//             }}
//             name="Tailwind Variants"
//           />
//         ),
//       },
//       {
//         key: "heroui-pro",
//         href: "#",
//         title: "HeroUI Pro",
//         startContent: (
//           <TeamAvatar
//             classNames={{
//               base: "border-1 border-primary-foreground/20",
//               name: "text-primary-foreground/80",
//             }}
//             name="HeroUI Pro"
//           />
//         ),
//       },
//     ],
//   },
// ];

// export const sectionLongList: SidebarItem[] = [
//   ...sectionItems,
//   {
//     key: "payments",
//     title: "Payments",
//     items: [
//       {
//         key: "payroll",
//         href: "#",
//         title: "Payroll",
//         icon: "solar:dollar-minimalistic-linear",
//       },
//       {
//         key: "invoices",
//         href: "#",
//         title: "Invoices",
//         icon: "solar:file-text-linear",
//       },
//       {
//         key: "billing",
//         href: "#",
//         title: "Billing",
//         icon: "solar:card-outline",
//       },
//       {
//         key: "payment-methods",
//         href: "#",
//         title: "Payment Methods",
//         icon: "solar:wallet-money-outline",
//       },
//       {
//         key: "payouts",
//         href: "#",
//         title: "Payouts",
//         icon: "solar:card-transfer-outline",
//       },
//     ],
//   },
//   {
//     key: "your-teams",
//     title: "Your Teams",
//     items: [
//       {
//         key: "heroui",
//         href: "#",
//         title: "HeroUI",
//         startContent: <TeamAvatar name="Hero UI" />,
//       },
//       {
//         key: "tailwind-variants",
//         href: "#",
//         title: "Tailwind Variants",
//         startContent: <TeamAvatar name="Tailwind Variants" />,
//       },
//       {
//         key: "heroui-pro",
//         href: "#",
//         title: "HeroUI Pro",
//         startContent: <TeamAvatar name="HeroUI Pro" />,
//       },
//     ],
//   },
// ];

// export const sectionNestedItems: SidebarItem[] = [
//   {
//     key: "home",
//     href: "#",
//     icon: "solar:home-2-linear",
//     title: "Home",
//   },
//   {
//     key: "projects",
//     href: "#",
//     icon: "solar:widget-2-outline",
//     title: "Projects",
//     endContent: (
//       <Icon className="text-default-400" icon="solar:add-circle-line-duotone" width={24} />
//     ),
//   },
//   {
//     key: "tasks",
//     href: "#",
//     icon: "solar:checklist-minimalistic-outline",
//     title: "Tasks",
//     endContent: (
//       <Icon className="text-default-400" icon="solar:add-circle-line-duotone" width={24} />
//     ),
//   },
//   {
//     key: "team",
//     href: "#",
//     icon: "solar:users-group-two-rounded-outline",
//     title: "Team",
//   },
//   {
//     key: "tracker",
//     href: "#",
//     icon: "solar:sort-by-time-linear",
//     title: "Tracker",
//     endContent: (
//       <Chip size="sm" variant="flat">
//         New
//       </Chip>
//     ),
//   },
//   {
//     key: "analytics",
//     href: "#",
//     icon: "solar:chart-outline",
//     title: "Analytics",
//   },
//   {
//     key: "perks",
//     href: "#",
//     icon: "solar:gift-linear",
//     title: "Perks",
//     endContent: (
//       <Chip size="sm" variant="flat">
//         3
//       </Chip>
//     ),
//   },
//   {
//     key: "cap_table",
//     title: "Cap Table",
//     icon: "solar:pie-chart-2-outline",
//     type: SidebarItemType.Nest,
//     items: [
//       {
//         key: "shareholders",
//         icon: "solar:users-group-rounded-linear",
//         href: "#",
//         title: "Shareholders",
//       },
//       {
//         key: "note_holders",
//         icon: "solar:notes-outline",
//         href: "#",
//         title: "Note Holders",
//       },
//       {
//         key: "transactions_log",
//         icon: "solar:clipboard-list-linear",
//         href: "#",
//         title: "Transactions Log",
//       },
//     ],
//   },
//   {
//     key: "expenses",
//     href: "#",
//     icon: "solar:bill-list-outline",
//     title: "Expenses",
//   },
// ];
