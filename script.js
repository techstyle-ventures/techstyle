/* ==========================================================================
   TechStyle Ventures — Agentic AI Solutions
   Interactive Logic: Telemetry, Modal, Form Handling
   ========================================================================== */

'use strict';

document.addEventListener('DOMContentLoaded', () => {

  /* ---------- 1. MULTI-AGENT COORDINATION TELEMETRY SIMULATION ---------- */
  (function initAgentTelemetry() {
    const logStream = document.getElementById('log-stream');
    const telemetryTime = document.getElementById('telemetry-time');
    const taskOps = document.getElementById('task-ops');
    const taskRag = document.getElementById('task-rag');
    const taskVoice = document.getElementById('task-voice');

    const nodeOrchestrator = document.getElementById('node-orchestrator');
    const nodeOps = document.getElementById('node-ops');
    const nodeRag = document.getElementById('node-rag');
    const nodeVoice = document.getElementById('node-voice');

    if (!logStream) return;

    const events = [
      {
        tag: 'TASK DECOMPOSE',
        msg: 'Orchestrator parsed patient rescheduling request; assigned to Operations & Voice agents.',
        ops: 'Syncing EHR Calendar',
        rag: 'Policy verification complete',
        voice: 'Drafting WhatsApp notification',
        activeNode: nodeOrchestrator
      },
      {
        tag: 'CRM RECONCILE',
        msg: 'Operations Agent auto-resolved double-booking conflict across 2 regional clinic branches.',
        ops: 'Calendar state reconciled (0ms drift)',
        rag: 'Standby for query',
        voice: 'Awaiting patient approval',
        activeNode: nodeOps
      },
      {
        tag: 'RAG CITATION',
        msg: 'Knowledge Agent extracted insurance pre-authorization rules with source attribution.',
        ops: 'Holding slot reservation',
        rag: 'Retrieved 3 matching clauses',
        voice: 'Pre-auth payload formatted',
        activeNode: nodeRag
      },
      {
        tag: 'VOICE / WHATSAPP',
        msg: 'Conversational Agent conducted 2-turn SMS confirmation; patient confirmed 10:30 AM appointment.',
        ops: 'Database write committed',
        rag: 'Context session cached',
        voice: 'Session closed successfully',
        activeNode: nodeVoice
      },
      {
        tag: 'CONSENSUS AUDIT',
        msg: 'Multi-agent supervisor validated all steps. Audit log signed and dispatched to client dashboard.',
        ops: 'Idle — ready for next queue',
        rag: 'Index vector health: 100%',
        voice: 'Listening on webhooks',
        activeNode: nodeOrchestrator
      }
    ];

    let currentIdx = 0;

    function runTelemetryCycle() {
      currentIdx = (currentIdx + 1) % events.length;
      const ev = events[currentIdx];

      // Update log stream with smooth micro-fade
      logStream.style.opacity = '0';
      setTimeout(() => {
        logStream.innerHTML = `
          <span class="log-tag">${ev.tag}</span>
          <span class="log-msg">${ev.msg}</span>
        `;
        logStream.style.opacity = '1';
      }, 200);

      // Update node task labels
      if (taskOps) taskOps.textContent = ev.ops;
      if (taskRag) taskRag.textContent = ev.rag;
      if (taskVoice) taskVoice.textContent = ev.voice;

      // Update timestamp
      if (telemetryTime) {
        const now = new Date();
        telemetryTime.textContent = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      }

      // Briefly highlight the active node
      [nodeOrchestrator, nodeOps, nodeRag, nodeVoice].forEach(n => {
        if (n) n.style.borderColor = '';
      });
      if (ev.activeNode) {
        ev.activeNode.style.borderColor = 'var(--accent-main)';
      }
    }

    setInterval(runTelemetryCycle, 4200);
  })();

  /* ---------- 2. BOOKING MODAL LOGIC ---------- */
  (function initModal() {
    const modal = document.getElementById('booking-modal');
    const openBtns = document.querySelectorAll('.open-booking-btn');
    const closeBtn = document.querySelector('.close-modal-btn');
    const form = document.getElementById('modal-booking-form');

    if (!modal) return;

    function openModal() {
      modal.classList.add('active');
      modal.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      const firstInput = modal.querySelector('input');
      if (firstInput) firstInput.focus();
    }

    function closeModal() {
      modal.classList.remove('active');
      modal.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    }

    openBtns.forEach(btn => btn.addEventListener('click', openModal));

    if (closeBtn) closeBtn.addEventListener('click', closeModal);

    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal.classList.contains('active')) {
        closeModal();
      }
    });

    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const submitBtn = form.querySelector('button[type="submit"]');
        const origText = submitBtn.textContent;
        submitBtn.disabled = true;
        submitBtn.textContent = 'Scheduling...';

        setTimeout(() => {
          submitBtn.disabled = false;
          submitBtn.textContent = origText;
          closeModal();
          form.reset();
          showToast('Strategy session requested. Our principal team will reach out within 24 hours.');
        }, 1000);
      });
    }
  })();

  /* ---------- 3. CONTACT FORM SUBMISSION ---------- */
  (function initContactForm() {
    const form = document.getElementById('inquiry-form');
    if (!form) return;

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const submitBtn = form.querySelector('.submit-btn');
      const origHtml = submitBtn.innerHTML;

      submitBtn.disabled = true;
      submitBtn.innerHTML = '<span>Processing...</span>';

      setTimeout(() => {
        form.reset();
        submitBtn.disabled = false;
        submitBtn.innerHTML = origHtml;
        showToast('Inquiry received. Our systems engineering team will review and reply within 1 business day.');
      }, 1200);
    });
  })();

  /* ---------- 4. TOAST NOTIFICATION ---------- */
  function showToast(message) {
    const toast = document.getElementById('toast');
    if (!toast) return;

    toast.textContent = message;
    toast.classList.add('show');

    setTimeout(() => {
      toast.classList.remove('show');
    }, 4500);
  }

  /* ---------- 5. MOBILE NAVIGATION TOGGLE ---------- */
  (function initMobileNav() {
    const toggle = document.getElementById('mobile-toggle');
    const menu = document.getElementById('nav-menu');

    if (!toggle || !menu) return;

    toggle.addEventListener('click', () => {
      const isOpen = menu.classList.toggle('open');
      toggle.classList.toggle('open', isOpen);
      toggle.setAttribute('aria-expanded', isOpen);
    });

    // Close when link clicked
    menu.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        menu.classList.remove('open');
        toggle.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      });
    });
  })();

  /* ---------- 6. SMOOTH HEADER BORDER & ACTIVE LINK TRACKING ---------- */
  (function initHeaderScroll() {
    const header = document.getElementById('top-header');
    if (!header) return;

    window.addEventListener('scroll', () => {
      if (window.scrollY > 20) {
        header.style.boxShadow = '0 1px 10px rgba(0, 0, 0, 0.05)';
      } else {
        header.style.boxShadow = 'none';
      }
    }, { passive: true });
  })();

});
