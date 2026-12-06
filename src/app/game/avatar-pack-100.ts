import { Headwear, iranPortraitUrl } from './iran-portrait';

// Stable IDs for saved profiles and multiplayer.
export const LEGACY_PACK_IDS = [
  "pack_fb_messi", "pack_fb_ronaldo", "pack_fb_mbappe", "pack_fb_haaland", "pack_fb_neymar",
  "pack_fb_bellingham", "pack_fb_vinicius", "pack_fb_yamal", "pack_fb_salah", "pack_fb_debruyne",
  "pack_fb_modric", "pack_fb_lewandowski", "pack_fb_kane", "pack_fb_saka", "pack_fb_pedri",
  "pack_fb_benzema", "pack_fb_zidane", "pack_fb_ronaldinho", "pack_fb_beckham", "pack_fb_maradona",
  "pack_fb_pele", "pack_fb_ibrahimovic", "pack_fb_neuer", "pack_fb_buffon", "pack_fb_ramos",
  "pack_celeb_cruise", "pack_celeb_dicaprio", "pack_celeb_pitt", "pack_celeb_depp", "pack_celeb_rdj",
  "pack_celeb_keanu", "pack_celeb_jackie", "pack_celeb_hanks", "pack_celeb_freeman", "pack_celeb_pacino",
  "pack_celeb_deniro", "pack_celeb_willsmith", "pack_celeb_rock", "pack_celeb_momoa", "pack_celeb_hemsworth",
  "pack_celeb_holland", "pack_celeb_chalamet", "pack_celeb_murphy", "pack_celeb_scarlett", "pack_celeb_emma",
  "pack_celeb_margot", "pack_celeb_angelina", "pack_celeb_zendaya", "pack_celeb_chaplin", "pack_celeb_bean",
  "pack_toon_detective", "pack_toon_ninja", "pack_toon_knight", "pack_toon_pirate", "pack_toon_astronaut",
  "pack_toon_wizard", "pack_toon_robot", "pack_toon_hero", "pack_toon_chef", "pack_toon_viking",
  "pack_toon_cowboy", "pack_toon_skater", "pack_toon_gamer", "pack_toon_scientist", "pack_toon_pilot",
  "pack_toon_samurai", "pack_toon_prince", "pack_toon_queen", "pack_toon_fairy", "pack_toon_dragonrider",
  "pack_toon_steampunk", "pack_toon_dj", "pack_toon_painter", "pack_toon_explorer", "pack_toon_cyber",
  "pack_ani_fox", "pack_ani_panda", "pack_ani_lion", "pack_ani_tiger", "pack_ani_wolf",
  "pack_ani_cat", "pack_ani_dog", "pack_ani_owl", "pack_ani_penguin", "pack_ani_koala",
  "pack_ani_bunny", "pack_ani_bear", "pack_ani_monkey", "pack_ani_eagle", "pack_ani_falcon",
  "pack_ani_dragon", "pack_ani_unicorn", "pack_ani_raccoon", "pack_ani_squirrel", "pack_ani_deer",
  "pack_ani_flamingo", "pack_ani_dolphin", "pack_ani_whale", "pack_ani_frog", "pack_ani_hamster",
] as const;

const RIVAL_HEADWEAR: readonly Headwear[] = [
  'band', 'shieldhelm', 'leopard', 'archer', 'feather', 'veil', 'mason', 'veil', 'smith', 'simurgh',
  'helm', 'band', 'diadem', 'diadem', 'veil', 'veil', 'helm', 'helm', 'feather', 'helm',
  'helm', 'helm', 'veil', 'veil', 'horse',
];

const RIVAL_PORTRAIT_COUNT = 10;

export function epicPortraitUrl(index: number): string {
  if (index >= 0 && index < RIVAL_PORTRAIT_COUNT) {
    return `avatars/rivals/bot-${index + 1}.webp`;
  }
  const variation = RIVAL_HEADWEAR[index] ? index : 0;
  return iranPortraitUrl({ era: 'epic', headwear: RIVAL_HEADWEAR[variation], variation });
}
