import { TestBed } from '@angular/core/testing';
import { gravatarUrl, hashGravatarEmail, isSafeCustomAvatarDataUrl, normalizeAvatar, STARTER_AVATARS, cartoonAvatarUrl } from './avatar';
import { DeviceStorage } from './device-storage';
import { PlayerAvatarComponent } from './player-avatar';
import { PlayerProfile } from './player-profile';
import { LEGACY_PACK_IDS, epicPortraitUrl } from './avatar-pack-100';

describe('player avatars', () => {
  afterEach(() => TestBed.resetTestingModule());

  it('normalizes email and matches the published Gravatar SHA-256 example', () => {
    expect(hashGravatarEmail(' MyEmailAddress@example.com ')).toBe('84059b07d4be67b806386c0aad8070a23f18836bbaae342275dc0a83414c32ee');
    expect(hashGravatarEmail('abc')).toBe('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
    expect(hashGravatarEmail('a'.repeat(1000))).toBe('41edece42d63e8d9bf515a9ba6932e1c20cbc9f5a5d134645adb5db1b9737ea3');
  });

  it('rejects arbitrary remote image identifiers', () => {
    expect(normalizeAvatar({cartoon:'../anything',gravatarHash:'https://example.com/image'})).toEqual({cartoon:'mint',gravatarHash:null});
    expect(gravatarUrl('https://example.com')).toBeNull();
  });

  it('keeps a local cartoon when a Gravatar image fails, and can load a different hash', async () => {
    const fixture = TestBed.createComponent(PlayerAvatarComponent);
    fixture.componentRef.setInput('avatar',{cartoon:'peach',gravatarHash:'a'.repeat(64)});
    fixture.detectChanges();
    const remote: HTMLImageElement = fixture.nativeElement.querySelector('.remote');
    remote.dispatchEvent(new Event('error'));
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.remote')).toBeNull();
    expect(fixture.nativeElement.querySelector('img').getAttribute('src')).toBe(cartoonAvatarUrl('peach'));
    fixture.componentRef.setInput('avatar',{cartoon:'peach',gravatarHash:'b'.repeat(64)});
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.remote').getAttribute('src')).toContain('b'.repeat(64));
  });

  it('persists the avatar identifier without storing the email and allows removing Gravatar', () => {
    const storage = TestBed.inject(DeviceStorage);
    const profile = TestBed.inject(PlayerProfile);
    profile.setName('  بازیکن  ');
    profile.useGravatar('myemailaddress@example.com');
    const saved = storage.getItem('dooz_profile_v1')!;
    expect(saved).not.toContain('@');
    expect(JSON.parse(saved).avatar.gravatarHash).toBe(hashGravatarEmail('myemailaddress@example.com'));
    profile.useCartoon('lilac');
    expect(profile.avatar()).toEqual({cartoon:'lilac',gravatarHash:null});
    expect(profile.name()).toBe('بازیکن');
  });

  it('validates, stores, displays, and clears a custom uploaded avatar photo', () => {
    const sampleDataUrl = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';
    expect(isSafeCustomAvatarDataUrl(sampleDataUrl)).toBe(true);
    expect(isSafeCustomAvatarDataUrl('data:image/svg+xml;base64,PHN2Zz4=')).toBe(false);
    expect(isSafeCustomAvatarDataUrl('https://evil.example/a.png')).toBe(false);

    const storage = TestBed.inject(DeviceStorage);
    const profile = TestBed.inject(PlayerProfile);
    expect(profile.useCustomPhoto(sampleDataUrl)).toBe(true);
    expect(profile.customPhoto()).toBe(sampleDataUrl);
    expect(storage.getItem('dooz_custom_avatar_v1')).toBe(sampleDataUrl);

    const fixture = TestBed.createComponent(PlayerAvatarComponent);
    fixture.componentRef.setInput('avatar', { cartoon: 'mint', gravatarHash: 'a'.repeat(64) });
    fixture.componentRef.setInput('customPhoto', profile.customPhoto());
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('img').getAttribute('src')).toBe(sampleDataUrl);
    expect(fixture.nativeElement.querySelector('.remote')).toBeNull();

    profile.useCartoon('sunny');
    expect(profile.customPhoto()).toBeNull();
    expect(storage.getItem('dooz_custom_avatar_v1')).toBeNull();
  });

  it('maps every retired portrait to a locally bundled starter and keeps the Gravatar fallback', () => {
    const starterUrls = new Set(STARTER_AVATARS.map((id) => `avatars/portraits/${id}.jpg`));
    const hash = 'a'.repeat(64);
    const replacementUrls = LEGACY_PACK_IDS.map((id) => {
      const avatar = normalizeAvatar({ cartoon: id, gravatarHash: hash });
      expect(avatar.gravatarHash).toBe(hash);
      expect(cartoonAvatarUrl(id)).toBe(cartoonAvatarUrl(avatar.cartoon));
      return cartoonAvatarUrl(avatar.cartoon);
    });
    expect(new Set(replacementUrls)).toEqual(starterUrls);
  });

  it('uses the specific epic portrait for each rival instead of the player image', () => {
    const fixture = TestBed.createComponent(PlayerAvatarComponent);
    const portraits = new Set<string>();
    for (let level = 1; level <= 10; level++) {
      fixture.componentRef.setInput('rivalLevel', level);
      fixture.detectChanges();
      const url = fixture.nativeElement.querySelector('img').getAttribute('src');
      expect(url).toBe(epicPortraitUrl(level - 1));
      portraits.add(url);
    }
    expect(portraits.size).toBe(10);
  });
});
