import { Page, Locator } from '@playwright/test';

export interface SidebarMenuItem {
  name: string;
  href: string;
}

const MENU_ITEMS: SidebarMenuItem[] = [
  { name: 'Главная', href: '/dashboard' },
  { name: 'Задачи на сегодня', href: '/tasks/today' },
  { name: 'Осмотры', href: '/tasks/inspections' },
  { name: 'Путевые листы / задания', href: '/tasks/assignments' },
  { name: 'Заявки на ремонт', href: '/tasks/order-requests' },
  { name: 'ТО', href: '/tasks/scheduled-maintenance' },
  { name: 'Планирование ТО', href: '/tasks/maintenance' },
  { name: 'Транспортные средства', href: '/vehicles-equips/vehicles' },
  { name: 'Оборудование', href: '/vehicles-equips/equipments' },
  { name: 'Сервисный отчёт', href: '/monitoring/report' },
  { name: 'Осмотры техники и оборудования', href: '/monitoring/inspections' },
  { name: 'Путевые листы', href: '/monitoring/waybills' },
  { name: 'Электронные путевые листы', href: '/monitoring/ewaybills' },
  { name: 'Бортовые журналы', href: '/monitoring/logbooks' },
  { name: 'Нахождение техники', href: '/monitoring/finding' },
  { name: 'Планирование работ', href: '/workflow/work-planing' },
  { name: 'Заказ-наряды', href: '/workflow/orders' },
  { name: 'Затраты', href: '/workflow/costs' },
  { name: 'Штрафы', href: '/store/fines' },
  { name: 'Производства ФССП', href: '/store/fssp-proceeding' },
  { name: 'Склады', href: '/storehouses/stores' },
  { name: 'Отчеты', href: '/analytics/reports' },
  { name: 'Реестр контрагентов', href: '/feedback/contractors' },
  { name: 'Техническая документация', href: '/support/docs' },
  { name: 'Общие справочники', href: '/directories/general' },
  { name: 'Агрегаты', href: '/directories/units' },
  { name: 'Гаражи', href: '/directories/garages' },
  { name: 'Шины', href: '/directories/tires' },
  { name: 'Датчики', href: '/directories/sensors' },
  { name: 'Организации', href: '/directories/organizations' },
  { name: 'Сотрудники', href: '/directories/users' },
  { name: 'Чек-листы', href: '/directories/checklists' },
  { name: 'Карты ТО', href: '/directories/maintenance-map' },
  { name: 'Рабочие посты', href: '/directories/service-posts' },
];

export class SidebarPage {
  readonly page: Page;
  readonly sidebar: Locator;
  readonly sidebarMenu: Locator;

  constructor(page: Page) {
    this.page = page;
    this.sidebar = page.locator('.ant-layout-sider');
    this.sidebarMenu = page.locator('.q-sidebar');
  }

  async navigateToPage(href: string) {
    await this.page.goto(href, { waitUntil: 'load' });
    await this.page.waitForTimeout(1000);
  }

  async expandSidebar() {
    const isCollapsed = await this.sidebar.evaluate(el =>
      el.classList.contains('ant-layout-sider-collapsed')
    );
    if (isCollapsed) {
      await this.sidebar.locator('.ant-layout-sider-trigger').click();
      await this.page.waitForTimeout(500);
    }
  }

  async clickMenuItemByHref(href: string) {
    await this.expandSidebar();
    const link = this.sidebarMenu.locator(`a[href="${href}"]`);
    await link.click();
    await this.page.waitForLoadState('networkidle');
  }

  async getVisibleMenuItems(): Promise<string[]> {
    const items = await this.sidebarMenu.locator('.q-sidebar__text').allTextContents();
    return items.map(t => t.trim()).filter(Boolean);
  }

  static getMenuItems(): SidebarMenuItem[] {
    return MENU_ITEMS;
  }
}
