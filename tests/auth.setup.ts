import { test as setup, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';

setup('authenticate', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.goto();
  await loginPage.login(process.env.LOGIN_EMAIL!, process.env.LOGIN_PASSWORD!);

  await expect(page).not.toHaveURL(/\/login/);

  await page.context().storageState({ path: 'auth.json' });
});
