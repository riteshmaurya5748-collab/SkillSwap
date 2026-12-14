(function (global) {
  'use strict';

  const STORAGE_KEY = 'skillswap_state_v1';
  const ROLL_NO_KEY = 'skillswap_roll_no_v1';
  const THEME_KEY = 'skillswap_aurora_theme_v1';
  const DEFAULT_ROLL_NO = '2024CS042';

  const STARTING_CREDITS = 10;
  const MAX_ACTIVE_BOOKINGS = 3;
  const TWO_HOURS_MS = 2 * 60 * 60 * 1000;
  const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;
  const MINUTE_MS = 60 * 1000;
  const HOUR_MS = 60 * MINUTE_MS;
  const DAY_MS = 24 * HOUR_MS;

  const CATEGORIES = ['Programming', 'Design', 'Languages', 'Music', 'Academics', 'Career'];
  const LEVELS = ['Beginner', 'Intermediate', 'Advanced'];
  const DURATIONS = [30, 60];

  function roundToMinute(ts) {
    return Math.floor(ts / MINUTE_MS) * MINUTE_MS;
  }

  function futureDayTime(baseNow, daysAhead, hour, minute) {
    const d = new Date(baseNow + daysAhead * DAY_MS);
    d.setHours(hour, minute, 0, 0);
    return d.getTime();
  }

  function createSeedState(now = Date.now()) {
    const base = roundToMinute(now);

    const members = [
      { id: 'm1', name: 'Aarav Sharma', major: 'B.Tech CSE, Year 3', initials: 'AS', color: '#4F46E5' },
      { id: 'm2', name: 'Maya Lin', major: 'B.Des & Chemistry, Year 2', initials: 'ML', color: '#0EA5E9' },
      { id: 'm3', name: 'Rohan Verma', major: 'ECE & Media Lab, Year 4', initials: 'RV', color: '#10B981' },
      { id: 'm4', name: 'Sofia Patel', major: 'CS & Linguistics, Year 4', initials: 'SP', color: '#EC4899' },
      { id: 'm5', name: "Liam O'Connor", major: 'Software Eng., Year 3', initials: 'LO', color: '#F59E0B' },
      { id: 'm6', name: 'Zara Khan', major: 'Interaction Design, Year 2', initials: 'ZK', color: '#8B5CF6' }
    ];

    const offers = [
      {
        id: 'o1',
        title: 'Python Data Structures & Algorithms',
        description: 'Hands-on walkthrough of trees, graphs, sliding windows, and recursion patterns for coding labs.',
        mentorId: 'm4',
        category: 'Programming',
        level: 'Intermediate',
        duration: 60,
        cost: 3,
        createdAt: base - 6 * DAY_MS,
        slots: [
          { id: 'o1_s1', startTime: base - 45 * MINUTE_MS, bookedBySessionId: 'BK-1003' },
          { id: 'o1_s2', startTime: base + 1 * HOUR_MS, bookedBySessionId: 'BK-1004' },
          { id: 'o1_s3', startTime: base + 3 * HOUR_MS, bookedBySessionId: null },
          { id: 'o1_s4', startTime: futureDayTime(base, 1, 10, 0), bookedBySessionId: null },
          { id: 'o1_s5', startTime: futureDayTime(base, 2, 14, 0), bookedBySessionId: null },
          { id: 'o1_s6', startTime: futureDayTime(base, 4, 16, 0), bookedBySessionId: null }
        ]
      },
      {
        id: 'o2',
        title: 'React & Modern CSS Layouts',
        description: 'Build responsive component grids using CSS Grid, Flexbox, and clean state patterns.',
        mentorId: 'm5',
        category: 'Programming',
        level: 'Beginner',
        duration: 60,
        cost: 5,
        createdAt: base - 5 * DAY_MS,
        slots: [
          { id: 'o2_s1', startTime: base + 2 * HOUR_MS + 15 * MINUTE_MS, bookedBySessionId: null },
          { id: 'o2_s2', startTime: futureDayTime(base, 1, 11, 0), bookedBySessionId: null },
          { id: 'o2_s3', startTime: futureDayTime(base, 3, 15, 0), bookedBySessionId: null },
          { id: 'o2_s4', startTime: futureDayTime(base, 5, 11, 0), bookedBySessionId: null }
        ]
      },
      {
        id: 'o3',
        title: 'Figma UI Prototyping Sprint',
        description: 'Master auto-layout, interactive component variants, and clickable prototypes in 30 minutes.',
        mentorId: 'm6',
        category: 'Design',
        level: 'Beginner',
        duration: 30,
        cost: 2,
        createdAt: base - 5 * DAY_MS,
        slots: [
          { id: 'o3_s1', startTime: base - 2 * DAY_MS, bookedBySessionId: 'BK-1002' },
          { id: 'o3_s2', startTime: base + 4 * HOUR_MS, bookedBySessionId: null },
          { id: 'o3_s3', startTime: futureDayTime(base, 1, 16, 0), bookedBySessionId: null },
          { id: 'o3_s4', startTime: futureDayTime(base, 3, 11, 0), bookedBySessionId: null }
        ]
      },
      {
        id: 'o4',
        title: 'Acoustic Guitar Fingerpicking',
        description: 'Learn thumb independence, Travis picking patterns, and smooth chord transitions.',
        mentorId: 'm2',
        category: 'Music',
        level: 'Beginner',
        duration: 30,
        cost: 3,
        createdAt: base - 4 * DAY_MS,
        slots: [
          { id: 'o4_s1', startTime: base + 6 * HOUR_MS, bookedBySessionId: null },
          { id: 'o4_s2', startTime: futureDayTime(base, 2, 17, 0), bookedBySessionId: null },
          { id: 'o4_s3', startTime: futureDayTime(base, 4, 18, 0), bookedBySessionId: null }
        ]
      },
      {
        id: 'o5',
        title: 'Conversational Spanish Practice',
        description: 'Guided 1-on-1 speaking practice for campus travel, everyday dialogue, and pronunciation.',
        mentorId: 'm4',
        category: 'Languages',
        level: 'Intermediate',
        duration: 30,
        cost: 3,
        createdAt: base - 5 * DAY_MS,
        slots: [
          { id: 'o5_s1', startTime: base - 3 * DAY_MS, bookedBySessionId: 'BK-1001' },
          { id: 'o5_s2', startTime: base + 5 * HOUR_MS, bookedBySessionId: 'BK-1005' },
          { id: 'o5_s3', startTime: futureDayTime(base, 1, 15, 0), bookedBySessionId: null },
          { id: 'o5_s4', startTime: futureDayTime(base, 2, 11, 0), bookedBySessionId: null }
        ]
      },
      {
        id: 'o6',
        title: 'Linear Algebra & Eigenvalues',
        description: 'Intuitive geometric understanding of matrix decompositions, SVD, and exam problem-solving.',
        mentorId: 'm1',
        category: 'Academics',
        level: 'Advanced',
        duration: 60,
        cost: 4,
        createdAt: base - 4 * DAY_MS,
        slots: [
          { id: 'o6_s1', startTime: base + 6 * HOUR_MS, bookedBySessionId: null },
          { id: 'o6_s2', startTime: futureDayTime(base, 2, 10, 0), bookedBySessionId: null },
          { id: 'o6_s3', startTime: futureDayTime(base, 5, 14, 0), bookedBySessionId: null }
        ]
      },
      {
        id: 'o7',
        title: 'System Design Interview Prep',
        description: 'Deep dive into caching, rate limiters, sharding, and designing scalable campus apps.',
        mentorId: 'm5',
        category: 'Career',
        level: 'Advanced',
        duration: 60,
        cost: 5,
        createdAt: base - 6 * DAY_MS,
        slots: [
          { id: 'o7_s1', startTime: futureDayTime(base, 1, 18, 0), bookedBySessionId: 'BK-1006' },
          { id: 'o7_s2', startTime: futureDayTime(base, 2, 18, 0), bookedBySessionId: 'BK-1007' }
        ]
      },
      {
        id: 'o8',
        title: 'SQL Query Optimization',
        description: 'Indexing strategies, EXPLAIN plans, window functions, and fixing slow joins.',
        mentorId: 'm6',
        category: 'Programming',
        level: 'Intermediate',
        duration: 30,
        cost: 2,
        createdAt: base - 3 * DAY_MS,
        slots: [
          { id: 'o8_s1', startTime: base - 30 * MINUTE_MS, bookedBySessionId: null },
          { id: 'o8_s2', startTime: futureDayTime(base, 1, 14, 0), bookedBySessionId: null },
          { id: 'o8_s3', startTime: futureDayTime(base, 3, 10, 0), bookedBySessionId: null }
        ]
      },
      {
        id: 'o9',
        title: 'Japanese Hiragana & Kanji Basics',
        description: 'Mnemonic techniques to read your first 46 Hiragana characters and everyday phrases.',
        mentorId: 'm6',
        category: 'Languages',
        level: 'Beginner',
        duration: 30,
        cost: 1,
        createdAt: base - 3 * DAY_MS,
        slots: [
          { id: 'o9_s1', startTime: base + 90 * MINUTE_MS, bookedBySessionId: null },
          { id: 'o9_s2', startTime: futureDayTime(base, 1, 12, 0), bookedBySessionId: null },
          { id: 'o9_s3', startTime: futureDayTime(base, 4, 10, 0), bookedBySessionId: 'BK-1008' },
          { id: 'o9_s4', startTime: futureDayTime(base, 5, 10, 0), bookedBySessionId: null }
        ]
      },
      {
        id: 'o10',
        title: 'Adobe Premiere & Reels Editing',
        description: 'Fast cuts, color grading presets, audio ducking, and pacing for student club promos.',
        mentorId: 'm3',
        category: 'Design',
        level: 'Intermediate',
        duration: 60,
        cost: 3,
        createdAt: base - 6 * DAY_MS,
        slots: [
          { id: 'o10_s1', startTime: base - 4 * DAY_MS, bookedBySessionId: 'BK-1000' },
          { id: 'o10_s2', startTime: futureDayTime(base, 2, 15, 0), bookedBySessionId: null },
          { id: 'o10_s3', startTime: futureDayTime(base, 6, 11, 0), bookedBySessionId: null }
        ]
      },
      {
        id: 'o11',
        title: 'Resume & Portfolio Tear-Down',
        description: 'Line-by-line internship resume review with ATS tips and project bullet rewrites.',
        mentorId: 'm4',
        category: 'Career',
        level: 'Beginner',
        duration: 30,
        cost: 1,
        createdAt: base - 2 * DAY_MS,
        slots: [
          { id: 'o11_s1', startTime: base + 3 * HOUR_MS + 30 * MINUTE_MS, bookedBySessionId: null },
          { id: 'o11_s2', startTime: futureDayTime(base, 2, 16, 0), bookedBySessionId: null },
          { id: 'o11_s3', startTime: futureDayTime(base, 5, 16, 0), bookedBySessionId: null }
        ]
      },
      {
        id: 'o12',
        title: 'Organic Chemistry Mechanisms',
        description: 'Break down SN1/SN2, stereochemistry, and synthesis pathways without rote memorization.',
        mentorId: 'm2',
        category: 'Academics',
        level: 'Advanced',
        duration: 60,
        cost: 4,
        createdAt: base - 2 * DAY_MS,
        slots: [
          { id: 'o12_s1', startTime: futureDayTime(base, 1, 9, 0), bookedBySessionId: null },
          { id: 'o12_s2', startTime: futureDayTime(base, 3, 9, 0), bookedBySessionId: null },
          { id: 'o12_s3', startTime: futureDayTime(base, 6, 15, 0), bookedBySessionId: null }
        ]
      },
      {
        id: 'o13',
        title: 'Music Theory & Chord Progressions',
        description: 'Understand modes, seventh chords, and writing catchy progressions on keyboard or guitar.',
        mentorId: 'm5',
        category: 'Music',
        level: 'Intermediate',
        duration: 30,
        cost: 2,
        createdAt: base - 6 * DAY_MS,
        slots: [
          { id: 'o13_s1', startTime: base - 5 * DAY_MS, bookedBySessionId: 'BK-999' },
          { id: 'o13_s2', startTime: futureDayTime(base, 1, 17, 0), bookedBySessionId: null },
          { id: 'o13_s3', startTime: futureDayTime(base, 4, 17, 0), bookedBySessionId: null }
        ]
      },
      {
        id: 'o14',
        title: 'Git, GitHub & Open Source Workflow',
        description: 'Branching, interactive rebase, resolving merge conflicts, and clean pull requests.',
        mentorId: 'm3',
        category: 'Programming',
        level: 'Beginner',
        duration: 30,
        cost: 1,
        createdAt: base - 1 * DAY_MS,
        slots: [
          { id: 'o14_s1', startTime: base + 5 * HOUR_MS, bookedBySessionId: null },
          { id: 'o14_s2', startTime: futureDayTime(base, 2, 13, 0), bookedBySessionId: null },
          { id: 'o14_s3', startTime: futureDayTime(base, 5, 15, 0), bookedBySessionId: null }
        ]
      }
    ];

    const sessions = [
      {
        id: 'BK-999',
        offerId: 'o13',
        slotId: 'o13_s1',
        mentorId: 'm5',
        learnerId: 'm6',
        skillTitle: 'Music Theory & Chord Progressions',
        slotStart: base - 5 * DAY_MS,
        duration: 30,
        cost: 2,
        status: 'Completed',
        createdAt: base - 6 * DAY_MS,
        cancelledAt: null,
        completedAt: base - 5 * DAY_MS + 35 * MINUTE_MS,
        refundAmount: null,
        rating: 4,
        review: 'Super clear explanation of seventh chords!',
        ratedAt: base - 5 * DAY_MS + HOUR_MS
      },
      {
        id: 'BK-1000',
        offerId: 'o10',
        slotId: 'o10_s1',
        mentorId: 'm3',
        learnerId: 'm4',
        skillTitle: 'Adobe Premiere & Reels Editing',
        slotStart: base - 4 * DAY_MS,
        duration: 60,
        cost: 3,
        status: 'Completed',
        createdAt: base - 5 * DAY_MS,
        cancelledAt: null,
        completedAt: base - 4 * DAY_MS + 65 * MINUTE_MS,
        refundAmount: null,
        rating: 5,
        review: 'Learned timeline shortcuts that saved hours.',
        ratedAt: base - 4 * DAY_MS + 2 * HOUR_MS
      },
      {
        id: 'BK-1001',
        offerId: 'o5',
        slotId: 'o5_s1',
        mentorId: 'm4',
        learnerId: 'm5',
        skillTitle: 'Conversational Spanish Practice',
        slotStart: base - 3 * DAY_MS,
        duration: 30,
        cost: 3,
        status: 'Completed',
        createdAt: base - 4 * DAY_MS,
        cancelledAt: null,
        completedAt: base - 3 * DAY_MS + 35 * MINUTE_MS,
        refundAmount: null,
        rating: 5,
        review: 'Patient mentor and natural conversation prompts.',
        ratedAt: base - 3 * DAY_MS + HOUR_MS
      },
      {
        id: 'BK-1002',
        offerId: 'o3',
        slotId: 'o3_s1',
        mentorId: 'm6',
        learnerId: 'm3',
        skillTitle: 'Figma UI Prototyping Sprint',
        slotStart: base - 2 * DAY_MS,
        duration: 30,
        cost: 2,
        status: 'Completed',
        createdAt: base - 3 * DAY_MS,
        cancelledAt: null,
        completedAt: base - 2 * DAY_MS + 40 * MINUTE_MS,
        refundAmount: null,
        rating: null,
        review: '',
        ratedAt: null
      },
      {
        id: 'BK-1003',
        offerId: 'o1',
        slotId: 'o1_s1',
        mentorId: 'm4',
        learnerId: 'm3',
        skillTitle: 'Python Data Structures & Algorithms',
        slotStart: base - 45 * MINUTE_MS,
        duration: 60,
        cost: 3,
        status: 'Booked',
        createdAt: base - 1 * DAY_MS,
        cancelledAt: null,
        completedAt: null,
        refundAmount: null,
        rating: null,
        review: '',
        ratedAt: null
      },
      {
        id: 'BK-1004',
        offerId: 'o1',
        slotId: 'o1_s2',
        mentorId: 'm4',
        learnerId: 'm2',
        skillTitle: 'Python Data Structures & Algorithms',
        slotStart: base + 1 * HOUR_MS,
        duration: 60,
        cost: 3,
        status: 'Booked',
        createdAt: base - 12 * HOUR_MS,
        cancelledAt: null,
        completedAt: null,
        refundAmount: null,
        rating: null,
        review: '',
        ratedAt: null
      },
      {
        id: 'BK-1005',
        offerId: 'o5',
        slotId: 'o5_s2',
        mentorId: 'm4',
        learnerId: 'm2',
        skillTitle: 'Conversational Spanish Practice',
        slotStart: base + 5 * HOUR_MS,
        duration: 30,
        cost: 3,
        status: 'Booked',
        createdAt: base - 10 * HOUR_MS,
        cancelledAt: null,
        completedAt: null,
        refundAmount: null,
        rating: null,
        review: '',
        ratedAt: null
      },
      {
        id: 'BK-1006',
        offerId: 'o7',
        slotId: 'o7_s1',
        mentorId: 'm5',
        learnerId: 'm3',
        skillTitle: 'System Design Interview Prep',
        slotStart: futureDayTime(base, 1, 18, 0),
        duration: 60,
        cost: 5,
        status: 'Booked',
        createdAt: base - 8 * HOUR_MS,
        cancelledAt: null,
        completedAt: null,
        refundAmount: null,
        rating: null,
        review: '',
        ratedAt: null
      },
      {
        id: 'BK-1007',
        offerId: 'o7',
        slotId: 'o7_s2',
        mentorId: 'm5',
        learnerId: 'm6',
        skillTitle: 'System Design Interview Prep',
        slotStart: futureDayTime(base, 2, 18, 0),
        duration: 60,
        cost: 5,
        status: 'Booked',
        createdAt: base - 6 * HOUR_MS,
        cancelledAt: null,
        completedAt: null,
        refundAmount: null,
        rating: null,
        review: '',
        ratedAt: null
      },
      {
        id: 'BK-1008',
        offerId: 'o9',
        slotId: 'o9_s3',
        mentorId: 'm6',
        learnerId: 'm3',
        skillTitle: 'Japanese Hiragana & Kanji Basics',
        slotStart: futureDayTime(base, 4, 10, 0),
        duration: 30,
        cost: 1,
        status: 'Booked',
        createdAt: base - 4 * HOUR_MS,
        cancelledAt: null,
        completedAt: null,
        refundAmount: null,
        rating: null,
        review: '',
        ratedAt: null
      }
    ];

    const ledger = [
      // m6 Zara booked o13 (-2), m5 Liam earned (+2)
      { id: 'TX-1', memberId: 'm6', type: 'booking', amount: -2, sessionId: 'BK-999', description: 'Booked: Music Theory & Chord Progressions', createdAt: base - 6 * DAY_MS },
      { id: 'TX-2', memberId: 'm5', type: 'earning', amount: 2, sessionId: 'BK-999', description: 'Completed teaching: Music Theory & Chord Progressions', createdAt: base - 5 * DAY_MS + 35 * MINUTE_MS },

      // m4 Sofia booked o10 (-3), m3 Rohan earned (+3)
      { id: 'TX-3', memberId: 'm4', type: 'booking', amount: -3, sessionId: 'BK-1000', description: 'Booked: Adobe Premiere & Reels Editing', createdAt: base - 5 * DAY_MS },
      { id: 'TX-4', memberId: 'm3', type: 'earning', amount: 3, sessionId: 'BK-1000', description: 'Completed teaching: Adobe Premiere & Reels Editing', createdAt: base - 4 * DAY_MS + 65 * MINUTE_MS },

      // m5 Liam booked o5 (-3), m4 Sofia earned (+3)
      { id: 'TX-5', memberId: 'm5', type: 'booking', amount: -3, sessionId: 'BK-1001', description: 'Booked: Conversational Spanish Practice', createdAt: base - 4 * DAY_MS },
      { id: 'TX-6', memberId: 'm4', type: 'earning', amount: 3, sessionId: 'BK-1001', description: 'Completed teaching: Conversational Spanish Practice', createdAt: base - 3 * DAY_MS + 35 * MINUTE_MS },

      // m3 Rohan booked o3 (-2), m6 Zara earned (+2)
      { id: 'TX-7', memberId: 'm3', type: 'booking', amount: -2, sessionId: 'BK-1002', description: 'Booked: Figma UI Prototyping Sprint', createdAt: base - 3 * DAY_MS },
      { id: 'TX-8', memberId: 'm6', type: 'earning', amount: 2, sessionId: 'BK-1002', description: 'Completed teaching: Figma UI Prototyping Sprint', createdAt: base - 2 * DAY_MS + 40 * MINUTE_MS },

      // Active bookings
      { id: 'TX-9', memberId: 'm3', type: 'booking', amount: -3, sessionId: 'BK-1003', description: 'Booked: Python Data Structures & Algorithms', createdAt: base - 1 * DAY_MS },
      { id: 'TX-10', memberId: 'm2', type: 'booking', amount: -3, sessionId: 'BK-1004', description: 'Booked: Python Data Structures & Algorithms', createdAt: base - 12 * HOUR_MS },
      { id: 'TX-11', memberId: 'm2', type: 'booking', amount: -3, sessionId: 'BK-1005', description: 'Booked: Conversational Spanish Practice', createdAt: base - 10 * HOUR_MS },
      { id: 'TX-12', memberId: 'm3', type: 'booking', amount: -5, sessionId: 'BK-1006', description: 'Booked: System Design Interview Prep', createdAt: base - 8 * HOUR_MS },
      { id: 'TX-13', memberId: 'm6', type: 'booking', amount: -5, sessionId: 'BK-1007', description: 'Booked: System Design Interview Prep', createdAt: base - 6 * HOUR_MS },
      { id: 'TX-14', memberId: 'm3', type: 'booking', amount: -1, sessionId: 'BK-1008', description: 'Booked: Japanese Hiragana & Kanji Basics', createdAt: base - 4 * HOUR_MS }
    ];

    return {
      version: 1,
      currentMemberId: 'm1',
      nextBookingSeq: 1009,
      nextLedgerSeq: 15,
      nextOfferSeq: 15,
      members,
      offers,
      sessions,
      ledger
    };
  }

  function hasLocalStorage() {
    try {
      return typeof global.localStorage !== 'undefined' && global.localStorage !== null;
    } catch (_) {
      return false;
    }
  }

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function createStore(options) {
    const opts = options || {};
    const useStorage = opts.useStorage !== false && hasLocalStorage();
    const nowFn = typeof opts.nowFn === 'function' ? opts.nowFn : () => Date.now();

    function loadInitialState() {
      if (useStorage) {
        try {
          const raw = global.localStorage.getItem(STORAGE_KEY);
          if (raw) {
            const parsed = JSON.parse(raw);
            if (parsed && Array.isArray(parsed.members) && Array.isArray(parsed.offers) && Array.isArray(parsed.sessions) && Array.isArray(parsed.ledger)) {
              return parsed;
            }
          }
        } catch (_) {
          // Fallback to fresh seed if corrupted
        }
      }
      const seed = createSeedState(nowFn());
      saveState(seed);
      return seed;
    }

    function saveState(nextState) {
      if (useStorage) {
        try {
          global.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
        } catch (_) {
          // Ignore quota issues in restricted environments
        }
      }
    }

    let state = loadInitialState();

    function getState() {
      return state;
    }

    function resetDemo() {
      state = createSeedState(nowFn());
      saveState(state);
      return clone(state);
    }

    function getRollNumber() {
      if (useStorage) {
        return global.localStorage.getItem(ROLL_NO_KEY) || DEFAULT_ROLL_NO;
      }
      return DEFAULT_ROLL_NO;
    }

    function setRollNumber(rollNo) {
      const cleaned = String(rollNo || '').trim() || DEFAULT_ROLL_NO;
      if (useStorage) {
        global.localStorage.setItem(ROLL_NO_KEY, cleaned);
      }
      return cleaned;
    }

    function getTheme() {
      if (useStorage) {
        const stored = global.localStorage.getItem(THEME_KEY);
        if (stored === 'dark' || stored === 'light') return stored;
      }
      return 'dark';
    }

    function setTheme(theme) {
      const next = theme === 'dark' ? 'dark' : 'light';
      if (useStorage) {
        global.localStorage.setItem(THEME_KEY, next);
      }
      return next;
    }

    function getMember(memberId) {
      return state.members.find((m) => m.id === memberId) || null;
    }

    function getCurrentMember() {
      return getMember(state.currentMemberId) || state.members[0];
    }

    function setCurrentMember(memberId) {
      const member = getMember(memberId);
      if (!member) return { ok: false, error: 'Member not found.' };
      state.currentMemberId = member.id;
      saveState(state);
      return { ok: true, member };
    }

    function getMemberLedger(memberId) {
      return state.ledger
        .filter((tx) => tx.memberId === memberId)
        .slice()
        .sort((a, b) => b.createdAt - a.createdAt || b.id.localeCompare(a.id));
    }

    function getMemberBalance(memberId) {
      const sum = state.ledger
        .filter((tx) => tx.memberId === memberId)
        .reduce((acc, tx) => acc + tx.amount, 0);
      return STARTING_CREDITS + sum;
    }

    function getLedgerBreakdown(memberId) {
      const entries = state.ledger.filter((tx) => tx.memberId === memberId);
      let bookingsTotal = 0;
      let refundsTotal = 0;
      let earningsTotal = 0;
      let ledgerSum = 0;

      for (const tx of entries) {
        ledgerSum += tx.amount;
        if (tx.type === 'booking') bookingsTotal += tx.amount;
        else if (tx.type === 'refund') refundsTotal += tx.amount;
        else if (tx.type === 'earning') earningsTotal += tx.amount;
      }

      const balance = STARTING_CREDITS + ledgerSum;
      return {
        startingCredits: STARTING_CREDITS,
        bookingsTotal,
        refundsTotal,
        earningsTotal,
        ledgerSum,
        balance,
        entryCount: entries.length,
        reconciled: balance === STARTING_CREDITS + ledgerSum
      };
    }

    function getActiveBookings(memberId) {
      return state.sessions.filter(
        (s) => s.learnerId === memberId && s.status === 'Booked'
      );
    }

    function getOfferById(offerId) {
      return state.offers.find((o) => o.id === offerId) || null;
    }

    function getOfferStats(offer, currentNow) {
      const t = typeof currentNow === 'number' ? currentNow : nowFn();
      const sortedSlots = offer.slots.slice().sort((a, b) => a.startTime - b.startTime);
      const openSlots = sortedSlots.filter((sl) => !sl.bookedBySessionId && sl.startTime > t);
      const ratedSessions = state.sessions.filter(
        (s) => s.offerId === offer.id && s.status === 'Completed' && typeof s.rating === 'number'
      );
      const ratingCount = ratedSessions.length;
      const avgRating = ratingCount > 0
        ? Number((ratedSessions.reduce((acc, s) => acc + s.rating, 0) / ratingCount).toFixed(1))
        : null;

      return {
        sortedSlots,
        openSlots,
        openSlotCount: openSlots.length,
        isFullyBooked: openSlots.length === 0,
        ratingCount,
        avgRating
      };
    }

    function queryMarketplace(filters) {
      const f = filters || {};
      const search = String(f.search || '').trim().toLowerCase();
      const category = f.category || 'ALL';
      const level = f.level || 'ALL';
      const sortBy = f.sortBy || 'featured';
      const t = nowFn();

      const enriched = state.offers.map((offer) => {
        const mentor = getMember(offer.mentorId);
        const stats = getOfferStats(offer, t);
        return {
          offer,
          mentorName: mentor ? mentor.name : 'Unknown Mentor',
          mentorInitials: mentor ? mentor.initials : '?',
          mentorColor: mentor ? mentor.color : '#64748B',
          ...stats
        };
      });

      const filtered = enriched.filter((item) => {
        if (category !== 'ALL' && item.offer.category !== category) return false;
        if (level !== 'ALL' && item.offer.level !== level) return false;
        if (search) {
          const matchesTitle = item.offer.title.toLowerCase().includes(search);
          const matchesMentor = item.mentorName.toLowerCase().includes(search);
          const matchesCat = item.offer.category.toLowerCase().includes(search);
          if (!matchesTitle && !matchesMentor && !matchesCat) return false;
        }
        return true;
      });

      filtered.sort((a, b) => {
        if (sortBy === 'cost_asc') {
          return a.offer.cost - b.offer.cost || (b.avgRating || 0) - (a.avgRating || 0);
        }
        if (sortBy === 'cost_desc') {
          return b.offer.cost - a.offer.cost || (b.avgRating || 0) - (a.avgRating || 0);
        }
        if (sortBy === 'rating_desc') {
          const rA = a.avgRating === null ? -1 : a.avgRating;
          const rB = b.avgRating === null ? -1 : b.avgRating;
          return rB - rA || b.ratingCount - a.ratingCount || a.offer.cost - b.offer.cost;
        }
        if (sortBy === 'slots_desc') {
          return b.openSlotCount - a.openSlotCount || (b.avgRating || 0) - (a.avgRating || 0);
        }
        // Featured: available offers first, then rating, then newest
        if (a.isFullyBooked !== b.isFullyBooked) return a.isFullyBooked ? 1 : -1;
        const rA = a.avgRating === null ? 0 : a.avgRating;
        const rB = b.avgRating === null ? 0 : b.avgRating;
        return rB - rA || b.offer.createdAt - a.offer.createdAt;
      });

      return filtered;
    }

    function formatShortTime(ts) {
      return new Date(ts).toLocaleString(undefined, {
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit'
      });
    }

    /**
     * Centralized booking rule engine.
     * Enforces all 5 mandatory booking blocks:
     * 1. Self-booking
     * 2. Slot taken or in the past
     * 3. 3 active bookings maximum
     * 4. Overlapping time interval with an existing Booked session
     * 5. Insufficient credits
     */
    function bookSession(memberId, offerId, slotId) {
      const t = nowFn();
      const member = getMember(memberId);
      const offer = getOfferById(offerId);

      if (!member) return { ok: false, code: 'INVALID_MEMBER', error: 'Selected member was not found.' };
      if (!offer) return { ok: false, code: 'INVALID_OFFER', error: 'Skill offer was not found.' };

      // 1. Self-booking block
      if (offer.mentorId === memberId) {
        return {
          ok: false,
          code: 'SELF_BOOKING',
          error: 'Action blocked: You cannot book your own skill offer.'
        };
      }

      const slot = offer.slots.find((s) => s.id === slotId);
      if (!slot) {
        return { ok: false, code: 'INVALID_SLOT', error: 'Selected time slot does not exist.' };
      }

      // 2. Slot already taken or in the past
      if (slot.bookedBySessionId) {
        return {
          ok: false,
          code: 'SLOT_TAKEN',
          error: 'Slot unavailable: This time slot has already been booked by another learner.'
        };
      }
      if (slot.startTime <= t) {
        return {
          ok: false,
          code: 'SLOT_PAST',
          error: 'Slot unavailable: This time slot is already in the past.'
        };
      }

      // 3. Max 3 active bookings
      const activeBookings = getActiveBookings(memberId);
      if (activeBookings.length >= MAX_ACTIVE_BOOKINGS) {
        return {
          ok: false,
          code: 'BOOKING_LIMIT',
          error: `Booking limit reached: You already have ${MAX_ACTIVE_BOOKINGS} active bookings. Complete or cancel one before booking another.`
        };
      }

      // 4. Overlapping time interval [start, start + duration)
      const newStart = slot.startTime;
      const newEnd = newStart + offer.duration * MINUTE_MS;
      const conflicting = activeBookings.find((b) => {
        const bStart = b.slotStart;
        const bEnd = bStart + b.duration * MINUTE_MS;
        return bStart < newEnd && newStart < bEnd;
      });
      if (conflicting) {
        return {
          ok: false,
          code: 'TIME_OVERLAP',
          error: `Time overlap blocked: This clashes with your "${conflicting.skillTitle}" session (${formatShortTime(conflicting.slotStart)}).`
        };
      }

      // 5. Insufficient credits
      const balance = getMemberBalance(memberId);
      if (balance < offer.cost) {
        return {
          ok: false,
          code: 'INSUFFICIENT_CREDITS',
          error: `Not enough credits: You have ${balance} credit${balance === 1 ? '' : 's'}, but this session costs ${offer.cost} credits.`
        };
      }

      // Commit booking + immediate credit deduction + ledger entry
      const bookingId = 'BK-' + state.nextBookingSeq++;
      const ledgerId = 'TX-' + state.nextLedgerSeq++;

      const session = {
        id: bookingId,
        offerId: offer.id,
        slotId: slot.id,
        mentorId: offer.mentorId,
        learnerId: memberId,
        skillTitle: offer.title,
        slotStart: slot.startTime,
        duration: offer.duration,
        cost: offer.cost,
        status: 'Booked',
        createdAt: t,
        cancelledAt: null,
        completedAt: null,
        refundAmount: null,
        rating: null,
        review: '',
        ratedAt: null
      };

      slot.bookedBySessionId = bookingId;
      state.sessions.push(session);
      state.ledger.push({
        id: ledgerId,
        memberId,
        type: 'booking',
        amount: -offer.cost,
        sessionId: bookingId,
        description: `Booked: ${offer.title}`,
        createdAt: t
      });

      saveState(state);

      return {
        ok: true,
        session,
        newBalance: getMemberBalance(memberId)
      };
    }

    function previewCancelRefund(session, currentNow) {
      const t = typeof currentNow === 'number' ? currentNow : nowFn();
      const msUntilStart = session.slotStart - t;
      const isFullRefund = msUntilStart >= TWO_HOURS_MS;
      const refundAmount = isFullRefund ? session.cost : Math.floor(session.cost * 0.5);
      return {
        msUntilStart,
        isFullRefund,
        refundAmount,
        percentage: isFullRefund ? 100 : 50
      };
    }

    function cancelSession(memberId, sessionId) {
      const t = nowFn();
      const session = state.sessions.find((s) => s.id === sessionId);
      if (!session) return { ok: false, code: 'NOT_FOUND', error: 'Session not found.' };
      if (session.learnerId !== memberId) {
        return { ok: false, code: 'FORBIDDEN', error: 'Only the learner who booked this session can cancel it.' };
      }
      if (session.status !== 'Booked') {
        return {
          ok: false,
          code: 'INVALID_STATUS',
          error: `Cannot cancel: This session is already ${session.status}. Only Booked sessions can be cancelled.`
        };
      }

      const preview = previewCancelRefund(session, t);
      session.status = 'Cancelled';
      session.cancelledAt = t;
      session.refundAmount = preview.refundAmount;

      // Free the slot so it becomes available again
      const offer = getOfferById(session.offerId);
      if (offer) {
        const slot = offer.slots.find((sl) => sl.id === session.slotId);
        if (slot && slot.bookedBySessionId === session.id) {
          slot.bookedBySessionId = null;
        }
      }

      const ledgerId = 'TX-' + state.nextLedgerSeq++;
      const ruleLabel = preview.isFullRefund ? 'Full refund (>=2h notice)' : '50% refund (<2h notice)';
      state.ledger.push({
        id: ledgerId,
        memberId,
        type: 'refund',
        amount: preview.refundAmount,
        sessionId: session.id,
        description: `${ruleLabel}: ${session.skillTitle}`,
        createdAt: t
      });

      saveState(state);

      return {
        ok: true,
        session,
        refundAmount: preview.refundAmount,
        isFullRefund: preview.isFullRefund,
        newBalance: getMemberBalance(memberId)
      };
    }

    function completeSession(mentorId, sessionId) {
      const t = nowFn();
      const session = state.sessions.find((s) => s.id === sessionId);
      if (!session) return { ok: false, code: 'NOT_FOUND', error: 'Session not found.' };
      if (session.mentorId !== mentorId) {
        return { ok: false, code: 'FORBIDDEN', error: 'Only the mentor of this offer can mark it Completed.' };
      }
      if (session.status === 'Cancelled') {
        return {
          ok: false,
          code: 'ALREADY_CANCELLED',
          error: 'Action blocked: A Cancelled session cannot be marked as Completed.'
        };
      }
      if (session.status === 'Completed') {
        return {
          ok: false,
          code: 'ALREADY_COMPLETED',
          error: 'This session has already been marked as Completed.'
        };
      }
      if (t < session.slotStart) {
        return {
          ok: false,
          code: 'BEFORE_START',
          error: `Action blocked: You can mark this session Completed only after its start time (${formatShortTime(session.slotStart)}).`
        };
      }

      session.status = 'Completed';
      session.completedAt = t;

      const ledgerId = 'TX-' + state.nextLedgerSeq++;
      state.ledger.push({
        id: ledgerId,
        memberId: mentorId,
        type: 'earning',
        amount: session.cost,
        sessionId: session.id,
        description: `Completed teaching: ${session.skillTitle}`,
        createdAt: t
      });

      saveState(state);

      return {
        ok: true,
        session,
        earned: session.cost,
        newBalance: getMemberBalance(mentorId)
      };
    }

    function rateSession(learnerId, sessionId, ratingValue, reviewText) {
      const t = nowFn();
      const session = state.sessions.find((s) => s.id === sessionId);
      if (!session) return { ok: false, code: 'NOT_FOUND', error: 'Session not found.' };
      if (session.learnerId !== learnerId) {
        return { ok: false, code: 'FORBIDDEN', error: 'Only the learner of this session can leave a rating.' };
      }
      if (session.status !== 'Completed') {
        return {
          ok: false,
          code: 'NOT_COMPLETED',
          error: 'You can only rate a session after the mentor marks it Completed.'
        };
      }
      if (session.rating !== null) {
        return {
          ok: false,
          code: 'ALREADY_RATED',
          error: 'Rating blocked: You have already submitted a rating for this session.'
        };
      }

      const numericRating = Number(ratingValue);
      if (!Number.isInteger(numericRating) || numericRating < 1 || numericRating > 5) {
        return {
          ok: false,
          code: 'INVALID_RATING',
          error: 'Please choose a whole-star rating from 1 to 5.'
        };
      }

      session.rating = numericRating;
      session.review = String(reviewText || '').trim().slice(0, 240);
      session.ratedAt = t;

      saveState(state);

      const offer = getOfferById(session.offerId);
      return {
        ok: true,
        session,
        offerStats: offer ? getOfferStats(offer, t) : null
      };
    }

    function createOffer(mentorId, input) {
      const t = nowFn();
      const member = getMember(mentorId);
      if (!member) return { ok: false, error: 'Selected mentor was not found.' };

      const title = String((input && input.title) || '').trim();
      const description = String((input && input.description) || '').trim();
      const category = String((input && input.category) || '').trim();
      const level = String((input && input.level) || '').trim();
      const duration = Number(input && input.duration);
      const cost = Number(input && input.cost);
      const rawSlots = Array.isArray(input && input.slots) ? input.slots : [];

      if (title.length < 3) {
        return { ok: false, code: 'INVALID_TITLE', error: 'Please enter a skill title (at least 3 characters).' };
      }
      if (!CATEGORIES.includes(category)) {
        return { ok: false, code: 'INVALID_CATEGORY', error: 'Please select a valid category.' };
      }
      if (!LEVELS.includes(level)) {
        return { ok: false, code: 'INVALID_LEVEL', error: 'Please select Beginner, Intermediate, or Advanced.' };
      }
      if (!DURATIONS.includes(duration)) {
        return { ok: false, code: 'INVALID_DURATION', error: 'Session duration must be 30 or 60 minutes.' };
      }
      if (!Number.isInteger(cost) || cost < 1 || cost > 5) {
        return { ok: false, code: 'INVALID_COST', error: 'Credit cost must be a whole number between 1 and 5.' };
      }
      if (rawSlots.length === 0) {
        return { ok: false, code: 'NO_SLOTS', error: 'Please add at least one future time slot for this offer.' };
      }

      const normalizedTimes = [];
      for (const s of rawSlots) {
        const ts = typeof s === 'number' ? s : new Date(s).getTime();
        if (!Number.isFinite(ts)) {
          return { ok: false, code: 'INVALID_SLOT', error: 'One or more time slots have an invalid date/time.' };
        }
        if (ts <= t) {
          return { ok: false, code: 'PAST_SLOT', error: 'All time slots must be in the future.' };
        }
        if (ts > t + SEVEN_DAYS_MS + 5 * MINUTE_MS) {
          return { ok: false, code: 'SLOT_TOO_FAR', error: 'Time slots must be within the next 7 days.' };
        }
        normalizedTimes.push(ts);
      }

      normalizedTimes.sort((a, b) => a - b);
      for (let i = 1; i < normalizedTimes.length; i++) {
        if (normalizedTimes[i] - normalizedTimes[i - 1] < duration * MINUTE_MS) {
          return {
            ok: false,
            code: 'OVERLAPPING_SLOTS',
            error: `Two of your time slots overlap (must be at least ${duration} minutes apart).`
          };
        }
      }

      const offerId = 'o' + state.nextOfferSeq++;
      const offer = {
        id: offerId,
        title,
        description: description || `Peer-led ${duration}-minute ${level.toLowerCase()} session on ${title}.`,
        mentorId,
        category,
        level,
        duration,
        cost,
        createdAt: t,
        slots: normalizedTimes.map((ts, idx) => ({
          id: `${offerId}_s${idx + 1}`,
          startTime: ts,
          bookedBySessionId: null
        }))
      };

      state.offers.unshift(offer);
      saveState(state);

      return { ok: true, offer };
    }

    function getLearnerSessions(memberId) {
      return state.sessions
        .filter((s) => s.learnerId === memberId)
        .slice()
        .sort((a, b) => {
          // Booked first by startTime ascending, then others by startTime descending
          if (a.status === 'Booked' && b.status !== 'Booked') return -1;
          if (a.status !== 'Booked' && b.status === 'Booked') return 1;
          if (a.status === 'Booked') return a.slotStart - b.slotStart;
          return b.slotStart - a.slotStart;
        });
    }

    function getMentorOffers(mentorId) {
      const t = nowFn();
      return state.offers
        .filter((o) => o.mentorId === mentorId)
        .map((offer) => ({ offer, ...getOfferStats(offer, t) }));
    }

    function getMentorBookings(mentorId) {
      return state.sessions
        .filter((s) => s.mentorId === mentorId)
        .slice()
        .sort((a, b) => a.slotStart - b.slotStart);
    }

    function getRecommendedOffers(memberId) {
      const t = nowFn();
      const learnerSessions = state.sessions.filter(
        (s) => s.learnerId === memberId && (s.status === 'Booked' || s.status === 'Completed')
      );
      if (learnerSessions.length === 0) {
        return { basedOnCategories: [], items: [] };
      }

      const categoryCounts = {};
      const bookedOfferIds = new Set();
      for (const s of learnerSessions) {
        bookedOfferIds.add(s.offerId);
        const offer = getOfferById(s.offerId);
        if (offer) {
          categoryCounts[offer.category] = (categoryCounts[offer.category] || 0) + 1;
        }
      }

      const basedOnCategories = Object.keys(categoryCounts).sort(
        (a, b) => categoryCounts[b] - categoryCounts[a]
      );

      const candidates = state.offers
        .filter((o) => o.mentorId !== memberId && !bookedOfferIds.has(o.id) && basedOnCategories.includes(o.category))
        .map((offer) => {
          const mentor = getMember(offer.mentorId);
          const stats = getOfferStats(offer, t);
          return {
            offer,
            mentorName: mentor ? mentor.name : 'Unknown Mentor',
            mentorInitials: mentor ? mentor.initials : '?',
            mentorColor: mentor ? mentor.color : '#64748B',
            categoryAffinity: categoryCounts[offer.category] || 0,
            ...stats
          };
        })
        .filter((item) => !item.isFullyBooked)
        .sort((a, b) => {
          return b.categoryAffinity - a.categoryAffinity || (b.avgRating || 0) - (a.avgRating || 0);
        });

      return {
        basedOnCategories,
        items: candidates.slice(0, 3)
      };
    }

    function getMentorLeaderboard() {
      const t = nowFn();
      return state.members
        .map((member) => {
          const completedTaught = state.sessions.filter(
            (s) => s.mentorId === member.id && s.status === 'Completed'
          );
          const creditsEarned = completedTaught.reduce((sum, s) => sum + s.cost, 0);
          const rated = completedTaught.filter((s) => typeof s.rating === 'number');
          const avgRating = rated.length > 0
            ? Number((rated.reduce((sum, s) => sum + s.rating, 0) / rated.length).toFixed(1))
            : null;
          const activeOffers = state.offers.filter((o) => o.mentorId === member.id).length;
          const openSlotsTotal = state.offers
            .filter((o) => o.mentorId === member.id)
            .reduce((sum, o) => sum + getOfferStats(o, t).openSlotCount, 0);

          return {
            member,
            completedCount: completedTaught.length,
            creditsEarned,
            avgRating,
            ratingCount: rated.length,
            activeOffers,
            openSlotsTotal
          };
        })
        .sort((a, b) => {
          return b.completedCount - a.completedCount || (b.avgRating || 0) - (a.avgRating || 0) || b.creditsEarned - a.creditsEarned;
        });
    }

    function exportLedgerCsv(memberId) {
      const member = getMember(memberId);
      const chronological = state.ledger
        .filter((tx) => tx.memberId === memberId)
        .slice()
        .sort((a, b) => a.createdAt - b.createdAt || a.id.localeCompare(b.id));

      let running = STARTING_CREDITS;
      const rows = [
        ['Date', 'Transaction ID', 'Type', 'Session ID', 'Description', 'Amount', 'Running Balance']
      ];

      rows.push([
        'Account Start',
        'INIT',
        'starting_grant',
        '-',
        `Welcome grant for ${member ? member.name : memberId}`,
        String(STARTING_CREDITS),
        String(running)
      ]);

      for (const tx of chronological) {
        running += tx.amount;
        rows.push([
          new Date(tx.createdAt).toISOString(),
          tx.id,
          tx.type,
          tx.sessionId || '-',
          tx.description,
          (tx.amount > 0 ? '+' : '') + tx.amount,
          String(running)
        ]);
      }

      const escapeCell = (val) => {
        const s = String(val);
        if (s.includes(',') || s.includes('"') || s.includes('\n')) {
          return '"' + s.replace(/"/g, '""') + '"';
        }
        return s;
      };

      return rows.map((r) => r.map(escapeCell).join(',')).join('\n');
    }

    return {
      CATEGORIES,
      LEVELS,
      DURATIONS,
      STARTING_CREDITS,
      MAX_ACTIVE_BOOKINGS,
      TWO_HOURS_MS,
      SEVEN_DAYS_MS,
      getState,
      resetDemo,
      getRollNumber,
      setRollNumber,
      getTheme,
      setTheme,
      getMember,
      getCurrentMember,
      setCurrentMember,
      getMemberLedger,
      getMemberBalance,
      getLedgerBreakdown,
      getActiveBookings,
      getOfferById,
      getOfferStats,
      queryMarketplace,
      bookSession,
      previewCancelRefund,
      cancelSession,
      completeSession,
      rateSession,
      createOffer,
      getLearnerSessions,
      getMentorOffers,
      getMentorBookings,
      getRecommendedOffers,
      getMentorLeaderboard,
      exportLedgerCsv
    };
  }

  const exported = {
    createStore,
    createSeedState,
    CATEGORIES,
    LEVELS,
    DURATIONS,
    STARTING_CREDITS,
    MAX_ACTIVE_BOOKINGS,
    TWO_HOURS_MS,
    SEVEN_DAYS_MS,
    DEFAULT_ROLL_NO
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exported;
  } else {
    global.SkillSwapStore = exported;
  }
})(typeof window !== 'undefined' ? window : globalThis);
