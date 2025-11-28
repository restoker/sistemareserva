import { Chip } from "@heroui/react";
import { Icon } from "@iconify/react";

import { type SidebarItem, SidebarItemType } from "./sidebar";
import TeamAvatar from "./team-avatar";

/**
 * Please check the https://heroui.com/docs/guide/routing to have a seamless router integration
 */

export const items: SidebarItem[] = [
  {
    key: "home",
    href: "#",
    icon: "solar:home-2-linear",
    title: "Home",
  },
  {
    key: "projects",
    href: "#",
    icon: "solar:widget-2-outline",
    title: "Projects",
    endContent: (
      <Icon className="text-default-400" icon="solar:add-circle-line-duotone" width={24} />
    ),
  },
  {
    key: "tasks",
    href: "#",
    icon: "solar:checklist-minimalistic-outline",
    title: "Tasks",
    endContent: (
      <Icon className="text-default-400" icon="solar:add-circle-line-duotone" width={24} />
    ),
  },
  {
    key: "team",
    href: "#",
    icon: "solar:users-group-two-rounded-outline",
    title: "Team",
  },
  {
    key: "tracker",
    href: "#",
    icon: "solar:sort-by-time-linear",
    title: "Tracker",
    endContent: (
      <Chip size="sm" variant="flat">
        New
      </Chip>
    ),
  },
  {
    key: "analytics",
    href: "#",
    icon: "solar:chart-outline",
    title: "Analytics",
  },
  {
    key: "perks",
    href: "#",
    icon: "solar:gift-linear",
    title: "Perks",
    endContent: (
      <Chip size="sm" variant="flat">
        3
      </Chip>
    ),
  },
  {
    key: "expenses",
    href: "#",
    icon: "solar:bill-list-outline",
    title: "Expenses",
  },
  {
    key: "settings",
    href: "#",
    icon: "solar:settings-outline",
    title: "Settings",
  },
];

export const sectionItems: SidebarItem[] = [
  {
    key: "reservas",
    href: "/dashboard/reservas",
    icon: "solar:calendar-outline",
    title: "Reservas",
  },
  {
    key: "recepcion",
    href: "/dashboard/recepcion",
    icon: "solar:home-2-linear",
    title: "Recepción",
  },
  {
    key: "comprobante_de_pago",
    href: "/dashboard/comprobante_de_pago",
    icon: "solar:widget-2-outline",
    title: "Comprobante de pago",
  },
  {
    key: "punto_de_venta",
    // href: "#",
    icon: "solar:checklist-minimalistic-outline",
    title: "Punto de venta",
    type: SidebarItemType.Nest,
    items: [
      {
        key: "vender",
        href: "#",
        title: "Vender",
      },
      {
        key: "lista_de_ventas",
        href: "#",
        title: "Lista de ventas",
      },
      {
        key: "venta_a_credito",
        href: "#",
        title: "Venta a crédito",
      },
      {
        key: "productos",
        href: "#",
        title: "Productos",
      },
      {
        key: "reporte_por_producto",
        href: "#",
        title: "Reporte por producto",
      },
      {
        key: "categoria_producto",
        href: "#",
        title: "Categoria producto",
      },
      {
        key: "proveedor_producto",
        href: "#",
        title: "Proveedor producto",
      },
    ],
  },
  {
    key: "inventario",
    href: "#",
    icon: "solar:box-outline",
    title: "Inventario",
    type: SidebarItemType.Nest,
    items: [
      {
        key: "kardex",
        href: "#",
        title: "Kardex",
      },
      {
        key: "reabastecer",
        href: "#",
        title: "Reabastecer",
      },
      {
        key: "compras_a_credito",
        href: "#",
        title: "Compras a crédito",
      },
      {
        key: "proveedores",
        href: "#",
        title: "Proveedores",
      },
      {
        key: "consultar_compra_fecha",
        href: "#",
        title: "Compra por fecha",
      },
      {
        key: "reporte_proveedor",
        href: "#",
        title: "Reporte proveedor",
      },
    ],
  },
  {
    key: "caja",
    href: "#",
    icon: "solar:chat-round-money-line-duotone",
    title: "Caja",
  },
  {
    key: "otros_ingresos",
    icon: "solar:hand-money-outline",
    title: "Otros Ingresos",
    type: SidebarItemType.Nest,
    items: [
      {
        key: "registar_otros_ingresos",
        href: "#",
        title: "Registar otros ingresos",
      },
      {
        key: "listar_otros_ingresos",
        href: "#",
        title: "Listar otros ingresos",
      },
      {
        key: "reporte_por_fecha",
        href: "#",
        title: "Reporte",
      },
    ],
  },
  {
    key: "egresos",
    icon: "solar:bone-broken-outline",
    title: "Egresos",
    type: SidebarItemType.Nest,
    items: [
      {
        key: "registar_egreso",
        href: "#",
        title: "Registar egresos",
      },
      {
        key: "listar_egresos",
        href: "#",
        title: "Listar egresos",
      },
      {
        key: "reporte_por_fecha",
        href: "#",
        title: "Reporte",
      },
    ],
  },
  {
    key: "facturacion_electronica",
    href: "#",
    icon: "solar:sort-by-time-linear",
    title: "Facturación electrónica",
    type: SidebarItemType.Nest,
    items: [
      {
        key: "documentos_electronicos",
        href: "#",
        title: "Documentos electrónicos",
      },
      {
        key: "nota_de_debito",
        href: "#",
        title: "Nota de débito",
      },
      {
        key: "nota_de_credito",
        href: "#",
        title: "Nota de crédito",
      },
      {
        key: 'comunicaciones_de_baja',
        href: '#',
        title: 'Comunicaciones de baja'
      }
    ],
  },
  {
    key: 'configuraciones',
    href: '#',
    icon: 'solar:settings-outline',
    title: 'Configuraciones',
    type: SidebarItemType.Nest,
    items: [
      {
        key: 'habitaciones',
        href: '#',
        title: 'Habitaciones'
      },
      {
        key: 'categorias',
        href: '#',
        title: 'Categorias'
      },
      {
        key: 'tarifas',
        href: '#',
        title: 'Tarifas'
      },
      {
        key: 'nivel_habitacion',
        href: '#',
        title: 'Nivel habitacion'
      },
      {
        key: 'tipo_venta',
        href: '#',
        title: 'Tipo venta'
      },
      {
        key: 'bancos',
        href: '#',
        title: 'Bancos'
      },
    ]
  },
  {
    key: "clientes",
    href: "#",
    icon: "solar:users-group-two-rounded-outline",
    title: "Clientes",
  },
  {
    key: "reportes",
    href: "#",
    icon: "solar:chart-outline",
    title: "Reportes",
  },
  {
    key: "administracion",
    href: "#",
    icon: "solar:settings-outline",
    title: "Administración",
  }
];

