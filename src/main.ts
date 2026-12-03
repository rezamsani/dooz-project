import {bootstrapApplication} from '@angular/platform-browser';
import type { ComponentRef } from '@angular/core';
import {App} from './app/app';
import {appConfig} from './app/app.config';
import { I18n } from './app/i18n';
import { AdiveryAds } from './app/game/adivery-ads';

const screen = document.getElementById('startup-screen');
const status = document.getElementById('startup-status');
const minimumStartupDisplayMs = 1500;
const startedAt = performance.now();
const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

bootstrapApplication(App, appConfig).then(async (app) => {
  const i18n = app.injector.get(I18n);
  screen?.setAttribute('dir', i18n.direction());
  const title = document.getElementById('startup-title');
  if (title) title.textContent = i18n.text('نوبت یه فکر تازه‌ست');
  if (status) status.textContent = i18n.text('داریم بازی رو آماده می‌کنیم…');

  await wait(Math.max(0, minimumStartupDisplayMs - (performance.now() - startedAt)));
  screen?.classList.add('startup-loaded');
  screen?.querySelector('[role="progressbar"]')?.setAttribute('aria-valuenow', '100');
  if (status) status.textContent = i18n.text('در حال ورود به بازی…');
  await wait(180);
  if (screen) await app.injector.get(AdiveryAds).showFirstLaunchAd();

  const root: ComponentRef<App> | undefined = app.components[0];
  screen?.remove();
  root?.location.nativeElement.removeAttribute('inert');
  root?.instance.startupComplete.set(true);
}).catch((error: unknown) => {
  console.error(error);
  if (status) status.textContent = 'بازی باز نشد. صفحه را دوباره بارگذاری کن.';
});
