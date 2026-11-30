import {
  AISkillMappingResult,
  CompetencyMappingItem,
  TradeName,
  UserRole,
} from '@/types';
import { MOCK_QUALIFICATION_PACKS } from '@/data/mockQualifications';

/**
 * Modular AI Service Layer
 * ------------------------
 * Currently runs deterministic frontend NLP/keyword simulation for the SIH26242 prototype.
 * Designed so each function can be swapped to call a Python FastAPI + NLP/LLM backend endpoint
 * (e.g., POST /api/v1/ai/skill-mapping, POST /api/v1/ai/assistant) without changing UI components.
 */

interface SkillPattern {
  keywords: string[];
  extractedSkill: string;
  matchedCompetency: string;
  qualificationReference: string;
  baseConfidence: number;
  rationale: string;
}

const TRADE_SKILL_PATTERNS: Record<TradeName, SkillPattern[]> = {
  Electrician: [
    {
      keywords: ['wiring', 'house wiring', 'conduit', 'cable', 'wire'],
      extractedSkill: 'Electrical wiring',
      matchedCompetency: 'Residential Conduit & Single-Phase House Wiring',
      qualificationReference: 'DEMO-COMP-ELE-01',
      baseConfidence: 95,
      rationale: 'Identified residential/commercial wiring keywords and conductor installation context.',
    },
    {
      keywords: ['mcb', 'rccb', 'distribution', 'db', 'breaker', 'fuse'],
      extractedSkill: 'MCB installation',
      matchedCompetency: 'MCB, RCCB & Distribution Board Setup',
      qualificationReference: 'DEMO-COMP-ELE-02',
      baseConfidence: 93,
      rationale: 'Matched protective switchgear and MCB installation experience.',
    },
    {
      keywords: ['switchboard', 'switch', 'socket', 'panel', 'board'],
      extractedSkill: 'Switchboard maintenance',
      matchedCompetency: 'Switchboard Assembly, Repair & Load Balancing',
      qualificationReference: 'DEMO-COMP-ELE-03',
      baseConfidence: 90,
      rationale: 'Detected switchboard assembly, repair, and load connection tasks.',
    },
    {
      keywords: ['fault', 'troubleshoot', 'diagnos', 'repair', 'multimeter', 'maintenance', 'short circuit'],
      extractedSkill: 'Fault diagnosis',
      matchedCompetency: 'Electrical Fault Identification & Multimeter Testing',
      qualificationReference: 'DEMO-COMP-ELE-04',
      baseConfidence: 88,
      rationale: 'Recognised diagnostic, repair, and electrical maintenance experience.',
    },
    {
      keywords: ['safety', 'earthing', 'ground', 'ppe', 'insulat', 'loto'],
      extractedSkill: 'Electrical safety',
      matchedCompetency: 'Electrical Safety, Earthing & PPE Compliance',
      qualificationReference: 'DEMO-COMP-ELE-05',
      baseConfidence: 84,
      rationale: 'Matched safety practice or inferred core trade safety requirement.',
    },
  ],
  Plumber: [
    {
      keywords: ['pipe', 'cpvc', 'upvc', 'pvc', 'gi', 'fitting'],
      extractedSkill: 'Pipe fitting & joining',
      matchedCompetency: 'Pipe Measurement, Cutting & Solvent Joining',
      qualificationReference: 'DEMO-COMP-PLM-01',
      baseConfidence: 92,
      rationale: 'Matched pipe material and solvent/threaded joining experience.',
    },
    {
      keywords: ['toilet', 'washbasin', 'tap', 'sanitary', 'bathroom', 'fixture', 'tank'],
      extractedSkill: 'Sanitary fixture installation',
      matchedCompetency: 'Sanitary Fixture & Valve Installation',
      qualificationReference: 'DEMO-COMP-PLM-02',
      baseConfidence: 88,
      rationale: 'Identified bathroom fixture and overhead tank installation keywords.',
    },
    {
      keywords: ['leak', 'seepage', 'pressure', 'repair', 'drain'],
      extractedSkill: 'Leak detection & repair',
      matchedCompetency: 'Leak Detection & Pressure Testing',
      qualificationReference: 'DEMO-COMP-PLM-03',
      baseConfidence: 85,
      rationale: 'Matched leak troubleshooting and line repair tasks.',
    },
  ],
  Carpenter: [
    {
      keywords: ['wood', 'timber', 'door', 'window', 'frame', 'furniture', 'ply'],
      extractedSkill: 'Joinery & frame fabrication',
      matchedCompetency: 'Timber Measurement, Cutting & Joinery',
      qualificationReference: 'DEMO-COMP-CRP-01',
      baseConfidence: 89,
      rationale: 'Matched woodworking, framing, and furniture assembly terminology.',
    },
  ],
  Welder: [
    {
      keywords: ['arc', 'smaw', 'mig', 'tig', 'weld', 'steel', 'truss', 'gate'],
      extractedSkill: 'Arc welding (SMAW)',
      matchedCompetency: 'Shielded Metal Arc Welding (SMAW)',
      qualificationReference: 'DEMO-COMP-WLD-02',
      baseConfidence: 90,
      rationale: 'Identified structural welding and fabrication workflows.',
    },
    {
      keywords: ['grinder', 'bevel', 'cut', 'prepare', 'electrode'],
      extractedSkill: 'Joint preparation & grinding',
      matchedCompetency: 'Edge Preparation & Electrode Selection',
      qualificationReference: 'DEMO-COMP-WLD-01',
      baseConfidence: 85,
      rationale: 'Matched metal edge preparation and grinding tool experience.',
    },
  ],
  Tailor: [
    {
      keywords: ['measure', 'pattern', 'draft', 'cut', 'blouse', 'kurta', 'shirt'],
      extractedSkill: 'Pattern drafting & cutting',
      matchedCompetency: 'Precision Measurement & Pattern Drafting',
      qualificationReference: 'DEMO-COMP-TLR-01',
      baseConfidence: 93,
      rationale: 'Matched custom garment measurement and pattern drafting tasks.',
    },
    {
      keywords: ['stitch', 'sewing', 'overlock', 'lockstitch', 'alter', 'seam'],
      extractedSkill: 'Industrial stitching & alteration',
      matchedCompetency: 'Sewing Machine Operation & Seam Finishing',
      qualificationReference: 'DEMO-COMP-TLR-02',
      baseConfidence: 91,
      rationale: 'Matched industrial machine operation and seam finishing.',
    },
  ],
  Mason: [
    {
      keywords: ['brick', 'block', 'wall', 'plaster', 'mortar', 'concrete', 'cement'],
      extractedSkill: 'Brickwork & wall plastering',
      matchedCompetency: 'Brick Alignment & Wall Plastering',
      qualificationReference: 'DEMO-COMP-MSN-01',
      baseConfidence: 89,
      rationale: 'Matched structural masonry, mortar mixing, and plastering experience.',
    },
  ],
  'Automotive Technician': [
    {
      keywords: ['service', 'oil', 'filter', 'engine', 'periodic', 'tune'],
      extractedSkill: 'Periodic vehicle servicing',
      matchedCompetency: 'Periodic Preventive Maintenance',
      qualificationReference: 'DEMO-COMP-AUT-01',
      baseConfidence: 90,
      rationale: 'Matched engine maintenance and fluid service tasks.',
    },
    {
      keywords: ['brake', 'clutch', 'battery', 'obd', 'start', 'electrical'],
      extractedSkill: 'Brake, clutch & battery diagnostics',
      matchedCompetency: 'Brake, Suspension & Battery Diagnostics',
      qualificationReference: 'DEMO-COMP-AUT-02',
      baseConfidence: 87,
      rationale: 'Matched mechanical wear and electrical troubleshooting tasks.',
    },
  ],
};

