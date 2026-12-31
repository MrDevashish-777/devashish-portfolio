/* ==========================================================================
   T. Devashish Pillay — Portfolio Interactions
   - Theme toggle with localStorage persistence
   - Mobile navigation drawer
   - Interactive Alvestt AWS Architecture Explorer (SVG wire routing + inspector)
   - Filterable Selected Projects grid
   - One-click Copy Email toast
   - Respectful scroll reveal & active nav tracking
   ========================================================================== */

(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------------
     1. Theme Toggle ("Obsidian" Dark / "Editorial Paper" Light)
     ------------------------------------------------------------------------ */
  const themeToggle = document.getElementById('theme-toggle');
  const metaThemeColor = document.getElementById('meta-theme-color');

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    if (metaThemeColor) {
      metaThemeColor.setAttribute('content', theme === 'light' ? '#F6F4EE' : '#0B0F14');
    }
    if (themeToggle) {
      const next = theme === 'dark' ? 'light' : 'dark';
      themeToggle.setAttribute('aria-label', `Switch to ${next} theme`);
      themeToggle.setAttribute('title', `Switch to ${next} theme`);
    }
    try {
      localStorage.setItem('tdp-theme', theme);
    } catch (e) {
      /* ignore storage errors */
    }
  }

  if (themeToggle) {
    const initialTheme = document.documentElement.getAttribute('data-theme') || 'dark';
    applyTheme(initialTheme);
    themeToggle.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme') || 'dark';
      applyTheme(current === 'dark' ? 'light' : 'dark');
    });
  }

  /* ------------------------------------------------------------------------
     2. Mobile Navigation Drawer
     ------------------------------------------------------------------------ */
  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const mobileDrawer = document.getElementById('mobile-drawer');

  function setDrawerOpen(isOpen) {
    if (!mobileMenuBtn || !mobileDrawer) return;
    mobileMenuBtn.setAttribute('aria-expanded', String(isOpen));
    mobileMenuBtn.setAttribute('aria-label', isOpen ? 'Close navigation menu' : 'Open navigation menu');
    mobileDrawer.hidden = !isOpen;
  }

  if (mobileMenuBtn && mobileDrawer) {
    mobileMenuBtn.addEventListener('click', () => {
      const expanded = mobileMenuBtn.getAttribute('aria-expanded') === 'true';
      setDrawerOpen(!expanded);
    });

    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setDrawerOpen(false));
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mobileMenuBtn.getAttribute('aria-expanded') === 'true') {
        setDrawerOpen(false);
        mobileMenuBtn.focus();
      }
    });
  }

  /* ------------------------------------------------------------------------
     3. Interactive Alvestt AWS Production Architecture Explorer
        Verified production facts only — zero AWS account IDs, ARNs, or secrets.
     ------------------------------------------------------------------------ */
  const ARCH_NODES = [
    {
      id: 'clients',
      badge: 'Edge · Cross-Platform Clients',
      title: 'Clients (Expo App / Next.js Web)',
      endpoint: 'alvestt.com · Play Store: com.alvestt.alvesttapp',
      ownership:
        'Solo-built the cross-platform mobile application end-to-end (Expo/React Native, biometric lock, SecureStore, push notifications, EAS .aab builds & OTA updates). Contributed minor updates to the Next.js web frontend.',
      stack: ['Expo', 'React Native', 'TypeScript', 'Next.js', 'SecureStore', 'EAS / OTA'],
      details: [
        'Published Android build (com.alvestt.alvesttapp) on Google Play Store with biometric app lock.',
        'Consumes unified REST APIs and real-time Server-Sent Events (SSE) streams from Trado AI.',
        'Supports over-the-air (OTA) patches for rapid bug fixes without full store resubmissions.'
      ],
      impact:
        'Delivers 6 live asset classes, Trado AI insights, and Razorpay checkout across web and mobile from a shared backend contract.'
    },
    {
      id: 'alb',
      badge: 'Ingress · TLS & Routing',
      title: 'ALB (HTTPS / ACM)',
      endpoint: 'api.planitt.in · chat.planitt.in',
      ownership:
        'Solo-configured the internet-facing Application Load Balancer, ACM TLS certificates, path/host routing rules, WAF protection layer, and health-check target groups into private ECS subnets.',
      stack: ['AWS ALB', 'ACM TLS', 'AWS WAF', 'Route Rules', 'Private Subnets'],
      details: [
        'Terminates HTTPS cleanly and routes api.planitt.in to appbackend and chat.planitt.in to trado-backend.',
        'Isolates compute tasks inside private subnets with no direct public task exposure.',
        'Enabled zero-downtime DNS/traffic cutover from Render and MongoDB Atlas onto AWS.'
      ],
      impact:
        'Clean single ingress boundary with automated TLS management, health-aware failover, and tighter network posture.'
    },
    {
      id: 'appbackend',
      badge: 'ECS Fargate · Core API',
      title: 'appbackend (FastAPI)',
      endpoint: 'api.planitt.in → ECS Fargate Service',
      ownership:
        'Solo-designed, built, tested, containerized, and deployed the entire core FastAPI backend — auth, signals, subscriptions, billing, GST invoicing, referrals, and admin APIs.',
      stack: ['Python', 'FastAPI', 'Motor', 'Redis', 'APScheduler', 'Sentry', 'pytest', 'Ruff'],
      details: [
        'Organized into 28 modular route modules and 55 dedicated service layers.',
        'Backed by 105 Python test files, Ruff linting, Cloud Map service discovery, and Sentry telemetry.',
        'Reads secrets solely via AWS Secrets Manager and connects internally over TLS.'
      ],
      impact:
        'Powers the entire Alvestt platform across 6 financial asset classes with clean separation between API, AI, and worker fleets.'
    },
    {
      id: 'trado',
      badge: 'ECS Fargate · Applied AI',
      title: 'trado-backend (Amazon Bedrock)',
      endpoint: 'chat.planitt.in → ECS Fargate Service',
      ownership:
        'Solo-built the entitlement-aware conversational AI service from prompt architecture and intent routing to streaming delivery, multimodal chart analysis, and billing enforcement.',
      stack: ['Amazon Bedrock', 'Nova Pro/Lite/Micro', 'Prompt Caching', 'SSE', 'Groq Fallback'],
      details: [
        'Routes queries across Nova Pro/Lite/Micro with prompt caching for 10× cheaper prefix reads.',
        'Streams responses over SSE, analyzes uploaded chart screenshots, and grounds answers in MongoDB signals.',
        'Automatic Groq fallback path plus atomic credit metering with strict HTTP 402 paywall enforcement.'
      ],
      impact:
        'Production fintech assistant with predictable unit economics, fast time-to-first-token, and zero unbilled usage leaks.'
    },
    {
      id: 'docdb',
      badge: 'Data Store · Private TLS',
      title: 'AWS DocumentDB',
      endpoint: 'Private Subnet · TLS Cluster',
      ownership:
        'Solo-planned the migration from MongoDB Atlas, configured TLS-enforced VPC connectivity, indexing strategies, and application-level Motor async pools across backend and worker services.',
      stack: ['AWS DocumentDB', 'MongoDB Compatible', 'Motor (Async)', 'TLS', 'Private VPC'],
      details: [
        'Stores user profiles, entitlements, trading signals across 6 asset classes, chat logs, and GST invoices.',
        'All traffic stays within private VPC subnets with mandatory TLS encryption in transit.',
        'Cut over from Atlas without downtime during the Render → AWS infrastructure migration.'
      ],
      impact:
        'Low-latency regional database colocation in ap-south-1 alongside ECS compute with hardened private network isolation.'
    },
    {
      id: 'redis',
      badge: 'Caching · Rate Limiting',
      title: 'ElastiCache Redis',
      endpoint: 'Private Subnet · TLS Cache',
      ownership:
        'Solo-provisioned ElastiCache Redis and implemented per-service logical DB partitioning, hot-path response caching, and distributed API rate limiting.',
      stack: ['ElastiCache Redis', 'TLS', 'Logical DBs', 'Distributed Rate Limiting'],
      details: [
        'Isolates cache namespaces using per-service logical DBs across microservices.',
        'Absorbs repeated market/signal read bursts and shields DocumentDB during peak traffic.',
        'Enforces consistent distributed rate limiting across horizontally scaled ECS tasks.'
      ],
      impact:
        'Predictable API latency and resilient traffic protection under concurrent mobile and web usage.'
    },
    {
      id: 'pipelines',
      badge: 'Workers · Fargate Spot + EC2',
      title: '6 Asset Pipelines',
      endpoint: 'EventBridge → Fargate Spot & Windows EC2 (MT5)',
      ownership:
        'Solo-containerized and orchestrated all 6 live market ingestion and signal worker pipelines across equities, derivatives, crypto futures, mutual funds, IPOs, and forex.',
      stack: ['Fargate Spot', 'EventBridge', 'Windows EC2 (MT5)', 'Docker', 'Python'],
      details: [
        'Covers NSE/BSE Equities, F&O, Crypto Futures, Mutual Funds, IPO, and Forex (MetaTrader 5).',
        'Runs scheduled jobs and continuous workers on Fargate Spot alongside Windows EC2 for MT5 forex feeds.',
        'Publishes normalized live signals directly into DocumentDB and refreshes Redis caches.'
      ],
      impact:
        'Achieves ~70% worker compute cost savings with Fargate Spot while keeping 6 distinct asset classes live around the clock.'
    },
    {
      id: 'payments',
      badge: 'Revenue · Compliance Engine',
      title: 'Razorpay & GST Engine',
      endpoint: 'Checkout · Webhooks · GSTR-1 Export',
      ownership:
        'Solo-implemented the complete monetization and Indian tax compliance stack — checkout, recurring subscriptions, webhook security, gift-card SSO, and automated tax invoices.',
      stack: ['Razorpay', 'HMAC Webhooks', 'RSA SSO (Hubble)', 'PDF Invoices', 'GSTR-1 CSV'],
      details: [
        'Verifies Razorpay webhook signatures via HMAC and applies idempotent entitlement activation.',
        'Supports referral discounts and Hubble gift-card SSO using RSA signatures.',
        'Calculates CGST/SGST/IGST, generates PDF tax invoices, exports GSTR-1 B2C CSVs, and dispatches email/SMS.'
      ],
      impact:
        'End-to-end revenue-ready billing pipeline built for Indian GST compliance without double-grants or manual reconciliation.'
    },
    {
      id: 'cicd',
      badge: 'CI/CD · Zero-Secret Delivery',
      title: 'GitHub Actions OIDC → ECR',
      endpoint: 'OIDC IAM Federation → ECR → ECS Rollout',
      ownership:
        'Solo-authored the containerized build and deployment pipelines using short-lived IAM credentials via GitHub Actions OIDC federation — zero static AWS keys stored in repository secrets.',
      stack: ['GitHub Actions', 'OIDC', 'AWS IAM', 'ECR', 'Docker', 'CloudWatch'],
      details: [
        'Builds and tags Docker images for 8 microservices and pushes directly to Amazon ECR.',
        'Triggers rolling ECS Fargate service deployments with automated health verification.',
        'Pairs with CloudWatch logs and Sentry alerts for post-deploy visibility.'
      ],
      impact:
        'Eliminates long-lived cloud access keys while making multi-service releases repeatable and auditable.'
    }
  ];

  /* Directed connections between nodes: [from, to, type] */
  const ARCH_EDGES = [
    ['clients', 'alb', 'solid'],
    ['alb', 'appbackend', 'solid'],
    ['alb', 'trado', 'solid'],
    ['appbackend', 'docdb', 'solid'],
    ['appbackend', 'redis', 'solid'],
    ['appbackend', 'payments', 'solid'],
    ['trado', 'docdb', 'solid'],
    ['trado', 'redis', 'solid'],
    ['trado', 'appbackend', 'solid'],
    ['pipelines', 'docdb', 'solid'],
    ['pipelines', 'redis', 'solid'],
    ['cicd', 'appbackend', 'dashed'],
    ['cicd', 'trado', 'dashed'],
    ['cicd', 'pipelines', 'dashed']
  ];

  const archCanvas = document.getElementById('arch-canvas');
  const archWires = document.getElementById('arch-wires');
  const archNodeBtns = Array.from(document.querySelectorAll('.arch-node'));
  const inspectorBadge = document.getElementById('inspector-badge');
  const inspectorStep = document.getElementById('inspector-step');
  const inspectorTitle = document.getElementById('inspector-title');
  const inspectorEndpoint = document.getElementById('inspector-endpoint');
  const inspectorOwnership = document.getElementById('inspector-ownership');
  const inspectorStack = document.getElementById('inspector-stack');
  const inspectorDetails = document.getElementById('inspector-details');
  const inspectorImpact = document.getElementById('inspector-impact');
  const inspectorPrev = document.getElementById('inspector-prev');
  const inspectorNext = document.getElementById('inspector-next');

  let activeNodeId = 'appbackend';

  function getNodeAnchor(el, canvasRect, side) {
    const r = el.getBoundingClientRect();
    const xLeft = r.left - canvasRect.left;
    const xRight = r.right - canvasRect.left;
    const xMid = (xLeft + xRight) / 2;
    const yMid = r.top - canvasRect.top + r.height / 2;
    const yTop = r.top - canvasRect.top;
    const yBottom = r.bottom - canvasRect.top;
    if (side === 'left') return { x: xLeft, y: yMid };
    if (side === 'right') return { x: xRight, y: yMid };
    if (side === 'top') return { x: xMid, y: yTop };
    return { x: xMid, y: yBottom };
  }

  function renderArchWires() {
    if (!archCanvas || !archWires) return;
    if (window.innerWidth <= 860) {
      archWires.innerHTML = '';
      return;
    }

    const canvasRect = archCanvas.getBoundingClientRect();
    if (canvasRect.width === 0 || canvasRect.height === 0) return;

    archWires.setAttribute('viewBox', `0 0 ${canvasRect.width} ${canvasRect.height}`);
    archWires.setAttribute('width', String(canvasRect.width));
    archWires.setAttribute('height', String(canvasRect.height));

    const nodeMap = new Map();
    archNodeBtns.forEach((btn) => nodeMap.set(btn.dataset.node, btn));

    const paths = [];
    const pulses = [];
    const connectedIds = new Set([activeNodeId]);

    ARCH_EDGES.forEach(([fromId, toId, style]) => {
      const fromEl = nodeMap.get(fromId);
      const toEl = nodeMap.get(toId);
      if (!fromEl || !toEl) return;

      const isRel = fromId === activeNodeId || toId === activeNodeId;
      if (isRel) {
        connectedIds.add(fromId);
        connectedIds.add(toId);
      }

      const fromRect = fromEl.getBoundingClientRect();
      const toRect = toEl.getBoundingClientRect();
      const sameColumn = Math.abs(fromRect.left - toRect.left) < 40;

      let d = '';
      if (sameColumn) {
        const goesDown = fromRect.top < toRect.top;
        const p1 = getNodeAnchor(fromEl, canvasRect, goesDown ? 'bottom' : 'top');
        const p2 = getNodeAnchor(toEl, canvasRect, goesDown ? 'top' : 'bottom');
        const yGap = Math.abs(p2.y - p1.y);
        // If skipping over an intermediate node in the same column, arc around the left gutter
        if (yGap > 90) {
          const leftFrom = getNodeAnchor(fromEl, canvasRect, 'left');
          const leftTo = getNodeAnchor(toEl, canvasRect, 'left');
          const bowX = Math.max(8, Math.min(leftFrom.x, leftTo.x) - 34);
          d = `M ${leftFrom.x} ${leftFrom.y} C ${bowX} ${leftFrom.y}, ${bowX} ${leftTo.y}, ${leftTo.x} ${leftTo.y}`;
        } else {
          d = `M ${p1.x} ${p1.y} L ${p2.x} ${p2.y}`;
        }
      } else {
        const leftToRight = fromRect.left < toRect.left;
        const p1 = getNodeAnchor(fromEl, canvasRect, leftToRight ? 'right' : 'left');
        const p2 = getNodeAnchor(toEl, canvasRect, leftToRight ? 'left' : 'right');
        const dx = Math.abs(p2.x - p1.x) * 0.56;
        const cp1x = leftToRight ? p1.x + dx : p1.x - dx;
        const cp2x = leftToRight ? p2.x - dx : p2.x + dx;
        d = `M ${p1.x} ${p1.y} C ${cp1x} ${p1.y}, ${cp2x} ${p2.y}, ${p2.x} ${p2.y}`;
      }

      const isIncomingLive = isRel && toId === activeNodeId && fromId !== 'cicd';
      const classes = ['arch-wire'];
      if (style === 'dashed') classes.push('is-dashed');
      if (isRel) {
        classes.push('is-highlighted');
        if (isIncomingLive) classes.push('is-live');
        // Reserve animated dash flow strictly for CI/CD dashed wires
        if (style === 'dashed' && !prefersReducedMotion) {
          classes.push('is-animated');
        }
      } else {
        classes.push('is-dimmed');
      }

      paths.push(`<path class="${classes.join(' ')}" d="${d}" />`);

      // Subtle traveling signal dot on active solid runtime TLS paths
      if (isRel && style === 'solid' && !prefersReducedMotion) {
        const pulseCls = isIncomingLive ? 'arch-pulse is-live' : 'arch-pulse';
        pulses.push(
          `<circle class="${pulseCls}" r="2.7"><animateMotion dur="2.6s" repeatCount="indefinite" path="${d}" /></circle>`
        );
      }
    });

    archWires.innerHTML = paths.join('') + pulses.join('');

    archNodeBtns.forEach((btn) => {
      const id = btn.dataset.node;
      btn.classList.toggle('is-connected', connectedIds.has(id) && id !== activeNodeId);
    });
  }

  function selectArchNode(nodeId) {
    const idx = ARCH_NODES.findIndex((n) => n.id === nodeId);
    if (idx === -1) return;
    const node = ARCH_NODES[idx];
    activeNodeId = node.id;

    archNodeBtns.forEach((btn) => {
      const selected = btn.dataset.node === node.id;
      btn.classList.toggle('is-selected', selected);
      btn.setAttribute('aria-pressed', String(selected));
    });

    if (inspectorBadge) inspectorBadge.textContent = node.badge;
    if (inspectorStep) {
      inspectorStep.textContent = `${String(idx + 1).padStart(2, '0')} / ${String(ARCH_NODES.length).padStart(2, '0')}`;
    }
    if (inspectorTitle) inspectorTitle.textContent = node.title;
    if (inspectorEndpoint) inspectorEndpoint.textContent = node.endpoint;
    if (inspectorOwnership) inspectorOwnership.textContent = node.ownership;
    if (inspectorImpact) inspectorImpact.textContent = node.impact;

    if (inspectorStack) {
      inspectorStack.innerHTML = '';
      node.stack.forEach((item) => {
        const li = document.createElement('li');
        li.textContent = item;
        inspectorStack.appendChild(li);
      });
    }

    if (inspectorDetails) {
      inspectorDetails.innerHTML = '';
      node.details.forEach((line) => {
        const li = document.createElement('li');
        li.textContent = line;
        inspectorDetails.appendChild(li);
      });
    }

    renderArchWires();
  }

  const archInspector = document.getElementById('arch-inspector');

  if (archNodeBtns.length > 0) {
    archNodeBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        selectArchNode(btn.dataset.node);
        // On narrow stacked viewports, bring the updated inspector cleanly into view
        if (window.innerWidth <= 860 && archInspector) {
          archInspector.scrollIntoView({
            behavior: prefersReducedMotion ? 'auto' : 'smooth',
            block: 'start'
          });
        }
      });
    });

    if (inspectorPrev) {
      inspectorPrev.addEventListener('click', () => {
        const idx = ARCH_NODES.findIndex((n) => n.id === activeNodeId);
        const prevIdx = (idx - 1 + ARCH_NODES.length) % ARCH_NODES.length;
        selectArchNode(ARCH_NODES[prevIdx].id);
      });
    }

    if (inspectorNext) {
      inspectorNext.addEventListener('click', () => {
        const idx = ARCH_NODES.findIndex((n) => n.id === activeNodeId);
        const nextIdx = (idx + 1) % ARCH_NODES.length;
        selectArchNode(ARCH_NODES[nextIdx].id);
      });
    }

    selectArchNode('appbackend');

    let resizeRaf = null;
    const scheduleRedraw = () => {
      if (resizeRaf) cancelAnimationFrame(resizeRaf);
      resizeRaf = requestAnimationFrame(renderArchWires);
    };

    window.addEventListener('resize', scheduleRedraw);
    window.addEventListener('load', scheduleRedraw);
    if (typeof ResizeObserver !== 'undefined' && archCanvas) {
      const ro = new ResizeObserver(scheduleRedraw);
      ro.observe(archCanvas);
    }
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(scheduleRedraw);
    }
  }

  /* ------------------------------------------------------------------------
     4. Filterable Selected Projects Grid
     ------------------------------------------------------------------------ */
  const filterBtns = Array.from(document.querySelectorAll('.filter-btn'));
  const projectCards = Array.from(document.querySelectorAll('.project-card'));
  const filterStatus = document.getElementById('filter-status');

  function applyProjectFilter(filter) {
    let shown = 0;
    projectCards.forEach((card) => {
      const cats = (card.dataset.categories || '').split(/\s+/);
      const match = filter === 'all' || cats.includes(filter);
      card.hidden = !match;
      if (match) {
        shown += 1;
        card.classList.add('is-visible');
      }
    });

    filterBtns.forEach((btn) => {
      const active = btn.dataset.filter === filter;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });

    if (filterStatus) {
      filterStatus.textContent = `Showing ${shown} of ${projectCards.length} projects`;
    }
  }

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => applyProjectFilter(btn.dataset.filter || 'all'));
  });

  /* ------------------------------------------------------------------------
     5. Copy Email + Toast Notification
     ------------------------------------------------------------------------ */
  const toast = document.getElementById('toast');
  const toastMessage = document.getElementById('toast-message');
  let toastTimer = null;

  function showToast(msg) {
    if (!toast || !toastMessage) return;
    toastMessage.textContent = msg;
    toast.classList.add('is-visible');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove('is-visible');
    }, 2800);
  }

  function fallbackCopyText(text) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    if (!ok) {
      throw new Error('Copy command failed');
    }
  }

  async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        return;
      } catch (e) {
        /* fall through to legacy execCommand fallback */
      }
    }
    fallbackCopyText(text);
  }

  document.querySelectorAll('.copy-email-trigger').forEach((btn) => {
    const labelEl = btn.querySelector('.copy-label');
    const originalText = labelEl ? labelEl.textContent : 'Copy Email';

    btn.addEventListener('click', async () => {
      const email = btn.dataset.email || 'devashishpillay777@gmail.com';
      try {
        await copyText(email);
        showToast(`Copied ${email}`);
        if (labelEl) {
          labelEl.textContent = 'Copied!';
          setTimeout(() => {
            labelEl.textContent = originalText;
          }, 2000);
        }
      } catch (e) {
        showToast(`Email: ${email}`);
      }
    });
  });

  /* ------------------------------------------------------------------------
     6. Scroll Reveal & Active Nav Link Highlighting
     ------------------------------------------------------------------------ */
  const revealEls = Array.from(document.querySelectorAll('.reveal'));

  if (prefersReducedMotion || typeof IntersectionObserver === 'undefined') {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
    );

    revealEls.forEach((el) => revealObserver.observe(el));
  }

  const navLinks = Array.from(document.querySelectorAll('.primary-nav a'));
  const observedSections = navLinks
    .map((a) => document.querySelector(a.getAttribute('href')))
    .filter(Boolean);

  if (observedSections.length > 0 && typeof IntersectionObserver !== 'undefined') {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = `#${entry.target.id}`;
          navLinks.forEach((link) => {
            link.classList.toggle('is-active', link.getAttribute('href') === id);
          });
        });
      },
      { rootMargin: '-32% 0px -56% 0px', threshold: 0 }
    );

    observedSections.forEach((sec) => sectionObserver.observe(sec));
  }
})();
