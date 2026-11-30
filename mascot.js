/* Pet Voices – cartoon SVG mascot builder. One friendly face family, many animals. */
(function () {
  function shade(hex, amt) {
    const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    const f = v => Math.max(0, Math.min(255, Math.round(v + (amt < 0 ? v * amt : (255 - v) * amt))));
    return '#' + [f(r), f(g), f(b)].map(v => v.toString(16).padStart(2, '0')).join('');
  }
  function build(m, label) {
    const B = m.body, A = m.accent, line = shade(A, -0.45), light = shade(B, 0.55);
    const s = []; const back = [];
    // ears & head toppers (drawn behind head)
    switch (m.ears) {
      case 'floppy': back.push(`<g class="ear ear-l"><ellipse cx="46" cy="104" rx="20" ry="40" fill="${A}" transform="rotate(18 46 104)"/></g><g class="ear ear-r"><ellipse cx="154" cy="104" rx="20" ry="40" fill="${A}" transform="rotate(-18 154 104)"/></g>`); break;
      case 'pointy': back.push(`<g class="ear ear-l"><path d="M52 92 L60 34 Q64 28 70 33 L98 64 Z" fill="${B}" stroke="${line}" stroke-opacity=".25" stroke-width="3" stroke-linejoin="round"/><path d="M62 78 L65 46 L86 66 Z" fill="#ffb3c7"/></g><g class="ear ear-r"><path d="M148 92 L140 34 Q136 28 130 33 L102 64 Z" fill="${B}" stroke="${line}" stroke-opacity=".25" stroke-width="3" stroke-linejoin="round"/><path d="M138 78 L135 46 L114 66 Z" fill="#ffb3c7"/></g>`); break;
      case 'round': back.push(`<g class="ear ear-l"><circle cx="58" cy="60" r="22" fill="${A}"/><circle cx="58" cy="60" r="12" fill="#ffc2d1"/></g><g class="ear ear-r"><circle cx="142" cy="60" r="22" fill="${A}"/><circle cx="142" cy="60" r="12" fill="#ffc2d1"/></g>`); break;
      case 'bunny': back.push(`<g class="ear ear-l"><ellipse cx="76" cy="38" rx="15" ry="42" fill="${B}" stroke="${A}" stroke-width="3" transform="rotate(-10 76 38)"/><ellipse cx="76" cy="40" rx="7" ry="30" fill="#ffc2d1" transform="rotate(-10 76 40)"/></g><g class="ear ear-r"><ellipse cx="124" cy="38" rx="15" ry="42" fill="${B}" stroke="${A}" stroke-width="3" transform="rotate(10 124 38)"/><ellipse cx="124" cy="40" rx="7" ry="30" fill="#ffc2d1" transform="rotate(10 124 40)"/></g>`); break;
      case 'long': back.push(`<g class="ear ear-l"><ellipse cx="66" cy="44" rx="13" ry="38" fill="${B}" stroke="${A}" stroke-width="3" transform="rotate(-24 66 44)"/><ellipse cx="66" cy="46" rx="6" ry="26" fill="${A}" transform="rotate(-24 66 46)"/></g><g class="ear ear-r"><ellipse cx="134" cy="44" rx="13" ry="38" fill="${B}" stroke="${A}" stroke-width="3" transform="rotate(24 134 44)"/><ellipse cx="134" cy="46" rx="6" ry="26" fill="${A}" transform="rotate(24 134 46)"/></g>`); break;
      case 'side': back.push(`<g class="ear ear-l"><ellipse cx="40" cy="86" rx="24" ry="12" fill="${m.spots ? '#ffd6e0' : A}" stroke="${line}" stroke-opacity=".2" stroke-width="3" transform="rotate(-20 40 86)"/></g><g class="ear ear-r"><ellipse cx="160" cy="86" rx="24" ry="12" fill="${m.spots ? '#ffd6e0' : A}" stroke="${line}" stroke-opacity=".2" stroke-width="3" transform="rotate(20 160 86)"/></g>`); break;
      case 'tuft': back.push(`<g class="ear tuft"><path d="M100 50 Q88 18 72 22 Q90 32 92 52 Z M100 50 Q104 14 120 16 Q106 30 108 52 Z" fill="${A}"/></g>`); break;
      case 'crest': back.push(`<g class="ear tuft">${[-22, 0, 22].map(a => `<g transform="rotate(${a} 100 56)"><line x1="100" y1="56" x2="100" y2="16" stroke="${line}" stroke-width="3" stroke-linecap="round"/><circle cx="100" cy="14" r="7" fill="#3d8fb8"/><circle cx="100" cy="14" r="3" fill="#f2d36b"/></g>`).join('')}</g>`); break;
    }
    if (m.horns) back.push(`<path d="M70 58 Q58 30 72 22 Q70 40 82 54 Z" fill="#fff4d6" stroke="#d8c08a" stroke-width="2.5"/><path d="M130 58 Q142 30 128 22 Q130 40 118 54 Z" fill="#fff4d6" stroke="#d8c08a" stroke-width="2.5"/>`);
    if (m.comb) back.push(`<g class="comb"><circle cx="86" cy="50" r="${m.big ? 13 : 10}" fill="#ff6b6b"/><circle cx="100" cy="${m.big ? 40 : 44}" r="${m.big ? 15 : 12}" fill="#ff6b6b"/><circle cx="114" cy="50" r="${m.big ? 13 : 10}" fill="#ff6b6b"/></g>`);
    if (m.spikes) back.push(`<g>${Array.from({ length: 11 }, (_, i) => { const a = Math.PI * (1.05 + i * 0.09); const x = 100 + Math.cos(a) * 66, y = 110 + Math.sin(a) * 66, x2 = 100 + Math.cos(a) * 92, y2 = 110 + Math.sin(a) * 92; const p = Math.PI / 2; return `<path d="M${x + Math.cos(a + p) * 9} ${y + Math.sin(a + p) * 9} L${x2} ${y2} L${x - Math.cos(a + p) * 9} ${y - Math.sin(a + p) * 9} Z" fill="${A}"/>`; }).join('')}</g>`);
    // head
    s.push(`<ellipse class="head" cx="100" cy="112" rx="64" ry="60" fill="${B}" stroke="${line}" stroke-opacity=".18" stroke-width="3"/>`);
    if (m.spots) s.push(`<ellipse cx="70" cy="80" rx="16" ry="12" fill="${A}" opacity=".9"/><ellipse cx="140" cy="132" rx="11" ry="9" fill="${A}" opacity=".9"/>`);
    if (m.wool) s.push(`<g fill="${shade(B, 0.4)}" stroke="${line}" stroke-opacity=".12" stroke-width="2">${[70, 86, 100, 114, 130].map((x, i) => `<circle cx="${x}" cy="${60 + (i % 2) * -6}" r="15"/>`).join('')}</g>`);
    if (m.mane) s.push(`<path d="M86 54 Q100 34 116 54 Q108 50 104 62 Q98 50 86 54 Z" fill="${A}"/>`);
    if (m.mask) s.push(`<path d="M50 100 Q100 76 150 100 Q140 120 118 108 Q100 98 82 108 Q60 120 50 100 Z" fill="${A}" opacity=".55"/>`);
    // eyes
    const ey = m.frog ? 70 : 102, ex = m.frog ? 30 : 24;
    if (m.frog) s.push(`<circle cx="${100 - ex}" cy="${ey}" r="22" fill="${B}" stroke="${line}" stroke-opacity=".18" stroke-width="3"/><circle cx="${100 + ex}" cy="${ey}" r="22" fill="${B}" stroke="${line}" stroke-opacity=".18" stroke-width="3"/>`);
    s.push(`<g class="eyes">${[-1, 1].map(d => `<g><circle cx="${100 + d * ex}" cy="${ey}" r="12" fill="#3a2e39"/><circle cx="${100 + d * ex + 4}" cy="${ey - 4}" r="4.5" fill="#fff"/><circle cx="${100 + d * ex - 3}" cy="${ey + 4}" r="2" fill="#fff" opacity=".8"/></g>`).join('')}</g>`);
    s.push(`<ellipse cx="62" cy="128" rx="11" ry="7" fill="#ff9fb5" opacity=".55"/><ellipse cx="138" cy="128" rx="11" ry="7" fill="#ff9fb5" opacity=".55"/>`);
    // snout + mouth
    const mouth = (y, w) => `<path class="mouth" d="M${100 - w} ${y} Q100 ${y + 14} ${100 + w} ${y}" fill="#7a3b4a" stroke="#5a2b3a" stroke-width="3" stroke-linecap="round"/>`;
    switch (m.snout) {
      case 'dog': s.push(`<ellipse cx="100" cy="132" rx="30" ry="22" fill="${light}"/><path d="M88 122 Q100 114 112 122 Q108 132 100 133 Q92 132 88 122 Z" fill="#3a2e39"/><line x1="100" y1="133" x2="100" y2="140" stroke="#3a2e39" stroke-width="3"/>${mouth(141, 12)}`); break;
      case 'cat': s.push(`<path d="M94 122 L106 122 L100 129 Z" fill="#ff8fab" stroke="#e06f8f" stroke-width="2" stroke-linejoin="round"/>${mouth(135, 10)}`); break;
      case 'beak': s.push(`<path class="beak" d="M86 124 Q100 116 114 124 L100 146 Z" fill="#ffb347" stroke="#e08f2a" stroke-width="2.5" stroke-linejoin="round"/>`); if (m.wattle || m.comb) s.push(`<ellipse cx="100" cy="154" rx="7" ry="11" fill="#ff6b6b"/>`); break;
      case 'bill': s.push(`<ellipse class="beak" cx="100" cy="134" rx="30" ry="12" fill="#ffb347" stroke="#e08f2a" stroke-width="2.5"/><circle cx="92" cy="130" r="2" fill="#c2741d"/><circle cx="108" cy="130" r="2" fill="#c2741d"/>`); break;
      case 'pig': s.push(`<ellipse cx="100" cy="132" rx="22" ry="15" fill="${A}" stroke="${shade(A, -0.2)}" stroke-width="2.5"/><ellipse cx="93" cy="132" rx="4" ry="6" fill="#c76a85"/><ellipse cx="107" cy="132" rx="4" ry="6" fill="#c76a85"/>${mouth(152, 9)}`); break;
      case 'muzzle': s.push(`<ellipse cx="100" cy="140" rx="36" ry="24" fill="${m.spots ? '#ffd6e0' : light}" stroke="${line}" stroke-opacity=".15" stroke-width="2.5"/><ellipse cx="88" cy="136" rx="4.5" ry="6" fill="#6b4a52"/><ellipse cx="112" cy="136" rx="4.5" ry="6" fill="#6b4a52"/>${mouth(150, 11)}`); if (m.ring) s.push(`<circle cx="100" cy="150" r="9" fill="none" stroke="#e8c15a" stroke-width="4"/>`); break;
      case 'rodent': s.push(`<ellipse cx="100" cy="128" rx="6" ry="4.5" fill="#ff8fab"/>${mouth(135, 8)}<rect x="95" y="138" width="10" height="8" rx="2" fill="#fff" stroke="#e5d6d6" stroke-width="1.5"/>`); break;
      case 'frog': s.push(`<path class="mouth" d="M58 124 Q100 160 142 124" fill="none" stroke="#3d7a35" stroke-width="5" stroke-linecap="round"/>`); break;
    }
    if (m.beard) s.push(`<path d="M90 162 Q100 190 110 162 Z" fill="${A}"/>`);
    if (m.whiskers) s.push(`<g stroke="${line}" stroke-opacity=".45" stroke-width="2.2" stroke-linecap="round"><line x1="70" y1="128" x2="42" y2="122"/><line x1="70" y1="134" x2="42" y2="138"/><line x1="130" y1="128" x2="158" y2="122"/><line x1="130" y1="134" x2="158" y2="138"/></g>`);
    return `<svg viewBox="0 0 200 200" role="img" aria-label="${label || 'Pet mascot'}" xmlns="http://www.w3.org/2000/svg"><ellipse cx="100" cy="186" rx="54" ry="8" fill="#000" opacity=".07" class="shadow"/><g class="bob">${back.join('')}${s.join('')}</g></svg>`;
  }
  window.PVMascot = { build };
})();