export async function analyseWorkerExperience(params: {
  workerId: string;
  narrative: string;
  trade: TradeName;
  yearsOfExperience: number;
  toolsUsed: string[];
}): Promise<AISkillMappingResult> {
  // Simulate async NLP processing latency
  await new Promise((resolve) => setTimeout(resolve, 1400));

  const text = `${params.narrative} ${params.toolsUsed.join(' ')}`.toLowerCase();
  const patterns = TRADE_SKILL_PATTERNS[params.trade] || TRADE_SKILL_PATTERNS.Electrician;
  const qp = MOCK_QUALIFICATION_PACKS.find((q) => q.trade === params.trade) || MOCK_QUALIFICATION_PACKS[0];

  const mappings: CompetencyMappingItem[] = [];
  const extractedSkills: string[] = [];

  patterns.forEach((pattern, index) => {
    const matchedKeywords = pattern.keywords.filter((kw) => text.includes(kw));
    if (matchedKeywords.length > 0 || index === patterns.length - 1) {
      const expBonus = Math.min(4, Math.floor(params.yearsOfExperience / 3));
      const confidence = Math.min(
        97,
        matchedKeywords.length > 0
          ? pattern.baseConfidence + expBonus - (matchedKeywords.length === 1 ? 2 : 0)
          : Math.max(68, pattern.baseConfidence - 12)
      );
      extractedSkills.push(pattern.extractedSkill);
      mappings.push({
        id: `ai-map-${Date.now()}-${index}`,
        extractedSkill: pattern.extractedSkill,
        matchedCompetency: pattern.matchedCompetency,
        qualificationReference: pattern.qualificationReference,
        matchConfidence: confidence,
        status: confidence >= 80 ? 'Matched' : 'Partial Match',
        rationale:
          matchedKeywords.length > 0
            ? `${pattern.rationale} (Keywords detected: ${matchedKeywords.join(', ')})`
            : `${pattern.rationale} (Recommended baseline competency for ${params.trade})`,
      });
    }
  });

  // Fallback if narrative was very brief
  if (mappings.length === 0) {
    patterns.slice(0, 3).forEach((pattern, idx) => {
      extractedSkills.push(pattern.extractedSkill);
      mappings.push({
        id: `ai-map-fallback-${idx}`,
        extractedSkill: pattern.extractedSkill,
        matchedCompetency: pattern.matchedCompetency,
        qualificationReference: pattern.qualificationReference,
        matchConfidence: 72,
        status: 'Partial Match',
        rationale: 'Baseline trade competency suggested; please enrich experience narrative for higher accuracy.',
      });
    });
  }

  const avgConfidence = Math.round(
    mappings.reduce((sum, m) => sum + m.matchConfidence, 0) / mappings.length
  );

  const missingCompetencies =
    params.trade === 'Electrician'
      ? [
          {
            name: 'Three-Phase Industrial Motor Starter Wiring (Star-Delta)',
            recommendation: 'Add 3-phase starter experience or upload panel wiring photos if applicable.',
          },
          {
            name: 'Formal LOTO (Lockout-Tagout) Documentation Log',
            recommendation: 'Review standard isolation tagging steps before practical assessment.',
          },
        ]
      : [
          {
            name: `Standardized Safety & Documentation Protocol (${params.trade})`,
            recommendation: 'Upload PPE/safety practice photos or demonstrate safety checklist during assessment.',
          },
        ];

  return {
    workerId: params.workerId,
    analysedAt: new Date().toISOString(),
    extractedSkills,
    suggestedTrade: params.trade,
    suggestedNsqfLevel: qp.nsqfLevel,
    qualificationPackRef: `${qp.demoCode} (Demonstration Reference)`,
    qualificationTitle: qp.title,
    overallConfidence: avgConfidence,
    mappings,
    missingCompetencies,
    confirmed: false,
  };
}