export const sectionItemsWithTeams: SidebarItem[] = [
  ...sectionItems,
  // {
  //   key: "your-teams",
  //   title: "Your Teams",
  //   items: [
  //     {
  //       key: "heroui",
  //       href: "#",
  //       title: "HeroUI",
  //       startContent: <TeamAvatar name="Hero UI" />,
  //     },
  //     {
  //       key: "tailwind-variants",
  //       href: "#",
  //       title: "Tailwind Variants",
  //       startContent: <TeamAvatar name="Tailwind Variants" />,
  //     },
  //     {
  //       key: "heroui-pro",
  //       href: "#",
  //       title: "HeroUI Pro",
  //       startContent: <TeamAvatar name="HeroUI Pro" />,
  //     },
  //   ],
  // },
];

export const brandItems: SidebarItem[] = [
  {
    key: "overview",
    title: "Overview",
    items: [
      {
        key: "home",
        href: "#",
        icon: "solar:home-2-linear",
        title: "Home",
      },
      {
        key: "projects",
        href: "#",
        icon: "solar:widget-2-outline",
        title: "Projects",
        endContent: (
          <Icon
            className="text-primary-foreground/60"
            icon="solar:add-circle-line-duotone"
            width={24}
          />
        ),
      },
      {
        key: "tasks",
        href: "#",
        icon: "solar:checklist-minimalistic-outline",
        title: "Tasks",
        endContent: (
          <Icon
            className="text-primary-foreground/60"
            icon="solar:add-circle-line-duotone"
            width={24}
          />
        ),
      },
      {
        key: "team",
        href: "#",
        icon: "solar:users-group-two-rounded-outline",
        title: "Team",
      },
      {
        key: "tracker",
        href: "#",
        icon: "solar:sort-by-time-linear",
        title: "Tracker",
        endContent: (
          <Chip className="bg-primary-foreground font-medium text-primary" size="sm" variant="flat">
            New
          </Chip>
        ),
      },
    ],
  },
  {
    key: "your-teams",
    title: "Your Teams",
    items: [
      {
        key: "heroui",
        href: "#",
        title: "HeroUI",
        startContent: (
          <TeamAvatar
            classNames={{
              base: "border-1 border-primary-foreground/20",
              name: "text-primary-foreground/80",
            }}
            name="Hero UI"
          />
        ),
      },
      {
        key: "tailwind-variants",
        href: "#",
        title: "Tailwind Variants",
        startContent: (
          <TeamAvatar
            classNames={{
              base: "border-1 border-primary-foreground/20",
              name: "text-primary-foreground/80",
            }}
            name="Tailwind Variants"
          />
        ),
      },
      {
        key: "heroui-pro",
        href: "#",
        title: "HeroUI Pro",
        startContent: (
          <TeamAvatar
            classNames={{
              base: "border-1 border-primary-foreground/20",
              name: "text-primary-foreground/80",
            }}
            name="HeroUI Pro"
          />
        ),
      },
    ],
  },
];

