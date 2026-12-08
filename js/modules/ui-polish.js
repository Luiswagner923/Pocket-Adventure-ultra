/* Pocket Adventure — battle intro skip, PC wallpapers, metallic badges
   Part of the v25 module split. Shares core helpers (loadSave, writeSave, showToast, playTone, …) declared in js/core/core.js. */


  // =========================================================================
  // V21.1: TAP-TO-SKIP BATTLE INTRO, WALLPAPER FIX & METALLIC SVG BADGES
  // =========================================================================
  (function initV21_1() {
    const cine = document.getElementById('wb-cine-intro');
    if (cine) {
      cine.style.cursor = 'pointer';
      cine.addEventListener('click', () => cine.classList.add('hidden'));
    }

    // Apply Strange Trainer Device wallpaper to the modal root (.pc-screen)
    document.querySelectorAll('.pc-wallpaper-bar').forEach(bar => {
      const modal = bar.closest('.pc-screen, #pc-storage-modal, #sanc-roster-modal');
      if (!modal) return;
      const activeBtn = bar.querySelector('.pc-wp-btn.active') || bar.querySelector('.pc-wp-btn');
      const initWp = activeBtn ? (activeBtn.dataset.wp || 'viridian') : 'viridian';
      modal.setAttribute('data-wp', initWp);
      bar.querySelectorAll('.pc-wp-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          modal.setAttribute('data-wp', btn.dataset.wp || 'viridian');
        });
      });
    });

    const KANTO_BADGE_SVGS = [
      `<svg viewBox="0 0 40 40" class="kanto-badge-svg"><polygon points="20,3 35,14 29,35 11,35 5,14" fill="url(#bgBoulder)" stroke="#e2e8f0" stroke-width="2"/><polygon points="20,9 29,16 25,30 15,30 11,16" fill="#94a3b8" opacity="0.55"/><defs><linearGradient id="bgBoulder" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#cbd5e1"/><stop offset="100%" stop-color="#475569"/></linearGradient></defs></svg>`,
      `<svg viewBox="0 0 40 40" class="kanto-badge-svg"><path d="M20 4 C28 15 33 22 33 27 A13 13 0 0 1 7 27 C7 22 12 15 20 4 Z" fill="url(#bgCascade)" stroke="#bae6fd" stroke-width="2"/><ellipse cx="16" cy="24" rx="3.5" ry="6" fill="#e0f2fe" opacity="0.55"/><defs><linearGradient id="bgCascade" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#38bdf8"/><stop offset="100%" stop-color="#0369a1"/></linearGradient></defs></svg>`,
      `<svg viewBox="0 0 40 40" class="kanto-badge-svg"><polygon points="20,3 24,14 36,14 26,22 30,35 20,27 10,35 14,22 4,14 16,14" fill="url(#bgThunder)" stroke="#fef08a" stroke-width="1.8"/><defs><linearGradient id="bgThunder" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fde047"/><stop offset="100%" stop-color="#ca8a04"/></linearGradient></defs></svg>`,
      `<svg viewBox="0 0 40 40" class="kanto-badge-svg"><circle cx="20" cy="20" r="15" fill="none" stroke="#f472b6" stroke-width="4" stroke-dasharray="12 6"/><circle cx="20" cy="20" r="10" fill="url(#bgRainbow)" stroke="#bbf7d0" stroke-width="2"/><circle cx="20" cy="20" r="4.5" fill="#fde047"/><defs><linearGradient id="bgRainbow" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#4ade80"/><stop offset="50%" stop-color="#38bdf8"/><stop offset="100%" stop-color="#c084fc"/></linearGradient></defs></svg>`,
      `<svg viewBox="0 0 40 40" class="kanto-badge-svg"><path d="M20 35 C9 26 5 19 5 13 A8 8 0 0 1 20 9 A8 8 0 0 1 35 13 C35 19 31 26 20 35 Z" fill="url(#bgSoul)" stroke="#f5d0fe" stroke-width="2"/><defs><linearGradient id="bgSoul" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#e879f9"/><stop offset="100%" stop-color="#7e22ce"/></linearGradient></defs></svg>`,
      `<svg viewBox="0 0 40 40" class="kanto-badge-svg"><circle cx="20" cy="20" r="15" fill="url(#bgMarsh)" stroke="#fef08a" stroke-width="2"/><circle cx="20" cy="20" r="9" fill="none" stroke="#fef9c3" stroke-width="2"/><circle cx="20" cy="20" r="4" fill="#fef08a"/><defs><linearGradient id="bgMarsh" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#facc15"/><stop offset="100%" stop-color="#a16207"/></linearGradient></defs></svg>`,
      `<svg viewBox="0 0 40 40" class="kanto-badge-svg"><path d="M20 4 C27 12 33 17 31 27 C29 33 25 36 20 36 C15 36 11 33 9 27 C7 17 13 12 20 4 Z" fill="url(#bgVolcano)" stroke="#fed7aa" stroke-width="2"/><path d="M20 15 C24 20 25 26 20 31 C15 26 16 20 20 15 Z" fill="#fef08a"/><defs><linearGradient id="bgVolcano" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fb923c"/><stop offset="100%" stop-color="#b91c1c"/></linearGradient></defs></svg>`,
      `<svg viewBox="0 0 40 40" class="kanto-badge-svg"><path d="M20 4 L29 18 L24 18 L31 29 L22 29 L22 36 L18 36 L18 29 L9 29 L16 18 L11 18 Z" fill="url(#bgEarth)" stroke="#bbf7d0" stroke-width="1.8"/><defs><linearGradient id="bgEarth" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#34d399"/><stop offset="100%" stop-color="#065f46"/></linearGradient></defs></svg>`
    ];

    const upgradeGymBadges = () => {
      document.querySelectorAll('#gym-badge-case .gym-badge-slot').forEach((slot, i) => {
        if (KANTO_BADGE_SVGS[i] && !slot.querySelector('svg, .badge-art')) { // v26: the player's badge art wins
          slot.innerHTML = KANTO_BADGE_SVGS[i];
        }
      });
    };

    ['btn-explore-gyms', 'btn-sanc-gyms'].forEach(id => {
      const b = document.getElementById(id);
      if (b) b.addEventListener('click', () => setTimeout(upgradeGymBadges, 60));
    });
  })();
