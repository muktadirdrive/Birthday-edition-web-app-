import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { BIRTHDAY_PHOTO_ASSETS } from './assetLoader';
import { SCATTERED_POLAROIDS } from './polaroidDeck';
import { MASONRY_TILES } from './masonryCollage';
import {
  CHAT_AVATAR_ALT,
  CHAT_AVATAR_PHOTO,
  HERO_PHOTO,
  HERO_PHOTO_ALT,
  ID_CARD_DATA,
  INTRO_TRACK_COVER,
  INTRO_TRACK_COVER_ALT,
} from '../data/birthdayData';

const PUBLIC_ROOT = path.resolve(process.cwd(), 'public');

function readText(relPath: string): string {
  return fs.readFileSync(path.resolve(process.cwd(), relPath), 'utf8');
}

function assertPublicAssetExists(webPath: string) {
  const clean = webPath.startsWith('/') ? webPath.slice(1) : webPath;
  const fullPath = path.join(PUBLIC_ROOT, clean);
  assert.ok(fs.existsSync(fullPath), `Expected public asset to exist: ${webPath}`);
}

test('all photo paths in data modules resolve to real files on disk', () => {
  const paths = [
    ...BIRTHDAY_PHOTO_ASSETS,
    ...SCATTERED_POLAROIDS.map((c) => c.photo),
    ...MASONRY_TILES.map((t) => t.photo),
    HERO_PHOTO,
    INTRO_TRACK_COVER,
    ID_CARD_DATA.photo,
    CHAT_AVATAR_PHOTO,
  ];

  for (const p of paths) {
    assertPublicAssetExists(p);
  }
});

test('intro, id card, and chat photos are distinct and carry descriptive alt text', () => {
  const standalone = [HERO_PHOTO, INTRO_TRACK_COVER, ID_CARD_DATA.photo, CHAT_AVATAR_PHOTO];
  assert.equal(new Set(standalone).size, 4);
  for (const alt of [HERO_PHOTO_ALT, INTRO_TRACK_COVER_ALT, ID_CARD_DATA.photoAlt, CHAT_AVATAR_ALT]) {
    assert.ok(alt.trim().length > 15);
  }
});

test('scene components have zero broken or unused photo references and enforce intra-scene uniqueness', () => {
  const heroSrc = readText('src/components/scenes/HeroScene.tsx');
  const magSceneSrc = readText('src/components/scenes/MagazineScene.tsx');
  const magPagesSrc = readText('src/components/MagazinePages.tsx');
  const surpriseSrc = readText('src/components/BirthdaySurprise.tsx');

  const unusedNearDuplicate = '796638757_122130468512808870_7509001632772609337_n_79082a58.jpg';
  const unusedUiRef = 'A_Romantic_Scrapbook_Cover_Story_ace6d1f9.webp';

  for (const src of [heroSrc, magSceneSrc, magPagesSrc, surpriseSrc]) {
    assert.equal(src.includes(unusedNearDuplicate), false, 'Near-duplicate image must stay unused');
    assert.equal(src.includes(unusedUiRef), false, 'UI reference image must stay unused');
  }

  // Extract /photos/... and /assets/aistudio/... image references inside HeroScene CONFIG
  const heroPhotosBlock = heroSrc.match(/photos:\s*\[([\s\S]*?)\]/)?.[1] ?? '';
  const heroPhotos = [...heroPhotosBlock.matchAll(/'(\/(?:photos|assets\/aistudio)\/[^']+)'/g)].map(
    (m) => m[1]
  );
  assert.equal(heroPhotos.length, 3);
  assert.equal(new Set(heroPhotos).size, 3);
  heroPhotos.forEach(assertPublicAssetExists);

  // Extract CONTACT_SHEET_THUMBS from MagazineScene
  const contactBlock = magSceneSrc.match(/CONTACT_SHEET_THUMBS\s*=\s*\[([\s\S]*?)\];/)?.[1] ?? '';
  const contactPhotos = [...contactBlock.matchAll(/src:\s*'([^']+)'/g)].map((m) => m[1]);
  assert.equal(contactPhotos.length, 8);
  assert.equal(new Set(contactPhotos).size, 8);
  contactPhotos.forEach(assertPublicAssetExists);

  // Extract BirthdaySurprise CONFIG.photos
  const surpriseBlock = surpriseSrc.match(/photos:\s*\{([\s\S]*?)\},/)?.[1] ?? '';
  const surprisePhotos = [...surpriseBlock.matchAll(/:\s*'([^']+)'/g)].map((m) => m[1]);
  assert.equal(surprisePhotos.length, 8);
  assert.equal(new Set(surprisePhotos).size, 8);
  surprisePhotos.forEach(assertPublicAssetExists);

  // Verify every photo reference in MagazinePages CONFIG exists on disk and no duplicate in pages 1-11
  const magConfigBlock = magPagesSrc.match(/export const MAGAZINE_CONFIG\s*=\s*\{([\s\S]*?)\}\s*as const;/)?.[1] ?? '';
  const magAllPhotos = [...magConfigBlock.matchAll(/'(\/(?:photos|assets\/aistudio)\/[^']+)'/g)].map(
    (m) => m[1]
  );
  assert.equal(magAllPhotos.length, 22);
  magAllPhotos.forEach(assertPublicAssetExists);

  // First 16 photos in MAGAZINE_CONFIG correspond to p01, p03(x4), p04, p05, p07, p08, p09(x4), p10, p11(x2)
  assert.equal(new Set(magAllPhotos.slice(0, 16)).size, 16);
});