export interface AssistantReply {
  answer: string;
  disclaimer?: string;
  suggestedFollowUps: string[];
}

export async function getAssistantResponse(params: {
  prompt: string;
  role: UserRole;
  contextRoute: string;
  workerTrade?: TradeName;
}): Promise<AssistantReply> {
  await new Promise((resolve) => setTimeout(resolve, 600));
  const q = params.prompt.toLowerCase();

  if (q.includes('qualification') || q.includes('nsqf') || q.includes('qp')) {
    return {
      answer: `In SkillSet AI, Qualification Packs (such as DEMO-QP-ELE-01 for Electrician) group practical industry competencies under a Demonstration NSQF Reference Level (e.g., Level 3 or Level 4). They help standardise what a worker with informal experience should demonstrate during practical evaluation.`,
      disclaimer:
        'Note: Qualification codes shown in this prototype are demonstration references only and do not represent official NCVET/NSDC issued certificates.',
      suggestedFollowUps: [
        'Explain missing competencies',
        'How is practical assessment scored?',
      ],
    };
  }

  if (q.includes('describe') || q.includes('experience') || q.includes('write') || q.includes('narrative')) {
    return {
      answer: `To get the best AI skill mapping results, mention 4 things in plain words:\n1. Total years & type of sites (residential, commercial, workshop)\n2. Specific tasks you perform independently (e.g., house wiring, MCB setup, fault finding)\n3. Tools/instruments you operate (e.g., multimeter, clamp meter, insulated pliers)\n4. Safety practices you follow (e.g., earthing checks, PPE, main isolation).`,
      suggestedFollowUps: [
        'Give me a sample Electrician description',
        'What evidence files should I upload?',
      ],
    };
  }

  if (q.includes('sample') && q.includes('electrician')) {
    return {
      answer: `Sample phrasing you can adapt:\n"I have worked as an electrician for 10 years across residential and small commercial sites. I independently install concealed house wiring, assemble 8-way MCB distribution boards, repair switchboards, test circuits with a digital multimeter, and perform earthing checks using insulated tools."`,
      suggestedFollowUps: [
        'Explain missing competencies',
        'What evidence files should I upload?',
      ],
    };
  }

  if (q.includes('missing') || q.includes('gap')) {
    return {
      answer: `Missing competencies indicate areas in the target qualification reference that were not clearly mentioned in your experience narrative or evidence yet. They are not automatic failures — you can either add supporting details/evidence if you already know the skill, or treat them as upskilling targets.`,
      suggestedFollowUps: [
        'How is practical assessment scored?',
        'What evidence files should I upload?',
      ],
    };
  }

  if (q.includes('rubric') || q.includes('score') || q.includes('evaluat') || q.includes('override') || params.role === 'assessor') {
    return {
      answer: `Evaluations use a standardised 0–4 Competency Rubric:\n• 0 = Not Demonstrated\n• 1 = Beginner (requires close supervision)\n• 2 = Developing (partial execution)\n• 3 = Competent (meets industry standard independently)\n• 4 = Highly Competent (exemplary speed, accuracy & safety)\n\nAI score suggestions are advisory only. As an assessor, you can override any AI suggestion by choosing your own score and entering a brief justification.`,
      disclaimer:
        'Final scoring authority always remains with the human accredited assessor.',
      suggestedFollowUps: [
        'When should I request additional evidence?',
        'Explain qualification levels',
      ],
    };
  }

  if (q.includes('evidence') || q.includes('upload') || q.includes('photo')) {
    return {
      answer: `Recommended evidence includes:\n• Practical Work: clear photos of completed wiring, panels, welds, or pipe joints\n• Tools Used: photo of your personal toolkit and testing instruments\n• Experience Proof: employer attestation letter or contractor reference (PDF)\n• Safety Practices: photos showing PPE, insulated gloves, or earthing tests.`,
      suggestedFollowUps: [
        'Help me describe my experience',
        'How is practical assessment scored?',
      ],
    };
  }

  return {
    answer: `I am SkillSet AI Assistant (${params.role.toUpperCase()} helper). I can help explain qualification references, improve experience descriptions, clarify missing competencies, or guide you through the 0–4 practical evaluation rubric.`,
    disclaimer:
      'Prototype notice: Responses use structured demonstration guidance designed for future FastAPI LLM integration.',
    suggestedFollowUps: [
      'Help me describe my experience',
      'Explain a qualification reference',
      'How is practical assessment scored?',
    ],
  };
}
