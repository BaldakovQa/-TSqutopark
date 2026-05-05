import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';

test.describe('Авторизация', () => {
  let loginPage: LoginPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    await loginPage.goto();
  });

  test('Успешная авторизация с валидными данными', async ({ page }) => {
    await loginPage.login(
      process.env.LOGIN_EMAIL!,
      process.env.LOGIN_PASSWORD!,
    );

    await expect(page).not.toHaveURL(/\/login/);
  });

  test('Ошибка при пустом email', async () => {
    await loginPage.passwordInput.fill(process.env.LOGIN_PASSWORD!);
    await loginPage.submitButton.click();

    const errors = await loginPage.getErrorMessages();
    expect(errors.length).toBeGreaterThan(0);
  });

  test('Ошибка при пустом пароле', async () => {
    await loginPage.emailInput.fill(process.env.LOGIN_EMAIL!);
    await loginPage.submitButton.click();

    const errors = await loginPage.getErrorMessages();
    expect(errors.length).toBeGreaterThan(0);
  });

  test('Ошибка при невалидном email', async () => {
    await loginPage.login('invalid-email', process.env.LOGIN_PASSWORD!);

    const errors = await loginPage.getErrorMessages();
    expect(errors.length).toBeGreaterThan(0);
  });

  test('Ошибка при неверном пароле', async () => {
    await loginPage.login(process.env.LOGIN_EMAIL!, 'WrongPassword123!');

    const errors = await loginPage.getErrorMessages();
    expect(errors.length).toBeGreaterThan(0);
  });
});
