// Runs after "cap sync": replaces the default Android launcher icons with ours.
// Never fails the build: on any problem it just keeps the default icons.
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
try {
  const sharp = (await import('sharp')).default;
  const res = 'android/app/src/main/res';
  if (!existsSync(res) || !existsSync('icon.png') || !existsSync('icon-foreground.png')) {
    console.log('icons: skipped (files missing)');
  } else {
    const legacy = { mdpi: 48, hdpi: 72, xhdpi: 96, xxhdpi: 144, xxxhdpi: 192 };
    const adaptive = { mdpi: 108, hdpi: 162, xhdpi: 216, xxhdpi: 324, xxxhdpi: 432 };
    for (const d of Object.keys(legacy)) {
      const dir = `${res}/mipmap-${d}`;
      mkdirSync(dir, { recursive: true });
      const s = legacy[d];
      await sharp('icon.png').resize(s, s).png().toFile(`${dir}/ic_launcher.png`);
      const mask = Buffer.from(`<svg width="${s}" height="${s}"><circle cx="${s / 2}" cy="${s / 2}" r="${s / 2}" fill="#fff"/></svg>`);
      await sharp('icon.png').resize(s, s).composite([{ input: mask, blend: 'dest-in' }]).png().toFile(`${dir}/ic_launcher_round.png`);
      const a = adaptive[d];
      await sharp('icon-foreground.png').resize(a, a).png().toFile(`${dir}/ic_launcher_foreground.png`);
    }
    mkdirSync(`${res}/drawable`, { recursive: true });
    writeFileSync(`${res}/drawable/ic_launcher_background.xml`,
      '<?xml version="1.0" encoding="utf-8"?>\n<vector xmlns:android="http://schemas.android.com/apk/res/android" android:width="108dp" android:height="108dp" android:viewportWidth="108" android:viewportHeight="108"><path android:fillColor="#25384f" android:pathData="M0,0h108v108h-108z"/></vector>\n');
    console.log('icons: done');
  }
} catch (e) {
  console.log('icons: skipped (' + e.message + ')');
}