export const sectionLongList: SidebarItem[] = [
  ...sectionItems,
  {
    key: "payments",
    title: "Payments",
    items: [
      {
        key: "payroll",
        href: "#",
        title: "Payroll",
        icon: "solar:dollar-minimalistic-linear",
      },
      {
        key: "invoices",
        href: "#",
        title: "Invoices",
        icon: "solar:file-text-linear",
      },
      {
        key: "billing",
        href: "#",
        title: "Billing",
        icon: "solar:card-outline",
      },
      {
        key: "payment-methods",
        href: "#",
        title: "Payment Methods",
        icon: "solar:wallet-money-outline",
      },
      {
        key: "payouts",
        href: "#",
        title: "Payouts",
        icon: "solar:card-transfer-outline",
      },
    ],
  },
  {
    key: "your-teams",
    title: "Your Teams",
    items: [
      {
        key: "heroui",
        href: "#",
        title: "HeroUI",
        startContent: <TeamAvatar name="Hero UI" />,
      },
      {
        key: "tailwind-variants",
        href: "#",
        title: "Tailwind Variants",
        startContent: <TeamAvatar name="Tailwind Variants" />,
      },
      {
        key: "heroui-pro",
        href: "#",
        title: "HeroUI Pro",
        startContent: <TeamAvatar name="HeroUI Pro" />,
      },
    ],
  },
];

export const sectionNestedItems: SidebarItem[] = [
  {
    key: "home",
    href: "#",
    icon: "solar:home-2-linear",
    title: "Home",
  },
  {
    key: "projects",
    href: "#",
    icon: "solar:widget-2-outline",
    title: "Projects",
    endContent: (
      <Icon className="text-default-400" icon="solar:add-circle-line-duotone" width={24} />
    ),
  },
  {
    key: "tasks",
    href: "#",
    icon: "solar:checklist-minimalistic-outline",
    title: "Tasks",
    endContent: (
      <Icon className="text-default-400" icon="solar:add-circle-line-duotone" width={24} />
    ),
  },
  {
    key: "team",
    href: "#",
    icon: "solar:users-group-two-rounded-outline",
    title: "Team",
  },
  {
    key: "tracker",
    href: "#",
    icon: "solar:sort-by-time-linear",
    title: "Tracker",
    endContent: (
      <Chip size="sm" variant="flat">
        New
      </Chip>
    ),
  },
  {
    key: "analytics",
    href: "#",
    icon: "solar:chart-outline",
    title: "Analytics",
  },
  {
    key: "perks",
    href: "#",
    icon: "solar:gift-linear",
    title: "Perks",
    endContent: (
      <Chip size="sm" variant="flat">
        3
      </Chip>
    ),
  },
  {
    key: "cap_table",
    title: "Cap Table",
    icon: "solar:pie-chart-2-outline",
    type: SidebarItemType.Nest,
    items: [
      {
        key: "shareholders",
        icon: "solar:users-group-rounded-linear",
        href: "#",
        title: "Shareholders",
      },
      {
        key: "note_holders",
        icon: "solar:notes-outline",
        href: "#",
        title: "Note Holders",
      },
      {
        key: "transactions_log",
        icon: "solar:clipboard-list-linear",
        href: "#",
        title: "Transactions Log",
      },
    ],
  },
  {
    key: "expenses",
    href: "#",
    icon: "solar:bill-list-outline",
    title: "Expenses",
  },
];
