/**
 * ============================================================================
 * SLEEPYKOALA STUDIO — VISITOR COMMAND PARSER (LAPIS 2)
 * 
 * Strict command parser for visitor interaction console.
 * Handles /bangunkan, /kopi, /pizza, /lembur, /pesta, and /tanya.
 * ============================================================================
 */

import {
  ProjectCrewMember3D,
  VisitorCommandFeedback,
  StudioActivityLog,
} from '../../../types/virtualOffice3D';
import {
  getLocalizedWakeUpReactions,
  getLocalizedCoffeeReactions,
} from '../../../data/virtualOfficeDialogueBank';

export interface ChoreographyTrigger {
  type: 'PIZZA_DELIVERY' | 'COFFEE_DELIVERY' | 'WAKE_STARTLE' | 'LEMBUR_RETURN' | 'PARTY';
  targetCrewId?: string;
  targetProjectId?: string | null;
}

export interface CommandParseResult {
  feedback: VisitorCommandFeedback;
  updatedCrew: ProjectCrewMember3D[];
  activityLog?: StudioActivityLog;
  visualEffect?: 'WAKE_EXCLAMATION' | 'COFFEE_FLOAT' | 'PIZZA_APPEAR' | 'CRUNCH_LIGHT' | 'CONFETTI_BURST';
  choreographyTrigger?: ChoreographyTrigger;
}

/**
 * Execute a command input string on the crew state.
 */
