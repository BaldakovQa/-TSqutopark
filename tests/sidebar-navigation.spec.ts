import { test, expect } from '@playwright/test';
import { SidebarPage } from '../pages/SidebarPage';

const menuItems = SidebarPage.getMenuItems();

test.describe('Навигация по боковому меню', () => {
  let sidebar: SidebarPage;

  test.beforeEach(async ({ page }) => {
    sidebar = new SidebarPage(page);
    await sidebar.navigateToPage('/dashboard');
  });

  for (const item of menuItems) {
    test(`Открытие страницы "${item.name}" (${item.href})`, async ({ page }) => {
      await sidebar.navigateToPage(item.href);

      await expect(page).toHaveURL(new RegExp(item.href.replace(/\//g, '\\/')));

      await expect(page.locator('#app')).toBeVisible();
    });
  }
});
