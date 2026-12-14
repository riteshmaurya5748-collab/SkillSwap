(function () {
  'use strict';

  const store = window.SkillSwapStore.createStore();

  const uiState = {
    activeView: 'marketplace',
    search: '',
    category: 'ALL',
    level: 'ALL',
    sortBy: 'featured',
    showLeaderboard: false,
    ledgerFilter: 'ALL',
    sessionsStatusFilter: 'ALL',
    sessionsViewMode: 'list', // 'list' | 'calendar'
    draftSlots: [],
    bookingModalOfferId: null,
    selectedSlotId: null,
    cancelSessionId: null,
    ratingSessionId: null,
    selectedRating: 0
  };

  // =========================================================================
  // Helpers
  // =========================================================================

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatDateTime(ts) {
    return new Date(ts).toLocaleString(undefined, {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit'
    });
  }

  function formatTimeRange(startTs, durationMin) {
    const start = new Date(startTs);
    const end = new Date(startTs + durationMin * 60000);
    const datePart = start.toLocaleDateString(undefined, {
      weekday: 'short',
      month: 'short',
      day: 'numeric'
    });
    const startPart = start.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
    const endPart = end.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
    return `${datePart} · ${startPart} – ${endPart}`;
  }

  function formatRelativeTime(ts) {
    const diffMs = ts - Date.now();
    const absMin = Math.round(Math.abs(diffMs) / 60000);
    if (absMin < 60) {
      return diffMs >= 0 ? `in ${absMin}m` : `${absMin}m ago`;
    }
    const hrs = Math.floor(absMin / 60);
    const mins = absMin % 60;
    if (hrs < 24) {
      const label = mins > 0 ? `${hrs}h ${mins}m` : `${hrs}h`;
      return diffMs >= 0 ? `in ${label}` : `${label} ago`;
    }
    const days = Math.floor(hrs / 24);
    return diffMs >= 0 ? `in ${days}d` : `${days}d ago`;
  }

  function toLocalInputValue(ts) {
    const d = new Date(ts);
    const pad = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }

  function showToast(message, type) {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast ${type === 'error' ? 'is-error' : type === 'success' ? 'is-success' : ''}`;
    toast.innerHTML = `
      <span>${escapeHtml(message)}</span>
      <button type="button" class="toast-close" aria-label="Dismiss">&times;</button>
    `;
    toast.querySelector('.toast-close').addEventListener('click', () => toast.remove());
    container.appendChild(toast);
    setTimeout(() => {
      if (toast.parentNode) toast.remove();
    }, 5000);
  }

  function openModal(id) {
    const el = document.getElementById(id);
    if (el) el.hidden = false;
  }

  function closeModal(id) {
    const el = document.getElementById(id);
    if (el) el.hidden = true;
  }

  function closeAllModals() {
    ['booking-modal', 'confirmation-modal', 'cancel-modal', 'rating-modal', 'rollno-modal'].forEach(closeModal);
  }

  function levelBadgeClass(level) {
    if (level === 'Beginner') return 'badge-beginner';
    if (level === 'Intermediate') return 'badge-intermediate';
    return 'badge-advanced';
  }

  function statusBadgeClass(status) {
    if (status === 'Booked') return 'badge-booked';
    if (status === 'Completed') return 'badge-completed';
    return 'badge-cancelled';
  }

  // =========================================================================
  // Theme & Roll Number
  // =========================================================================

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
  }

  function renderRollNumber() {
    const roll = store.getRollNumber();
    document.getElementById('header-roll-no').textContent = roll;
    document.getElementById('hero-roll-no').textContent = roll;
    document.getElementById('footer-roll-no').textContent = roll;
  }

  // =========================================================================
  // Header, Member Switcher & Hero Stats
  // =========================================================================

  function renderHeaderAndStats() {
    const state = store.getState();
    const current = store.getCurrentMember();
    const balance = store.getMemberBalance(current.id);
    const activeBookings = store.getActiveBookings(current.id);
    const mentorBookings = store.getMentorBookings(current.id);
    const pendingMentorCount = mentorBookings.filter((b) => b.status === 'Booked').length;
    const completedTaught = mentorBookings.filter((b) => b.status === 'Completed').length;

    // Member dropdown
    const switcher = document.getElementById('member-switcher');
    switcher.innerHTML = state.members
      .map((m) => {
        const b = store.getMemberBalance(m.id);
        return `<option value="${escapeHtml(m.id)}" ${m.id === current.id ? 'selected' : ''}>${escapeHtml(m.name)} (${b} cr)</option>`;
      })
      .join('');

    const avatar = document.getElementById('header-member-avatar');
    avatar.textContent = current.initials;
    avatar.style.background = current.color;

    document.getElementById('header-credit-balance').textContent = String(balance);

    // Nav badges
    document.getElementById('badge-marketplace-count').textContent = String(state.offers.length);
    document.getElementById('badge-wallet-balance').textContent = `${balance} cr`;
    document.getElementById('badge-active-bookings').textContent = `${activeBookings.length}/${store.MAX_ACTIVE_BOOKINGS}`;
    document.getElementById('badge-mentor-bookings').textContent = String(pendingMentorCount);

    // Hero Member Banner & Stats
    const memberBanner = document.getElementById('hero-member-banner');
    if (memberBanner) {
      memberBanner.innerHTML = `
        <div class="hero-member-ident">
          <span class="member-avatar member-avatar-lg" style="background:${escapeHtml(current.color)}">${escapeHtml(current.initials)}</span>
          <div style="min-width:0;">
            <div class="hero-member-name">${escapeHtml(current.name)}</div>
            <div class="hero-member-major">${escapeHtml(current.major || 'SkillSwap Student Member')}</div>
          </div>
        </div>
        <span class="hero-active-tag">Active Profile</span>
      `;
    }

    const meterSegments = [0, 1, 2]
      .map((idx) => `<span class="booking-meter-seg ${idx < activeBookings.length ? 'is-filled' : ''}"></span>`)
      .join('');

    document.getElementById('hero-stats').innerHTML = `
      <div class="hero-stat-box">
        <div class="hero-stat-label">Balance</div>
        <div class="hero-stat-val">${balance} cr</div>
      </div>
      <div class="hero-stat-box">
        <div class="hero-stat-label">Active Bookings</div>
        <div class="hero-stat-val">${activeBookings.length} / ${store.MAX_ACTIVE_BOOKINGS}</div>
        <div class="booking-meter" aria-hidden="true">${meterSegments}</div>
      </div>
      <div class="hero-stat-box">
        <div class="hero-stat-label">Sessions Taught</div>
        <div class="hero-stat-val">${completedTaught}</div>
      </div>
    `;
  }

  function switchView(viewName) {
    uiState.activeView = viewName;
    document.querySelectorAll('.nav-tab').forEach((tab) => {
      tab.classList.toggle('is-active', tab.dataset.view === viewName);
    });
    document.querySelectorAll('.module-view').forEach((sec) => {
      const match = sec.id === `view-${viewName}`;
      sec.hidden = !match;
      sec.classList.toggle('is-active', match);
    });
    renderActiveView();
  }

  // =========================================================================
  // View 1: Skill Marketplace
  // =========================================================================

  function populateCategorySelects() {
    const filterSelect = document.getElementById('filter-category');
    const offerSelect = document.getElementById('offer-category');
    const catOptions = store.CATEGORIES.map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join('');
    filterSelect.innerHTML = `<option value="ALL">All Categories</option>${catOptions}`;
    offerSelect.innerHTML = catOptions;
  }

  function renderRecommendations() {
    const current = store.getCurrentMember();
    const rec = store.getRecommendedOffers(current.id);
    const strip = document.getElementById('recommended-strip');

    if (rec.items.length === 0) {
      strip.hidden = true;
      strip.innerHTML = '';
      return;
    }

    strip.hidden = false;
    strip.innerHTML = `
      <div class="rec-header">
        <div class="rec-title">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
          </svg>
          <span>Recommended for ${escapeHtml(current.name)}</span>
        </div>
        <span class="muted" style="font-size:0.78rem;">Based on your bookings in ${rec.basedOnCategories.map(escapeHtml).join(', ')}</span>
      </div>
      <div class="rec-cards">
        ${rec.items
          .map(
            (item) => `
          <div class="rec-card">
            <div>
              <div class="rec-card-title">${escapeHtml(item.offer.title)}</div>
              <div class="rec-card-meta">${escapeHtml(item.mentorName)} · ${item.offer.cost} cr · ${item.openSlotCount} open slot${item.openSlotCount === 1 ? '' : 's'}</div>
            </div>
            <button type="button" class="btn btn-primary btn-sm" data-open-booking="${escapeHtml(item.offer.id)}">Book</button>
          </div>
        `
          )
          .join('')}
      </div>
    `;
  }

  function renderLeaderboard() {
    const panel = document.getElementById('leaderboard-panel');
    const toggleBtn = document.getElementById('toggle-leaderboard-btn');
    panel.hidden = !uiState.showLeaderboard;
    toggleBtn.setAttribute('aria-expanded', String(uiState.showLeaderboard));
    if (!uiState.showLeaderboard) return;

    const leaders = store.getMentorLeaderboard();
    document.getElementById('leaderboard-list').innerHTML = leaders
      .map(
        (entry, idx) => `
      <div class="leader-card ${idx === 0 ? 'is-top-1' : ''}">
        <div class="leader-rank">#${idx + 1}</div>
        <span class="member-avatar" style="background:${escapeHtml(entry.member.color)}">${escapeHtml(entry.member.initials)}</span>
        <div class="leader-info">
          <div class="leader-name">${escapeHtml(entry.member.name)}</div>
          <div class="leader-stats">
            ${entry.completedCount} completed · ${entry.avgRating !== null ? `★ ${entry.avgRating}` : 'No ratings'} · ${entry.creditsEarned} cr earned
          </div>
        </div>
      </div>
    `
      )
      .join('');
  }

  function renderMarketplace() {
    renderRecommendations();
    renderLeaderboard();

    const current = store.getCurrentMember();
    const results = store.queryMarketplace({
      search: uiState.search,
      category: uiState.category,
      level: uiState.level,
      sortBy: uiState.sortBy
    });

    const hasActiveFilter = Boolean(uiState.search.trim()) || uiState.category !== 'ALL' || uiState.level !== 'ALL';
    document.getElementById('clear-filters-btn').hidden = !hasActiveFilter;
    document.getElementById('marketplace-results-count').textContent = `Showing ${results.length} skill offer${results.length === 1 ? '' : 's'}`;

    const grid = document.getElementById('marketplace-grid');
    if (results.length === 0) {
      grid.innerHTML = `
        <div class="empty-state" style="grid-column: 1 / -1;">
          <div class="empty-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
          </div>
          <h3>No matching skill offers</h3>
          <p>Try adjusting your search keywords, category, or difficulty level filters.</p>
          <button type="button" class="btn btn-outline btn-sm" id="empty-clear-filters-btn">Clear All Filters</button>
        </div>
      `;
      const btn = document.getElementById('empty-clear-filters-btn');
      if (btn) btn.addEventListener('click', clearMarketplaceFilters);
      return;
    }

    grid.innerHTML = results
      .map((item) => {
        const { offer, mentorName, mentorInitials, mentorColor, openSlots, openSlotCount, isFullyBooked, avgRating, ratingCount } = item;
        const isOwn = offer.mentorId === current.id;
        const nextSlot = openSlots && openSlots[0];

        const ratingText = avgRating !== null
          ? `<span class="star-glyph">&#9733;</span> ${avgRating.toFixed(1)} <span class="muted">(${ratingCount})</span>`
          : `<span class="muted">New · Unrated</span>`;

        const nextSlotHtml = nextSlot
          ? `
            <div class="offer-next-slot">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>
              <span>Next slot: <strong>${escapeHtml(formatDateTime(nextSlot.startTime))}</strong></span>
            </div>
          `
          : `
            <div class="offer-next-slot is-empty">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="m15 9-6 6"/><path d="m9 9 6 6"/></svg>
              <span>No upcoming open slots</span>
            </div>
          `;

        let actionHtml;
        if (isFullyBooked) {
          actionHtml = `<button type="button" class="btn btn-outline btn-sm" disabled>Fully Booked</button>`;
        } else if (isOwn) {
          actionHtml = `<button type="button" class="btn btn-outline btn-sm" data-open-booking="${escapeHtml(offer.id)}">Your Offer</button>`;
        } else {
          actionHtml = `<button type="button" class="btn btn-primary btn-sm" data-open-booking="${escapeHtml(offer.id)}">Book Slot</button>`;
        }

        return `
          <article class="offer-card ${isFullyBooked ? 'is-full' : ''}">
            <div class="offer-top">
              <div class="offer-badges">
                <span class="badge badge-category">${escapeHtml(offer.category)}</span>
                <span class="badge ${levelBadgeClass(offer.level)}">${escapeHtml(offer.level)}</span>
                ${isFullyBooked ? '<span class="badge badge-full">Fully Booked</span>' : ''}
                ${isOwn ? '<span class="badge badge-own">Your Offer</span>' : ''}
              </div>
              <span class="offer-cost">${offer.cost} cr</span>
            </div>

            <div>
              <h3 class="offer-title">${escapeHtml(offer.title)}</h3>
              <p class="offer-desc">${escapeHtml(offer.description)}</p>
            </div>

            <div class="offer-mentor-row">
              <div class="mentor-chip">
                <span class="member-avatar" style="background:${escapeHtml(mentorColor)}">${escapeHtml(mentorInitials)}</span>
                <span>${escapeHtml(mentorName)}</span>
              </div>
              <div class="rating-chip">${ratingText}</div>
            </div>

            ${nextSlotHtml}

            <div class="offer-footer">
              <div class="offer-specs">
                <span>${offer.duration} mins · 1-on-1</span>
                <span class="slots-indicator ${isFullyBooked ? 'is-zero' : ''}">
                  ${isFullyBooked ? '0 open slots' : `${openSlotCount} open slot${openSlotCount === 1 ? '' : 's'}`}
                </span>
              </div>
              ${actionHtml}
            </div>
          </article>
        `;
      })
      .join('');
  }

  function clearMarketplaceFilters() {
    uiState.search = '';
    uiState.category = 'ALL';
    uiState.level = 'ALL';
    uiState.sortBy = 'featured';
    document.getElementById('marketplace-search').value = '';
    document.getElementById('filter-category').value = 'ALL';
    document.getElementById('filter-level').value = 'ALL';
    document.getElementById('sort-marketplace').value = 'featured';
    renderMarketplace();
  }

  // =========================================================================
  // Booking Modal & Confirmation
  // =========================================================================

  function openBookingModal(offerId) {
    const offer = store.getOfferById(offerId);
    if (!offer) return;

    const current = store.getCurrentMember();
    const mentor = store.getMember(offer.mentorId);
    const stats = store.getOfferStats(offer);
    const balance = store.getMemberBalance(current.id);

    uiState.bookingModalOfferId = offerId;
    const firstOpen = stats.openSlots[0] || stats.sortedSlots[0];
    uiState.selectedSlotId = firstOpen ? firstOpen.id : null;

    document.getElementById('booking-modal-category').textContent = `${offer.category} · ${offer.level}`;
    document.getElementById('booking-modal-title').textContent = offer.title;
    document.getElementById('booking-modal-desc').textContent = offer.description;

    document.getElementById('booking-modal-meta').innerHTML = `
      <div class="meta-tile">
        <div class="meta-tile-label">Mentor</div>
        <div class="meta-tile-val">${escapeHtml(mentor ? mentor.name : 'Unknown')}</div>
      </div>
      <div class="meta-tile">
        <div class="meta-tile-label">Session Cost</div>
        <div class="meta-tile-val mono">${offer.cost} credit${offer.cost === 1 ? '' : 's'} (${offer.duration} min)</div>
      </div>
      <div class="meta-tile">
        <div class="meta-tile-label">Your Wallet</div>
        <div class="meta-tile-val mono">${balance} credit${balance === 1 ? '' : 's'}</div>
      </div>
      <div class="meta-tile">
        <div class="meta-tile-label">Active Bookings</div>
        <div class="meta-tile-val mono">${store.getActiveBookings(current.id).length} / ${store.MAX_ACTIVE_BOOKINGS}</div>
      </div>
    `;

    const errorBox = document.getElementById('booking-modal-error');
    if (offer.mentorId === current.id) {
      errorBox.hidden = false;
      errorBox.textContent = 'Note: This is your own skill offer. Self-booking is blocked.';
    } else {
      errorBox.hidden = true;
      errorBox.textContent = '';
    }

    renderBookingModalSlots();
    openModal('booking-modal');
  }

  function renderBookingModalSlots() {
    const offer = store.getOfferById(uiState.bookingModalOfferId);
    if (!offer) return;
    const now = Date.now();
    const stats = store.getOfferStats(offer, now);
    const container = document.getElementById('booking-slots-list');

    if (stats.sortedSlots.length === 0) {
      container.innerHTML = `<p class="muted">No time slots listed on this offer.</p>`;
      return;
    }

    container.innerHTML = stats.sortedSlots
      .map((slot) => {
        const isTaken = Boolean(slot.bookedBySessionId);
        const isPast = slot.startTime <= now;
        const isUnavailable = isTaken || isPast;
        const isSelected = slot.id === uiState.selectedSlotId;
        const statusLabel = isTaken ? 'Taken' : isPast ? 'Past slot' : `Available (${formatRelativeTime(slot.startTime)})`;

        return `
          <button
            type="button"
            class="slot-option ${isUnavailable ? 'is-unavailable' : ''} ${isSelected ? 'is-selected' : ''}"
            data-slot-id="${escapeHtml(slot.id)}"
          >
            <span class="slot-option-time">${escapeHtml(formatTimeRange(slot.startTime, offer.duration))}</span>
            <span class="slot-option-status">${escapeHtml(statusLabel)}</span>
          </button>
        `;
      })
      .join('');
  }

  function handleConfirmBooking() {
    const current = store.getCurrentMember();
    const offerId = uiState.bookingModalOfferId;
    const slotId = uiState.selectedSlotId;
    const errorBox = document.getElementById('booking-modal-error');

    if (!offerId || !slotId) {
      errorBox.hidden = false;
      errorBox.textContent = 'Please select a time slot first.';
      return;
    }

    const res = store.bookSession(current.id, offerId, slotId);
    if (!res.ok) {
      errorBox.hidden = false;
      errorBox.textContent = res.error;
      showToast(res.error, 'error');
      return;
    }

    closeModal('booking-modal');
    renderAll();

    const mentor = store.getMember(res.session.mentorId);
    document.getElementById('confirmation-modal-body').innerHTML = `
      <p style="margin-bottom:12px;">Your 1-on-1 session is confirmed and credits have been deducted from your wallet.</p>
      <div class="confirm-summary-list">
        <div class="confirm-row"><span class="muted">Booking ID</span><strong class="mono">${escapeHtml(res.session.id)}</strong></div>
        <div class="confirm-row"><span class="muted">Skill</span><strong>${escapeHtml(res.session.skillTitle)}</strong></div>
        <div class="confirm-row"><span class="muted">Mentor</span><strong>${escapeHtml(mentor ? mentor.name : '')}</strong></div>
        <div class="confirm-row"><span class="muted">When</span><strong>${escapeHtml(formatTimeRange(res.session.slotStart, res.session.duration))}</strong></div>
        <div class="confirm-row"><span class="muted">Credits Deducted</span><strong class="mono amount-neg">-${res.session.cost} cr</strong></div>
        <div class="confirm-row"><span class="muted">New Balance</span><strong class="mono">${res.newBalance} cr</strong></div>
      </div>
    `;
    openModal('confirmation-modal');
    showToast(`Booked ${res.session.skillTitle} (${res.session.id}).`, 'success');
  }

  // =========================================================================
  // View 2: Credit Wallet & Ledger
  // =========================================================================

  function renderWallet() {
    const current = store.getCurrentMember();
    const breakdown = store.getLedgerBreakdown(current.id);
    const ledger = store.getMemberLedger(current.id);

    document.getElementById('ledger-member-name').textContent = current.name;

    document.getElementById('wallet-summary-cards').innerHTML = `
      <div class="wallet-stat-card is-primary">
        <div class="wallet-stat-top">
          <div class="wallet-stat-label">Current Balance</div>
          <span class="wallet-stat-icon" aria-hidden="true">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/></svg>
          </span>
        </div>
        <div class="wallet-stat-value">${breakdown.balance} cr</div>
        <div class="wallet-stat-sub">Live reconciled balance</div>
      </div>
      <div class="wallet-stat-card">
        <div class="wallet-stat-top">
          <div class="wallet-stat-label">Starting Grant</div>
          <span class="wallet-stat-icon" aria-hidden="true">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M20 12v10H4V12"/><path d="M2 7h20v5H2z"/><path d="M12 22V7"/><path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z"/><path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z"/></svg>
          </span>
        </div>
        <div class="wallet-stat-value">+${breakdown.startingCredits} cr</div>
        <div class="wallet-stat-sub">Initial new-member balance</div>
      </div>
      <div class="wallet-stat-card">
        <div class="wallet-stat-top">
          <div class="wallet-stat-label">Bookings &amp; Refunds</div>
          <span class="wallet-stat-icon" aria-hidden="true">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M7 10h14l-4-4"/><path d="M17 14H3l4 4"/></svg>
          </span>
        </div>
        <div class="wallet-stat-value">${breakdown.bookingsTotal + breakdown.refundsTotal} cr</div>
        <div class="wallet-stat-sub">${breakdown.bookingsTotal} spent · +${breakdown.refundsTotal} refunded</div>
      </div>
      <div class="wallet-stat-card">
        <div class="wallet-stat-top">
          <div class="wallet-stat-label">Mentor Earnings</div>
          <span class="wallet-stat-icon" aria-hidden="true">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>
          </span>
        </div>
        <div class="wallet-stat-value">+${breakdown.earningsTotal} cr</div>
        <div class="wallet-stat-sub">Earned from completed sessions</div>
      </div>
    `;

    document.getElementById('wallet-reconciliation').innerHTML = `
      <span>
        <strong>Ledger Reconciled &#10003;</strong> —
        Starting (<span class="mono">${breakdown.startingCredits}</span>) +
        Ledger Sum (<span class="mono">${breakdown.ledgerSum >= 0 ? '+' : ''}${breakdown.ledgerSum}</span>) =
        <strong class="mono">${breakdown.balance} credits</strong>
      </span>
      <span class="mono" style="font-size:0.78rem;">${breakdown.entryCount} ledger entr${breakdown.entryCount === 1 ? 'y' : 'ies'}</span>
    `;

    document.querySelectorAll('#ledger-filter-tabs .pill-tab').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.ledgerFilter === uiState.ledgerFilter);
    });

    const filtered = uiState.ledgerFilter === 'ALL'
      ? ledger
      : ledger.filter((tx) => tx.type === uiState.ledgerFilter);

    const wrap = document.getElementById('ledger-table-wrap');
    if (filtered.length === 0) {
      wrap.innerHTML = `
        <div class="empty-state">
          <h3>No ${uiState.ledgerFilter === 'ALL' ? '' : uiState.ledgerFilter + ' '}transactions yet</h3>
          <p>${escapeHtml(current.name)} starts with 10 credits. Book a session in the Marketplace or complete a mentored session to see ledger activity here.</p>
        </div>
      `;
      return;
    }

    wrap.innerHTML = `
      <table class="data-table">
        <thead>
          <tr>
            <th>Date &amp; Time</th>
            <th>Type</th>
            <th>Session</th>
            <th>Details</th>
            <th style="text-align:right;">Amount</th>
          </tr>
        </thead>
        <tbody>
          ${filtered
            .map((tx) => {
              const sign = tx.amount > 0 ? '+' : '';
              const amtClass = tx.amount > 0 ? 'amount-pos' : tx.amount < 0 ? 'amount-neg' : 'amount-zero';
              return `
                <tr>
                  <td class="muted">${escapeHtml(formatDateTime(tx.createdAt))}</td>
                  <td><span class="tx-type-badge tx-${escapeHtml(tx.type)}">${escapeHtml(tx.type)}</span></td>
                  <td><span class="booking-id-chip">${escapeHtml(tx.sessionId || '-')}</span></td>
                  <td>${escapeHtml(tx.description)}</td>
                  <td style="text-align:right;" class="mono ${amtClass}">${sign}${tx.amount} cr</td>
                </tr>
              `;
            })
            .join('')}
        </tbody>
      </table>
    `;
  }

  function handleExportCsv() {
    const current = store.getCurrentMember();
    const csv = store.exportLedgerCsv(current.id);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `skillswap-ledger-${current.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast(`Exported ledger CSV for ${current.name}.`, 'success');
  }

  // =========================================================================
  // View 3: My Sessions & 7-Day Calendar
  // =========================================================================

  function renderMySessions() {
    const current = store.getCurrentMember();
    const sessions = store.getLearnerSessions(current.id);

    document.querySelectorAll('#sessions-status-tabs .pill-tab').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.statusFilter === uiState.sessionsStatusFilter);
    });
    document.getElementById('sessions-list-mode-btn').classList.toggle('is-active', uiState.sessionsViewMode === 'list');
    document.getElementById('sessions-calendar-mode-btn').classList.toggle('is-active', uiState.sessionsViewMode === 'calendar');

    const listContainer = document.getElementById('sessions-list-container');
    const calContainer = document.getElementById('sessions-calendar-container');

    if (uiState.sessionsViewMode === 'calendar') {
      listContainer.hidden = true;
      calContainer.hidden = false;
      renderSessionsCalendar(sessions);
      return;
    }

    listContainer.hidden = false;
    calContainer.hidden = true;

    const filtered = uiState.sessionsStatusFilter === 'ALL'
      ? sessions
      : sessions.filter((s) => s.status === uiState.sessionsStatusFilter);

    if (filtered.length === 0) {
      listContainer.innerHTML = `
        <div class="empty-state">
          <div class="empty-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>
          </div>
          <h3>No ${uiState.sessionsStatusFilter === 'ALL' ? '' : uiState.sessionsStatusFilter.toLowerCase() + ' '}sessions found</h3>
          <p>Explore the Skill Marketplace to book a 1-on-1 session with a peer mentor.</p>
          <button type="button" class="btn btn-primary btn-sm" id="empty-browse-btn">Browse Marketplace</button>
        </div>
      `;
      const btn = document.getElementById('empty-browse-btn');
      if (btn) btn.addEventListener('click', () => switchView('marketplace'));
      return;
    }

    listContainer.innerHTML = `
      <div class="sessions-stack">
        ${filtered
          .map((s) => {
            const mentor = store.getMember(s.mentorId);
            const refundPreview = s.status === 'Booked' ? store.previewCancelRefund(s) : null;

            let actionsHtml = '';
            if (s.status === 'Booked') {
              actionsHtml = `
                <button type="button" class="btn btn-danger-outline btn-sm" data-open-cancel="${escapeHtml(s.id)}">
                  Cancel (${refundPreview.percentage}% refund)
                </button>
              `;
            } else if (s.status === 'Completed') {
              if (s.rating === null) {
                actionsHtml = `<button type="button" class="btn btn-primary btn-sm" data-open-rating="${escapeHtml(s.id)}">Rate Session (1–5)</button>`;
              } else {
                actionsHtml = `<span class="rated-pill"><span class="star-glyph">&#9733;</span> Rated ${s.rating}/5</span>`;
              }
            } else if (s.status === 'Cancelled') {
              actionsHtml = `<span class="muted" style="font-size:0.82rem;">Refunded <strong class="mono">${s.refundAmount != null ? s.refundAmount : 0} cr</strong></span>`;
            }

            return `
              <article class="session-card status-${escapeHtml(s.status.toLowerCase())}">
                <div class="session-main">
                  <div class="session-top-row">
                    <span class="booking-id-chip">${escapeHtml(s.id)}</span>
                    <span class="badge ${statusBadgeClass(s.status)}">${escapeHtml(s.status)}</span>
                    <span class="mono" style="font-size:0.8rem; font-weight:700;">${s.cost} cr</span>
                  </div>
                  <h3 class="session-title">${escapeHtml(s.skillTitle)}</h3>
                  <div class="session-meta-row">
                    <span>Mentor: <strong>${escapeHtml(mentor ? mentor.name : 'Unknown')}</strong></span>
                    <span>${escapeHtml(formatTimeRange(s.slotStart, s.duration))} (${escapeHtml(formatRelativeTime(s.slotStart))})</span>
                  </div>
                  ${s.review ? `<p class="muted" style="font-size:0.82rem;">Your note: "${escapeHtml(s.review)}"</p>` : ''}
                </div>
                <div class="session-actions">${actionsHtml}</div>
              </article>
            `;
          })
          .join('')}
      </div>
    `;
  }

  function renderSessionsCalendar(sessions) {
    const calContainer = document.getElementById('sessions-calendar-container');
    const booked = sessions.filter((s) => s.status === 'Booked');
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const days = [];
    for (let i = 0; i < 7; i++) {
      const dayStart = new Date(today.getTime() + i * 86400000);
      const dayEnd = new Date(dayStart.getTime() + 86400000);
      const dayEvents = booked
        .filter((s) => s.slotStart >= dayStart.getTime() && s.slotStart < dayEnd.getTime())
        .sort((a, b) => a.slotStart - b.slotStart);

      days.push({ dayStart, dayEvents, isToday: i === 0 });
    }

    calContainer.innerHTML = `
      <div class="calendar-grid">
        ${days
          .map(
            (d) => `
          <div class="calendar-day ${d.isToday ? 'is-today' : ''}">
            <div class="calendar-day-header">
              <div class="calendar-day-name">${d.isToday ? 'Today' : escapeHtml(d.dayStart.toLocaleDateString(undefined, { weekday: 'short' }))}</div>
              <div class="calendar-day-date">${escapeHtml(d.dayStart.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }))}</div>
            </div>
            ${
              d.dayEvents.length === 0
                ? '<span class="muted" style="font-size:0.78rem;">No sessions</span>'
                : d.dayEvents
                    .map((ev) => {
                      const timeStr = new Date(ev.slotStart).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
                      return `
                        <div class="calendar-event">
                          <div class="calendar-event-time">${escapeHtml(timeStr)} (${ev.duration}m)</div>
                          <div class="calendar-event-title">${escapeHtml(ev.skillTitle)}</div>
                        </div>
                      `;
                    })
                    .join('')
            }
          </div>
        `
          )
          .join('')}
      </div>
    `;
  }

  // Cancel Modal
  function openCancelModal(sessionId) {
    const current = store.getCurrentMember();
    const session = store.getLearnerSessions(current.id).find((s) => s.id === sessionId);
    if (!session) return;

    if (session.status !== 'Booked') {
      showToast(`Only Booked sessions can be cancelled (status: ${session.status}).`, 'error');
      return;
    }

    uiState.cancelSessionId = sessionId;
    const preview = store.previewCancelRefund(session);
    const ruleText = preview.isFullRefund
      ? `More than 2 hours before start — eligible for a 100% full refund.`
      : `Less than 2 hours before start — eligible for a 50% refund (rounded down).`;

    document.getElementById('cancel-modal-body').innerHTML = `
      <p style="margin-bottom:12px;">${escapeHtml(ruleText)}</p>
      <div class="confirm-summary-list">
        <div class="confirm-row"><span class="muted">Booking ID</span><strong class="mono">${escapeHtml(session.id)}</strong></div>
        <div class="confirm-row"><span class="muted">Skill</span><strong>${escapeHtml(session.skillTitle)}</strong></div>
        <div class="confirm-row"><span class="muted">Scheduled Time</span><strong>${escapeHtml(formatDateTime(session.slotStart))}</strong></div>
        <div class="confirm-row"><span class="muted">Original Cost</span><strong class="mono">${session.cost} cr</strong></div>
        <div class="confirm-row"><span class="muted">Refund Amount</span><strong class="mono amount-pos">+${preview.refundAmount} cr (${preview.percentage}%)</strong></div>
      </div>
    `;
    openModal('cancel-modal');
  }

  function handleConfirmCancel() {
    const current = store.getCurrentMember();
    const res = store.cancelSession(current.id, uiState.cancelSessionId);
    closeModal('cancel-modal');
    if (!res.ok) {
      showToast(res.error, 'error');
      return;
    }
    renderAll();
    showToast(`Cancelled ${res.session.id}. Refunded +${res.refundAmount} credit${res.refundAmount === 1 ? '' : 's'} and reopened the slot.`, 'success');
  }

  // Rating Modal
  function openRatingModal(sessionId) {
    const current = store.getCurrentMember();
    const session = store.getLearnerSessions(current.id).find((s) => s.id === sessionId);
    if (!session) return;

    uiState.ratingSessionId = sessionId;
    uiState.selectedRating = 0;

    const mentor = store.getMember(session.mentorId);
    document.getElementById('rating-modal-subtitle').textContent = `${session.skillTitle} with ${mentor ? mentor.name : 'Mentor'} (${session.id})`;
    document.getElementById('rating-review-input').value = '';
    const err = document.getElementById('rating-modal-error');
    err.hidden = true;
    err.textContent = '';
    updateStarPickerUI();
    openModal('rating-modal');
  }

  function updateStarPickerUI() {
    const labels = ['Choose a rating (1–5)', '1/5 — Needs improvement', '2/5 — Fair', '3/5 — Good', '4/5 — Very helpful', '5/5 — Outstanding'];
    document.getElementById('rating-selected-label').textContent = labels[uiState.selectedRating] || labels[0];
    document.querySelectorAll('#star-picker .star-btn').forEach((btn) => {
      const val = Number(btn.dataset.rating);
      btn.classList.toggle('is-active', val <= uiState.selectedRating);
    });
  }

  function handleSubmitRating() {
    const current = store.getCurrentMember();
    const err = document.getElementById('rating-modal-error');
    const review = document.getElementById('rating-review-input').value;

    const res = store.rateSession(current.id, uiState.ratingSessionId, uiState.selectedRating, review);
    if (!res.ok) {
      err.hidden = false;
      err.textContent = res.error;
      showToast(res.error, 'error');
      return;
    }

    closeModal('rating-modal');
    renderAll();
    const avg = res.offerStats && res.offerStats.avgRating !== null ? res.offerStats.avgRating.toFixed(1) : uiState.selectedRating;
    showToast(`Rating submitted! Offer average rating is now ${avg} ★.`, 'success');
  }

  // =========================================================================
  // View 4: Mentor Desk
  // =========================================================================

  function renderDraftSlots() {
    const list = document.getElementById('draft-slots-list');
    if (uiState.draftSlots.length === 0) {
      list.innerHTML = `<li class="muted" style="font-size:0.8rem;">No time slots added yet (at least 1 required).</li>`;
      return;
    }
    const sorted = uiState.draftSlots.slice().sort((a, b) => a - b);
    list.innerHTML = sorted
      .map(
        (ts) => `
      <li class="draft-slot-item">
        <span>${escapeHtml(formatDateTime(ts))} <span class="muted">(${escapeHtml(formatRelativeTime(ts))})</span></span>
        <button type="button" class="btn-link" data-remove-draft-slot="${ts}" style="color:var(--rose);">Remove</button>
      </li>
    `
      )
      .join('');
  }

  function addDraftSlot(ts) {
    const errBox = document.getElementById('offer-form-error');
    errBox.hidden = true;

    if (!Number.isFinite(ts)) {
      errBox.hidden = false;
      errBox.textContent = 'Please choose a valid date and time.';
      return;
    }
    if (ts <= Date.now()) {
      errBox.hidden = false;
      errBox.textContent = 'Cannot add a slot in the past. Please pick a future time.';
      return;
    }
    if (ts > Date.now() + store.SEVEN_DAYS_MS + 5 * 60000) {
      errBox.hidden = false;
      errBox.textContent = 'Slots must be within the next 7 days.';
      return;
    }
    if (uiState.draftSlots.includes(ts)) {
      errBox.hidden = false;
      errBox.textContent = 'That exact time slot is already in your list.';
      return;
    }

    uiState.draftSlots.push(ts);
    renderDraftSlots();
  }

  function renderMentorDesk() {
    const current = store.getCurrentMember();
    const bookings = store.getMentorBookings(current.id);
    const myOffers = store.getMentorOffers(current.id);
    const now = Date.now();

    renderDraftSlots();

    const bookingsEl = document.getElementById('mentor-bookings-list');
    if (bookings.length === 0) {
      bookingsEl.innerHTML = `
        <div class="empty-state">
          <h3>No learner bookings yet</h3>
          <p>When learners book slots on your offers, they will appear here sorted by start time.</p>
        </div>
      `;
    } else {
      bookingsEl.innerHTML = bookings
        .map((b) => {
          const learner = store.getMember(b.learnerId);
          const hasStarted = now >= b.slotStart;

          let actionHtml = '';
          if (b.status === 'Booked') {
            actionHtml = `
              <div style="display:flex; flex-direction:column; align-items:flex-end; gap:4px;">
                <button type="button" class="btn ${hasStarted ? 'btn-primary' : 'btn-outline'} btn-sm" data-complete-session="${escapeHtml(b.id)}">
                  Mark Completed
                </button>
                <span class="muted" style="font-size:0.72rem;">
                  ${hasStarted ? 'Started — ready to complete' : `Starts ${escapeHtml(formatRelativeTime(b.slotStart))}`}
                </span>
              </div>
            `;
          } else if (b.status === 'Completed') {
            actionHtml = `<span class="badge badge-completed mono">+${b.cost} cr earned</span>`;
          } else {
            actionHtml = `<span class="muted" style="font-size:0.8rem;">Cancelled by learner</span>`;
          }

          return `
            <div class="mentor-booking-item">
              <div>
                <div class="session-top-row" style="margin-bottom:4px;">
                  <span class="booking-id-chip">${escapeHtml(b.id)}</span>
                  <span class="badge ${statusBadgeClass(b.status)}">${escapeHtml(b.status)}</span>
                  <span class="mono" style="font-size:0.78rem; font-weight:700;">${b.cost} cr</span>
                </div>
                <div style="font-weight:700; font-size:0.94rem;">${escapeHtml(b.skillTitle)}</div>
                <div class="muted" style="font-size:0.82rem;">
                  Learner: <strong>${escapeHtml(learner ? learner.name : 'Unknown')}</strong> · ${escapeHtml(formatTimeRange(b.slotStart, b.duration))}
                </div>
              </div>
              <div>${actionHtml}</div>
            </div>
          `;
        })
        .join('');
    }

    const offersEl = document.getElementById('mentor-offers-list');
    if (myOffers.length === 0) {
      offersEl.innerHTML = `
        <div class="empty-state">
          <h3>You haven't published any offers yet</h3>
          <p>Use the form on the left to publish your first peer skill offer and earn time credits.</p>
        </div>
      `;
    } else {
      offersEl.innerHTML = myOffers
        .map((item) => {
          const totalSlots = item.offer.slots.length;
          const pct = totalSlots > 0 ? Math.round((item.openSlotCount / totalSlots) * 100) : 0;
          return `
        <div class="mentor-offer-row">
          <div>
            <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap; margin-bottom:4px;">
              <span class="badge badge-category">${escapeHtml(item.offer.category)}</span>
              <span class="badge ${levelBadgeClass(item.offer.level)}">${escapeHtml(item.offer.level)}</span>
              ${item.isFullyBooked ? '<span class="badge badge-full">Fully Booked</span>' : ''}
            </div>
            <div style="font-weight:700;">${escapeHtml(item.offer.title)}</div>
            <div class="muted" style="font-size:0.8rem;">
              ${item.offer.duration} min · ${item.offer.cost} cr ·
              ${item.avgRating !== null ? `★ ${item.avgRating.toFixed(1)} (${item.ratingCount})` : 'No ratings yet'}
            </div>
          </div>
          <div class="slot-progress-wrap">
            <span class="muted" style="font-size:0.75rem; font-weight:700;">${item.openSlotCount}/${totalSlots} open slots</span>
            <div class="slot-progress-bar" aria-hidden="true">
              <div class="slot-progress-fill" style="width:${pct}%"></div>
            </div>
          </div>
        </div>
      `;
        })
        .join('');
    }
  }

  function handleCreateOfferSubmit(e) {
    e.preventDefault();
    const current = store.getCurrentMember();
    const errBox = document.getElementById('offer-form-error');
    errBox.hidden = true;

    const title = document.getElementById('offer-title').value;
    const category = document.getElementById('offer-category').value;
    const level = document.getElementById('offer-level').value;
    const duration = Number(document.getElementById('offer-duration').value);
    const cost = Number(document.getElementById('offer-cost').value);
    const description = document.getElementById('offer-description').value;

    const res = store.createOffer(current.id, {
      title,
      category,
      level,
      duration,
      cost,
      description,
      slots: uiState.draftSlots
    });

    if (!res.ok) {
      errBox.hidden = false;
      errBox.textContent = res.error;
      showToast(res.error, 'error');
      return;
    }

    document.getElementById('create-offer-form').reset();
    document.getElementById('offer-duration').value = '60';
    document.getElementById('offer-cost').value = '3';
    uiState.draftSlots = [];
    setDefaultSlotInput();
    renderAll();
    showToast(`Published "${res.offer.title}" with ${res.offer.slots.length} slot(s).`, 'success');
  }

  function handleCompleteSession(sessionId) {
    const current = store.getCurrentMember();
    const res = store.completeSession(current.id, sessionId);
    if (!res.ok) {
      showToast(res.error, 'error');
      return;
    }
    renderAll();
    showToast(`Session ${res.session.id} marked Completed! +${res.earned} credit${res.earned === 1 ? '' : 's'} added to your wallet.`, 'success');
  }

  function setDefaultSlotInput() {
    const input = document.getElementById('slot-datetime-input');
    const tomorrow = new Date(Date.now() + 24 * 3600 * 1000);
    tomorrow.setMinutes(0, 0, 0);
    input.value = toLocalInputValue(tomorrow.getTime());
    input.min = toLocalInputValue(Date.now() + 60000);
    input.max = toLocalInputValue(Date.now() + store.SEVEN_DAYS_MS);
  }

  // =========================================================================
  // Master Render & Event Wiring
  // =========================================================================

  function renderActiveView() {
    if (uiState.activeView === 'marketplace') renderMarketplace();
    else if (uiState.activeView === 'wallet') renderWallet();
    else if (uiState.activeView === 'sessions') renderMySessions();
    else if (uiState.activeView === 'mentor-desk') renderMentorDesk();
  }

  function renderAll() {
    renderRollNumber();
    renderHeaderAndStats();
    renderActiveView();
  }

  function initEvents() {
    // Navigation tabs & Hero quick actions
    document.querySelectorAll('.nav-tab').forEach((tab) => {
      tab.addEventListener('click', () => switchView(tab.dataset.view));
    });
    document.querySelectorAll('[data-jump-view]').forEach((btn) => {
      btn.addEventListener('click', () => switchView(btn.dataset.jumpView));
    });

    document.getElementById('brand-home').addEventListener('click', (e) => {
      e.preventDefault();
      switchView('marketplace');
    });

    // Member Switcher
    document.getElementById('member-switcher').addEventListener('change', (e) => {
      const res = store.setCurrentMember(e.target.value);
      if (res.ok) {
        renderAll();
        showToast(`Switched active member to ${res.member.name}.`, 'success');
      }
    });

    // Theme Toggle
    document.getElementById('theme-toggle-btn').addEventListener('click', () => {
      const next = store.getTheme() === 'dark' ? 'light' : 'dark';
      store.setTheme(next);
      applyTheme(next);
    });

    // Reset Demo
    document.getElementById('reset-demo-btn').addEventListener('click', () => {
      store.resetDemo();
      uiState.draftSlots = [];
      clearMarketplaceFilters();
      renderAll();
      showToast('Demo data restored to initial state (all balances & slots reset).', 'success');
    });

    // Roll Number Editor
    document.getElementById('edit-roll-btn').addEventListener('click', () => {
      document.getElementById('rollno-input').value = store.getRollNumber();
      openModal('rollno-modal');
    });
    document.getElementById('rollno-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const updated = store.setRollNumber(document.getElementById('rollno-input').value);
      renderRollNumber();
      closeModal('rollno-modal');
      showToast(`Roll number updated to ${updated}.`, 'success');
    });

    // Marketplace Filters & Sort
    document.getElementById('marketplace-search').addEventListener('input', (e) => {
      uiState.search = e.target.value;
      renderMarketplace();
    });
    document.getElementById('filter-category').addEventListener('change', (e) => {
      uiState.category = e.target.value;
      renderMarketplace();
    });
    document.getElementById('filter-level').addEventListener('change', (e) => {
      uiState.level = e.target.value;
      renderMarketplace();
    });
    document.getElementById('sort-marketplace').addEventListener('change', (e) => {
      uiState.sortBy = e.target.value;
      renderMarketplace();
    });
    document.getElementById('clear-filters-btn').addEventListener('click', clearMarketplaceFilters);

    // Leaderboard toggle
    document.getElementById('toggle-leaderboard-btn').addEventListener('click', () => {
      uiState.showLeaderboard = !uiState.showLeaderboard;
      renderLeaderboard();
    });
    document.getElementById('close-leaderboard-btn').addEventListener('click', () => {
      uiState.showLeaderboard = false;
      renderLeaderboard();
    });

    // Marketplace delegated clicks (open booking modal)
    document.getElementById('view-marketplace').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-open-booking]');
      if (btn) openBookingModal(btn.dataset.openBooking);
    });

    // Booking modal slot selection & confirm
    document.getElementById('booking-slots-list').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-slot-id]');
      if (!btn) return;
      uiState.selectedSlotId = btn.dataset.slotId;
      document.getElementById('booking-modal-error').hidden = true;
      renderBookingModalSlots();
    });
    document.getElementById('confirm-booking-btn').addEventListener('click', handleConfirmBooking);
    document.getElementById('goto-sessions-btn').addEventListener('click', () => {
      closeModal('confirmation-modal');
      switchView('sessions');
    });

    // Wallet filters & CSV export
    document.getElementById('ledger-filter-tabs').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-ledger-filter]');
      if (!btn) return;
      uiState.ledgerFilter = btn.dataset.ledgerFilter;
      renderWallet();
    });
    document.getElementById('export-csv-btn').addEventListener('click', handleExportCsv);

    // My Sessions filters, view modes & actions
    document.getElementById('sessions-status-tabs').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-status-filter]');
      if (!btn) return;
      uiState.sessionsStatusFilter = btn.dataset.statusFilter;
      renderMySessions();
    });
    document.getElementById('sessions-list-mode-btn').addEventListener('click', () => {
      uiState.sessionsViewMode = 'list';
      renderMySessions();
    });
    document.getElementById('sessions-calendar-mode-btn').addEventListener('click', () => {
      uiState.sessionsViewMode = 'calendar';
      renderMySessions();
    });
    document.getElementById('sessions-list-container').addEventListener('click', (e) => {
      const cancelBtn = e.target.closest('[data-open-cancel]');
      if (cancelBtn) return openCancelModal(cancelBtn.dataset.openCancel);
      const rateBtn = e.target.closest('[data-open-rating]');
      if (rateBtn) return openRatingModal(rateBtn.dataset.openRating);
    });
    document.getElementById('confirm-cancel-btn').addEventListener('click', handleConfirmCancel);

    // Rating modal stars & submit
    document.getElementById('star-picker').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-rating]');
      if (!btn) return;
      uiState.selectedRating = Number(btn.dataset.rating);
      document.getElementById('rating-modal-error').hidden = true;
      updateStarPickerUI();
    });
    document.getElementById('submit-rating-btn').addEventListener('click', handleSubmitRating);

    // Mentor Desk slot builder, create offer & mark completed
    document.getElementById('add-slot-btn').addEventListener('click', () => {
      const val = document.getElementById('slot-datetime-input').value;
      const ts = val ? new Date(val).getTime() : NaN;
      addDraftSlot(ts);
    });
    document.querySelectorAll('.quick-slot-presets [data-offset-hours]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const hrs = Number(btn.dataset.offsetHours);
        const ts = Math.floor((Date.now() + hrs * 3600 * 1000) / 60000) * 60000;
        addDraftSlot(ts);
      });
    });
    document.getElementById('draft-slots-list').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-remove-draft-slot]');
      if (!btn) return;
      const targetTs = Number(btn.dataset.removeDraftSlot);
      uiState.draftSlots = uiState.draftSlots.filter((ts) => ts !== targetTs);
      renderDraftSlots();
    });
    document.getElementById('create-offer-form').addEventListener('submit', handleCreateOfferSubmit);
    document.getElementById('mentor-bookings-list').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-complete-session]');
      if (btn) handleCompleteSession(btn.dataset.completeSession);
    });

    // Modal close buttons & backdrop clicks
    document.querySelectorAll('[data-close-modal]').forEach((btn) => {
      btn.addEventListener('click', () => closeModal(btn.dataset.closeModal));
    });
    document.querySelectorAll('.modal-backdrop').forEach((backdrop) => {
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) backdrop.hidden = true;
      });
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeAllModals();
    });
  }

  function bootstrap() {
    applyTheme(store.getTheme());
    populateCategorySelects();
    setDefaultSlotInput();
    initEvents();
    renderAll();
  }

  document.addEventListener('DOMContentLoaded', bootstrap);
})();