export function executeVisitorCommand(
  rawInput: string,
  crewList: ProjectCrewMember3D[],
  focusedRoomProjectId?: string | null,
  lang: 'id' | 'en' = 'id'
): CommandParseResult {
  const cleanInput = rawInput.trim().toLowerCase();
  const isEn = lang === 'en';
  const now = Date.now();
  const timestamp = new Date().toLocaleTimeString(isEn ? 'en-US' : 'id-ID', {
    hour: '2-digit',
    minute: '2-digit',
  });
  const wakeReactions = getLocalizedWakeUpReactions(lang);
  const coffeeReactions = getLocalizedCoffeeReactions(lang);

  // Clone crew list to avoid unwanted direct mutation
  const updatedCrew = crewList.map((c) => ({ ...c }));

  // Helper to find candidate crew (prioritizes focused room if active)
  const candidateCrew = focusedRoomProjectId
    ? updatedCrew.filter((c) => c.projectId === focusedRoomProjectId)
    : updatedCrew;

  // 1. /bangunkan or /wake
  if (
    cleanInput.startsWith('/bangun') ||
    cleanInput.startsWith('bangun') ||
    cleanInput.startsWith('/tepuk') ||
    cleanInput.startsWith('tepuk') ||
    cleanInput.startsWith('/wake') ||
    cleanInput === 'wake'
  ) {
    let target = candidateCrew.find((c) => c.isSleeping || c.currentState === 'SLEEPING');
    if (!target) {
      target = candidateCrew[Math.floor(Math.random() * candidateCrew.length)] || updatedCrew[0];
    }

    if (target) {
      target.isSleeping = false;
      target.currentState = 'WORKING_AT_DESK';
      target.startleUntil = now + 2200;
      const reaction = wakeReactions[Math.floor(Math.random() * wakeReactions.length)];
      target.currentActivityLog = isEn
        ? 'Startled awake and jumped right back into coding!'
        : 'Terbangun kaget dan kembali mengetik kode!';
      target.activeChatBubble = {
        id: `bubble_${now}`,
        speakerId: target.id,
        speakerName: target.name,
        text: reaction,
        type: 'action',
        createdAt: now,
        durationMs: 4500,
        worldPos: [...target.currentPos],
      };

      const feedback: VisitorCommandFeedback = {
        success: true,
        command: rawInput,
        message: isEn
          ? `You tapped ${target.name}'s shoulder! They snapped awake and went right back to work.`
          : `Kamu menepuk ${target.name}! Ia melonjak kaget dan langsung kembali bekerja.`,
        targetCrewName: target.name,
        actionType: 'WAKE_UP',
        timestamp,
      };

      return {
        feedback,
        updatedCrew,
        visualEffect: 'WAKE_EXCLAMATION',
        choreographyTrigger: {
          type: 'WAKE_STARTLE',
          targetCrewId: target.id,
          targetProjectId: target.projectId,
        },
        activityLog: {
          id: `log_${now}`,
          timestamp,
          projectId: target.projectId,
          projectName: target.projectName,
          crewName: target.name,
          message: isEn
            ? `[Visitor] Tapped ${target.name}'s shoulder — immediately resumed work.`
            : `[Interaksi Pengunjung] Menepuk pundak ${target.name} — langsung kembali bekerja.`,
          type: 'command',
        },
      };
    }
  }

  // 2. /kopi or /coffee
  if (
    cleanInput.startsWith('/kopi') ||
    cleanInput.startsWith('kopi') ||
    cleanInput.startsWith('/coffee') ||
    cleanInput === 'coffee' ||
    cleanInput.includes('traktir') ||
    cleanInput.includes('espresso')
  ) {
    const target = candidateCrew[Math.floor(Math.random() * candidateCrew.length)] || updatedCrew[0];
    if (target) {
      target.speedBuffUntil = now + 20000;
      const reaction = coffeeReactions[Math.floor(Math.random() * coffeeReactions.length)];
      target.currentActivityLog = isEn ? 'Enjoying hot espresso (+50% SPD)' : 'Menikmati kopi hangat (+50% SPD)';
      target.activeChatBubble = {
        id: `bubble_${now}`,
        speakerId: target.id,
        speakerName: target.name,
        text: reaction,
        type: 'speech',
        createdAt: now,
        durationMs: 5000,
        worldPos: [...target.currentPos],
      };

      return {
        feedback: {
          success: true,
          command: rawInput,
          message: isEn
            ? `You sent hot coffee to ${target.name}! Work velocity surged sharply.`
            : `Kamu mentraktir kopi hangat untuk ${target.name}! Kecepatan kerjanya melonjak tajam.`,
          targetCrewName: target.name,
          actionType: 'SERVE_COFFEE',
          timestamp,
        },
        updatedCrew,
        visualEffect: 'COFFEE_FLOAT',
        choreographyTrigger: {
          type: 'COFFEE_DELIVERY',
          targetCrewId: target.id,
          targetProjectId: target.projectId,
        },
        activityLog: {
          id: `log_${now}`,
          timestamp,
          projectId: target.projectId,
          projectName: target.projectName,
          crewName: target.name,
          message: isEn
            ? `[Visitor] Served hot espresso to ${target.name} (+50% SPD).`
            : `[Interaksi Pengunjung] Mentraktir kopi hangat ke ${target.name} (+50% SPD).`,
          type: 'command',
        },
      };
    }
  }

  // 3. /pizza or snack
  if (cleanInput.startsWith('/pizza') || cleanInput.startsWith('pizza') || cleanInput.includes('snack')) {
    const nonWorking = candidateCrew.filter((c) => c.currentState !== 'WORKING_AT_DESK');
    const diners = nonWorking.length > 0 ? nonWorking.slice(0, 2) : candidateCrew.slice(0, 2);

    diners.forEach((d) => {
      d.currentState = 'AT_LOUNGE';
      d.currentActivityLog = isEn
        ? 'Sharing fresh pizza with teammates in the Collaboration Lounge'
        : 'Makan pizza bersama rekan di Collaboration Lounge';
      d.activeChatBubble = {
        id: `bubble_${now}_${d.id}`,
        speakerId: d.id,
        speakerName: d.name,
        text: isEn
          ? '🍕 Awesome! Fresh pizza treat in the Lounge! Thank you kindly!'
          : '🍕 Asyik ada traktiran pizza di lounge! Terima kasih pengunjung baik hati!',
        type: 'speech',
        createdAt: now,
        durationMs: 5000,
        worldPos: [...d.currentPos],
      };
    });

    return {
      feedback: {
        success: true,
        command: rawInput,
        message: isEn
          ? 'A delicious pizza arrived at the Collaboration Lounge! Crew gathered around for snacks.'
          : 'Seloyang pizza lezat telah tiba di Collaboration Lounge! Kru berkumpul menikmati snack.',
        actionType: 'ORDER_PIZZA',
        timestamp,
      },
      updatedCrew,
      visualEffect: 'PIZZA_APPEAR',
      choreographyTrigger: {
        type: 'PIZZA_DELIVERY',
        targetCrewId: diners[0]?.id,
        targetProjectId: focusedRoomProjectId || null,
      },
      activityLog: {
        id: `log_${now}`,
        timestamp,
        crewName: isEn ? 'Studio Team' : 'Tim Studio',
        message: isEn
          ? '[Visitor] Ordered fresh pizza delivery to Collaboration Lounge.'
          : '[Interaksi Pengunjung] Mengirim seloyang pizza ke Collaboration Lounge.',
        type: 'command',
      },
    };
  }

  // 4. /lembur or /crunch
  if (
    cleanInput.startsWith('/lembur') ||
    cleanInput.startsWith('lembur') ||
    cleanInput.includes('crunch') ||
    cleanInput.includes('overtime')
  ) {
    candidateCrew.forEach((c) => {
      c.currentState = 'WORKING_AT_DESK';
      c.isSleeping = false;
      c.currentActivityLog = isEn
        ? 'High-focus crunch mode: shipping release sprint!'
        : 'Mode lembur fokus tinggi: sprint fitur rilis!';
    });

    const lead = candidateCrew[0] || updatedCrew[0];
    if (lead) {
      lead.activeChatBubble = {
        id: `bubble_${now}`,
        speakerId: lead.id,
        speakerName: lead.name,
        text: isEn
          ? '⚡ Crunch mode enabled! Whole team locked in to ship the milestone!'
          : '⚡ Mode lembur aktif! Seluruh kru fokus menuntaskan target milestone!',
        type: 'action',
        createdAt: now,
        durationMs: 4000,
        worldPos: [...lead.currentPos],
      };
    }

    return {
      feedback: {
        success: true,
        command: rawInput,
        message: isEn
          ? 'Crunch Mode activated! Studio monitors glow bright and all crew lock in 100%.'
          : 'Mode Lembur diaktifkan! Semua monitor berpendar biru dan kru fokus 100%.',
        actionType: 'CRUNCH_MODE',
        timestamp,
      },
      updatedCrew,
      visualEffect: 'CRUNCH_LIGHT',
      choreographyTrigger: {
        type: 'LEMBUR_RETURN',
        targetProjectId: focusedRoomProjectId || null,
      },
      activityLog: {
        id: `log_${now}`,
        timestamp,
        crewName: isEn ? 'Project Team' : 'Tim Proyek',
        message: isEn
          ? '[Visitor] Crunch focus mode activated for the crew.'
          : '[Interaksi Pengunjung] Mode lembur aktif untuk tim.',
        type: 'command',
      },
    };
  }

  // 5. /pesta or /party
  if (
    cleanInput.startsWith('/pesta') ||
    cleanInput.startsWith('pesta') ||
    cleanInput.startsWith('/party') ||
    cleanInput.includes('celebrate') ||
    cleanInput.includes('rilis')
  ) {
    candidateCrew.forEach((c) => {
      c.currentState = 'CELEBRATING';
      c.currentActivityLog = isEn ? 'Celebrating product release readiness!' : 'Merayakan kesiapan rilis produk!';
    });

    const celebrator = candidateCrew[0] || updatedCrew[0];
    if (celebrator) {
      celebrator.activeChatBubble = {
        id: `bubble_${now}`,
        speakerId: celebrator.id,
        speakerName: celebrator.name,
        text: isEn
          ? '🎉 WOOHOO! Milestone complete and Google Play verification passed!'
          : '🎉 HOREE! Milestone tercapai dan pengujian Google Play tuntas!',
        type: 'action',
        createdAt: now,
        durationMs: 5000,
        worldPos: [...celebrator.currentPos],
      };
    }

    return {
      feedback: {
        success: true,
        command: rawInput,
        message: isEn
          ? 'Confetti popped! Crew are cheering to celebrate Google Play release readiness!'
          : 'Konfeti meledak! Kru merayakan kesiapan rilis Google Play dengan sorak sorai!',
        actionType: 'PARTY_CONFETTI',
        timestamp,
      },
      updatedCrew,
      visualEffect: 'CONFETTI_BURST',
      activityLog: {
        id: `log_${now}`,
        timestamp,
        crewName: isEn ? 'Studio Team' : 'Tim Studio',
        message: isEn
          ? '[Visitor] Launched release celebration confetti!'
          : '[Interaksi Pengunjung] Meledakkan konfeti pesta perayaan rilis!',
        type: 'command',
      },
    };
  }

  // 6. /tanya or /status
  if (
    cleanInput.startsWith('/tanya') ||
    cleanInput.startsWith('tanya') ||
    cleanInput.includes('status') ||
    cleanInput.startsWith('/info')
  ) {
    const target = candidateCrew[Math.floor(Math.random() * candidateCrew.length)] || updatedCrew[0];
    if (target) {
      target.activeChatBubble = {
        id: `bubble_${now}`,
        speakerId: target.id,
        speakerName: target.name,
        text: isEn
          ? `💬 Hi! On ${target.projectName}, right now I am: ${target.currentActivityLog}.`
          : `💬 Halo! Di proyek ${target.projectName}, saat ini aku sedang: ${target.currentActivityLog}.`,
        type: 'speech',
        createdAt: now,
        durationMs: 6000,
        worldPos: [...target.currentPos],
      };

      return {
        feedback: {
          success: true,
          command: rawInput,
          message: isEn
            ? `${target.name} replied: "Right now I am: ${target.currentActivityLog}."`
            : `${target.name} menjawab: "Saat ini aku sedang: ${target.currentActivityLog}."`,
          targetCrewName: target.name,
          actionType: 'QUERY_STATUS',
          timestamp,
        },
        updatedCrew,
        activityLog: {
          id: `log_${now}`,
          timestamp,
          projectId: target.projectId,
          projectName: target.projectName,
          crewName: target.name,
          message: isEn
            ? `[Visitor] Asked status from ${target.name} (${target.projectName}).`
            : `[Tanya Pengunjung] Menanyakan status ${target.name} (${target.projectName}).`,
          type: 'dialogue',
        },
      };
    }
  }

  // Unknown command fallback
  return {
    feedback: {
      success: false,
      command: rawInput,
      message: isEn
        ? `Command "${rawInput}" was not recognized. Try /wake, /coffee, /pizza, /crunch, or /party.`
        : `Perintah "${rawInput}" tidak dikenali. Ketik /bangunkan, /kopi, /pizza, /lembur, atau /pesta.`,
      actionType: 'QUERY_STATUS',
      timestamp,
    },
    updatedCrew,
  };
}
