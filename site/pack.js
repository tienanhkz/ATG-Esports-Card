// Phim và nhạc mở Pack: Coach Pack dùng chung với Position Pack
globalThis.reelOf = type => type === 'Coach' ? 'position' : type.toLowerCase();
// Bao bì Pack: ảnh túi foil img/packs/<loại>.webp (khung 626×1060) + chữ ATG đặt chồng bằng SVG.
globalThis.packArt = type => `<svg class="pack" viewBox="0 0 626 1060" aria-hidden="true">
<image href="img/packs/${type.toLowerCase()}.webp" width="626" height="1060"/>
<g class="pktx"><text x="313" y="172" text-anchor="middle" font-size="34">ATG ESPORTS CARD</text>
<image href="img/atg.webp" x="92" y="436" width="168" height="168" style="clip-path:circle(50%)"/>
<text x="284" y="514" font-size="82" ${type.length > 6 ? 'textLength="262" lengthAdjust="spacingAndGlyphs"' : ''}>${type.toUpperCase()}</text><text x="284" y="590" font-size="82">PACK</text>
<text x="313" y="898" text-anchor="middle" font-size="32">SƯU TẬP THẺ TUYỂN THỦ</text><text x="313" y="936" text-anchor="middle" font-size="32">LIÊN QUÂN MOBILE</text></g></svg>`;
