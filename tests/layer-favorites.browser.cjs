const { chromium, devices, expect } = require('@playwright/test');
const site = new URL(process.env.KEYSTONE_FAVORITES_URL);

async function verify(browser, profile, name) {
 const context = await browser.newContext(profile);
 try {
  await context.route('**/*', route => new URL(route.request().url()).origin === site.origin
   ? route.continue() : route.abort());
  const page = await context.newPage();
  page.on('pageerror', error => console.error(error.message));
  const field = page.frameLocator('#sharedMap');
  const layers = field.getByRole('button', { name: 'Layers', exact: true });
  const favorites = field.locator('.layerFavorites');
  const overlays = field.locator('.leaflet-control-layers-overlays');
  const original = overlays.getByLabel('Forest Stand Age', { exact: true });
  const favorite = favorites.getByLabel('Forest Stand Age', { exact: true });
  await page.goto(site.href);
  await expect(page).toHaveTitle('Keystone Fieldcraft 1.3.88');
  await layers.click();
  await expect(favorites).toBeHidden();
  await expect(original).not.toBeChecked();
  await overlays.getByRole('button', { name: 'Favorite Forest Stand Age', exact: true }).click();
  await expect(favorites).toBeVisible();
  await expect(favorite).not.toBeChecked();
  await expect(original).not.toBeChecked();
  await favorite.check();
  await expect(original).toBeChecked();
  const opacity = favorites.locator('input[type=range]');
  await expect(opacity).toBeVisible();
  await opacity.fill('35');
  await favorites.locator('summary').click();
  await expect(overlays.locator('.layerFavoriteRow:has(label[data-layer-key="Forest Stand Age"]) + * input[type=range], .layerFavoriteRow:has(label[data-layer-key="Forest Stand Age"]) + input[type=range]')).toHaveValue('35');
  await original.uncheck();
  await favorites.locator('summary').click();
  await expect(favorite).not.toBeChecked();
  await page.reload();
  await layers.click();
  await expect(favorites).toBeVisible();
  await favorites.locator('summary').click();
  await expect(favorite).not.toBeChecked();
  await favorites.getByRole('button', { name: 'Unfavorite Forest Stand Age', exact: true }).click();
  await expect(favorites).toBeHidden();
  await expect(original).toBeVisible();
  console.log(name + ': favorite, independent toggle, shared settings, restart and removal passed');
 } finally {
  await context.close();
 }
}

(async () => {
 const browser = await chromium.launch({executablePath: process.env.KEYSTONE_CHROMIUM || undefined});
 try {
  await verify(browser, devices['Pixel 7'], 'Android browser profile');
  await verify(browser, { viewport: { width: 1440, height: 900 } }, 'Desktop');
 } finally {
  await browser.close();
 }
})().catch(error => { console.error(error); process.exitCode = 1; });
