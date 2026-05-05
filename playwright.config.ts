import { defineConfig, devices } from '@playwright/test';
import dotenv from 'dotenv';

dotenv.config({ path: '.env' });

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  retries: 1,
  reporter: 'html',
  projects: [
    {
      name: 'setup',
      testMatch: /auth\.setup\.ts/,
    },
    {
      name: 'login-tests',
      testDir: './tests',
      testIgnore: [/auth\.setup\.ts/, /sidebar-navigation\.spec\.ts/, /vehicles-equipments\.spec\.ts/],
      use: {
        baseURL: process.env.BASE_URL,
      },
      dependencies: [],
    },
    {
      name: 'logged-in',
      testDir: './tests',
      testIgnore: [/auth\.setup\.ts/, /login\.spec\.ts/],
      use: {
        baseURL: process.env.BASE_URL,
        storageState: 'auth.json',
      },
      dependencies: ['setup'],
    },
  ],
  use: {
    baseURL: process.env.BASE_URL,
    trace: 'on-first-retry',
  },
});
