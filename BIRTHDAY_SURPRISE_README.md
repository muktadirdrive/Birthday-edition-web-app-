# BirthdaySurprise — Page 6 Module Guide

`<BirthdaySurprise />` is a self-contained React + TypeScript + Tailwind + Framer Motion (`motion/react`) module mounted as **Page 6** (`06 / 09 · Birthday Surprise`) in this birthday website, keeping Chapters 01–05 before it and Chapters 07–09 after it intact.

---

## 1. Expected Files in `/public/birthday/`

All 50 sticker/frame assets + 8 photos (plus optional `bgm.mp3`) live in `/public/birthday/` and are referenced as `/birthday/<filename>`:

### Backgrounds, Frames & Papers
- `bg-main.png`
- `diary.png`
- `filmstrip.png`
- `frame-rococo.png`
- `frame-stamp.png`
- `frame-star.png`
- `frame-tamagotchi.png`
- `letter-paper.png`
- `note-lined.png`
- `note-yellow.png`

### Characters, Cakes, Gifts & Decorative Stickers
- `bunnies.png`
- `butterfly.png`
- `button-black.png`
- `cake-lit.png`
- `cake-out.png`
- `cake-small.png`
- `cat-happy.png`
- `cat-roses.png`
- `cat-sad.png`
- `cat-siamese-gifts.png`
- `charm-heart.png`
- `clamp-clip.png`
- `cocktail.png`
- `dachshund.png`
- `daisies.png`
- `dogs.png`
- `doll.png`
- `firework.png`
- `gem-heart.png`
- `gift-bouquet.png`
- `gift-boxes.png`
- `gift-letters.png`
- `gingham-burst.png`
- `glass-flowers.png`
- `glass-star.png`
- `paperclip.png`
- `pearl-bow.png`
- `quilted-star.png`
- `stamp-heart.png`
- `star-blue.png`
- `star-gold.png`
- `star-leopard.png`
- `star-pink.png`
- `sticker-happy-birthday.png`
- `sticker-main-character.png`
- `sticker-princess.png`
- `streamers.png`
- `swirl.png`
- `tape-birthday-girl.png`
- `vinyl-heart.png`

### User Photos & Optional Audio
- `photo1.jpg` (`CONFIG.photos.intro`)
- `photo2.jpg` (`CONFIG.photos.letter1`)
- `photo3.jpg` (`CONFIG.photos.letter2`)
- `photo4.jpg` (`CONFIG.photos.film1`)
- `photo5.jpg` (`CONFIG.photos.film2`)
- `photo6.jpg` (`CONFIG.photos.film3`)
- `photo7.jpg` (`CONFIG.photos.journalStar`)
- `photo8.jpg` (`CONFIG.photos.journalTama`)
- `bgm.mp3` *(optional; if omitted, the Surprise mute button hides automatically)*

---

## 2. How `<BirthdaySurprise />` Is Mounted as Page 6

### In this app (`src/state/sceneMachine.ts` + `src/App.tsx`):
- `'surprise'` is inserted at index `5` (Page 6) in `SCENE_ORDER` right after `'collage'` and before `'wish'`, `'idcard'`, and `'chat'`.
- `src/App.tsx` renders `<BirthdaySurprise onExitNext={handleNext} />` when `scene === 'surprise'`.
- Visiting `/?scene=surprise` jumps directly to Page 6.

### In React Router (`react-router-dom`):
```tsx
import BirthdaySurprise from './components/BirthdaySurprise';

<Route path="/page-6" element={<BirthdaySurprise />} />
```

---

## 3. Customizing `CONFIG` & `PLACEMENT`

Open `src/components/BirthdaySurprise.tsx`:

- **Names & Messages (`CONFIG`)**: Edit `recipientName`, `senderName`, `letterText`, `journalWishText`, `noteLinedText`, `noteYellowText`, and `bgm` at the top of the file. `{recipientName}` and `{senderName}` placeholders inside text arrays are interpolated automatically.
- **Photos (`CONFIG.photos`)**: Replace any filename (`photo1.jpg`–`photo8.jpg`) matching files placed in `/public/birthday/`.
- **Positions & Frame Windows (`PLACEMENT`)**: All slide element coordinates (`x`, `y`, `w`, `rotate`, `delay`) and photo aperture bounds (`PLACEMENT.photoWindows`) are declared in `%` of the `1600x900` stage at the top of `src/components/BirthdaySurprise.tsx`.
