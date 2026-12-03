import { TestBed } from '@angular/core/testing';
import { DeviceStorage } from './device-storage';
import { CoinService } from './coin.service';
import { INTERFACE_THEMES, InterfaceTheme } from './interface-theme';
import { InterfaceThemePicker } from './interface-theme-picker';
import { PlayerStats } from './player-stats';
import { NATIVE_TWELVE_BILLING, TwelveStoreStatus } from './twelve-billing';

const jade = INTERFACE_THEMES[0];
const cobalt = INTERFACE_THEMES[1];
const peach = INTERFACE_THEMES.find(theme => theme.id === 'peach')!;
const rubyEmber = INTERFACE_THEMES.find(theme => theme.id === 'ruby-ember')!;
const smokeGold = INTERFACE_THEMES.find(theme => theme.id === 'smoke-gold')!;
const pureGold = INTERFACE_THEMES.find(theme => theme.id === 'pure-gold')!;
const status = (owned: boolean, productId?: string): TwelveStoreStatus => ({ store: 'bazaar', configured: true, owned, productId });
const key = 'dooz_interface_theme_v1';
type BillingOperation = (options?: { productId: string }) => Promise<TwelveStoreStatus>;

describe('InterfaceTheme', () => {
  let memory: Map<string, string>;
  let purchase: ReturnType<typeof vi.fn<BillingOperation>>;
  let restore: typeof purchase;
  let getStatus: typeof purchase;

  beforeEach(() => {
    memory = new Map<string, string>();
    purchase = vi.fn<BillingOperation>(async () => status(false));
    restore = vi.fn<BillingOperation>(async () => status(false));
    getStatus = vi.fn<BillingOperation>(async options => status(false, options?.productId));
    TestBed.configureTestingModule({ providers: [
      { provide: DeviceStorage, useValue: {
        canReadStats: () => true,
        getItem: (id: string) => memory.get(id) ?? null,
        setItem: (id: string, value: string) => memory.set(id, value),
        removeItem: (id: string) => memory.delete(id),
      } },
      { provide: NATIVE_TWELVE_BILLING, useValue: { getStatus, restore, purchase } },
    ] });
  });

  afterEach(() => { delete document.documentElement.dataset['doozTheme']; });

  it('shows the price of each theme in the picker', async () => {
    const fixture = TestBed.createComponent(InterfaceThemePicker);
    await TestBed.inject(InterfaceTheme).ready;
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement;
    const format = new Intl.NumberFormat('fa');
    expect(root.querySelector('[data-theme-sample="pure-gold"] small')?.textContent).toContain(format.format(30_000));
    expect(root.querySelector('[data-theme-sample="smoke-gold"] small')?.textContent).toContain(format.format(20_000));
  });

  it.each([peach, rubyEmber, smokeGold, pureGold])('unlocks only $id after purchase and keeps base modes selectable', async (theme) => {
    const themes = TestBed.inject(InterfaceTheme);
    await themes.ready;
    expect(themes.select(theme)).toBe(false);
    purchase.mockResolvedValueOnce(status(true, theme.productId));
    await themes.purchase(theme);
    expect(purchase).toHaveBeenCalledWith({ productId: theme.productId });
    expect(themes.active()).toBe(theme);
    expect(TestBed.inject(PlayerStats).colorMode()).toBe(theme.mode);
    expect(themes.owns(cobalt)).toBe(false);
    expect(document.documentElement.dataset['doozTheme']).toBe(theme.id);

    themes.setBase('light');
    expect(TestBed.inject(PlayerStats).colorMode()).toBe('light');
    expect(memory.has(key)).toBe(false);
    expect(document.documentElement.dataset['doozTheme']).toBeUndefined();
    expect(themes.select(theme)).toBe(true);
    expect(purchase).toHaveBeenCalledTimes(1);
  });

  it('requires verified ownership before applying a saved theme and restores by product ID', async () => {
    memory.set(key, jade.id);
    const themes = TestBed.inject(InterfaceTheme);
    await themes.ready;
    expect(themes.active()).toBeNull();
    purchase.mockRejectedValueOnce({ code: 'CANCELED' });
    await themes.purchase(jade);
    expect(themes.owns(jade)).toBe(false);
    expect(themes.message()).toBe('خرید لغو شد.');
    restore.mockImplementation(async options => status(options?.productId === jade.productId, options?.productId));
    await themes.restore();
    expect(restore).toHaveBeenCalledTimes(INTERFACE_THEMES.length);
    expect(restore).toHaveBeenCalledWith({ productId: peach.productId });
    expect(themes.active()).toBe(jade);
    expect(themes.owns(cobalt)).toBe(false);
  });

  it('previews every paid theme in test mode and restores the real theme without billing', async () => {
    memory.set(key, jade.id);
    getStatus.mockImplementation(async options => status(options?.productId === jade.productId, options?.productId));
    const themes = TestBed.inject(InterfaceTheme);
    const coins = TestBed.inject(CoinService);
    await themes.ready;
    coins.enterSandbox();
    for (const theme of INTERFACE_THEMES) {
      expect(themes.select(theme)).toBe(true);
      expect(document.documentElement.dataset['doozTheme']).toBe(theme.id);
    }
    await themes.purchase(cobalt);
    await themes.restore();
    expect(purchase).not.toHaveBeenCalled();
    expect(restore).not.toHaveBeenCalled();
    expect(memory.get(key)).toBe(jade.id);

    coins.exitSandbox();
    expect(themes.active()).toBe(jade);
    expect(themes.owns(cobalt)).toBe(false);
    expect(document.documentElement.dataset['doozTheme']).toBe(jade.id);
  });
});
