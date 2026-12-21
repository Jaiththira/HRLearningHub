import {
  Course,
  HRAppState,
  QuizQuestion,
  SimulationScenario,
} from "@/types/hr";

export const COURSES: Course[] = [
  {
    id: "course-recruitment",
    title: "Modern Recruitment & Talent Acquisition",
    category: "Recruitment",
    level: "Beginner",
    duration: "2h 15m",
    instructor: "Elena Vance, SPHR",
    description:
      "Master structured interviewing, candidate pipeline management, employer branding, and unbiased hiring decisions.",
    accentColor: "#2563EB",
    lessons: [
      {
        id: "rec-1",
        title: "Writing Inclusive Job Descriptions",
        duration: "25m",
        summary: "Craft clear, competency-based job postings that attract diverse talent.",
        content: [
          "A strong job description focuses on measurable outcomes for the first 90 days rather than an exhaustive wishlist of years of experience.",
          "Separate must-have competencies from nice-to-have skills to avoid discouraging qualified underrepresented candidates.",
          "Use neutral, action-oriented language and include transparent compensation bands wherever possible.",
        ],
        keyTakeaways: [
          "Focus on 90-day outcomes and core competencies",
          "Distinguish required vs. preferred qualifications",
          "Include salary ranges to improve application conversion",
        ],
      },
      {
        id: "rec-2",
        title: "Structured Behavioral Interviewing",
        duration: "35m",
        summary: "Use standardized rubrics and STAR questions to reduce bias.",
        content: [
          "Structured interviews ask every candidate for the same role the same core questions and score responses against a predefined rubric.",
          "The STAR method (Situation, Task, Action, Result) helps interviewers probe for concrete past behavior rather than hypothetical answers.",
          "Calibrate interviewers before the loop begins so everyone agrees on what a 'Strong Hire' looks like.",
        ],
        keyTakeaways: [
          "Standardize questions per role",
          "Score answers on a 1–4 behavioral rubric",
          "Debrief with written evidence before group discussion",
        ],
      },
      {
        id: "rec-3",
        title: "Managing the Candidate Experience",
        duration: "30m",
        summary: "Keep candidates engaged with timely updates and clear timelines.",
        content: [
          "Candidate experience directly impacts offer acceptance rates and employer reputation.",
          "Set clear expectations at each stage: share interview prep guides, interviewer names, and exact timelines for feedback.",
          "Even when rejecting a candidate, provide respectful, timely communication.",
        ],
        keyTakeaways: [
          "Respond within 48 hours of each interview stage",
          "Share prep materials ahead of panel interviews",
          "Close the loop respectfully with every applicant",
        ],
      },
      {
        id: "rec-4",
        title: "Extending & Negotiating Offers",
        duration: "45m",
        summary: "Present compelling offers and handle compensation discussions professionally.",
        content: [
          "Walk candidates through total rewards—base salary, bonus, equity, benefits, and growth opportunities—before sending the written offer.",
          "Listen carefully to candidate priorities during negotiation; sometimes flexibility or sign-on bonuses bridge gaps.",
          "Ensure all verbal commitments are accurately reflected in the formal Offer Letter.",
        ],
        keyTakeaways: [
          "Present total compensation, not just base pay",
          "Document all agreed terms in writing",
          "Maintain internal equity across bands",
        ],
      },
    ],
  },
  {
    id: "course-onboarding",
    title: "Strategic Employee Onboarding",
    category: "Onboarding",
    level: "Beginner",
    duration: "1h 50m",
    instructor: "Marcus Sterling",
    description:
      "Design 30-60-90 day onboarding journeys that accelerate productivity and boost 1-year retention.",
    accentColor: "#0EA5E9",
    lessons: [
      {
        id: "onb-1",
        title: "Pre-boarding & Day One Readiness",
        duration: "25m",
        summary: "Eliminate Day 1 friction with IT, paperwork, and welcome kits.",
        content: [
          "Great onboarding starts the moment an offer is signed. Send welcome emails, complete background checks, and provision accounts before Day 1.",
          "Assign an onboarding buddy who is not the direct manager so the new hire has a safe space for everyday questions.",
        ],
        keyTakeaways: [
          "Complete IT & access setup 48 hours before start date",
          "Pair every new hire with a peer buddy",
          "Share a clear Day 1 schedule in advance",
        ],
      },
      {
        id: "onb-2",
        title: "30-60-90 Day Goal Setting",
        duration: "40m",
        summary: "Align new hires with team objectives through structured milestones.",
        content: [
          "Days 1–30 focus on learning systems, meeting stakeholders, and understanding team norms.",
          "Days 31–60 shift to contributing to projects with guided feedback.",
          "Days 61–90 emphasize independent ownership and delivering measurable impact.",
        ],
        keyTakeaways: [
          "Define clear 30, 60, and 90-day milestones",
          "Hold weekly 1:1 check-ins during the first month",
          "Gather 30-day onboarding feedback surveys",
        ],
      },
      {
        id: "onb-3",
        title: "Probation Review & Confirmation",
        duration: "45m",
        summary: "Conduct fair probation evaluations and issue confirmation letters.",
        content: [
          "A probation review should never contain surprises if ongoing feedback was given.",
          "Evaluate role competencies, cultural collaboration, and goal progress before issuing a formal Confirmation Letter.",
        ],
        keyTakeaways: [
          "Document feedback throughout probation",
          "Use objective criteria for confirmation",
          "Issue formal confirmation letters promptly",
        ],
      },
    ],
  },
  {
    id: "course-compliance",
    title: "HR Documentation & Workplace Compliance",
    category: "Compliance",
    level: "Intermediate",
    duration: "2h 30m",
    instructor: "Priya Nair, JD",
    description:
      "Understand essential employment letters, record-keeping standards, and compliant workplace policies.",
    accentColor: "#6366F1",
    lessons: [
      {
        id: "comp-1",
        title: "Offer vs. Appointment Letters",
        duration: "35m",
        summary: "Know the legal and operational differences between offer and appointment letters.",
        content: [
          "An Offer Letter outlines proposed employment terms—role, compensation, start date, and contingencies.",
          "An Appointment Letter is issued upon joining and formalizes terms, probation period, notice period, and company policies.",
        ],
        keyTakeaways: [
          "Offer letters precede joining; appointment letters formalize it",
          "Include clear contingencies (background checks, references)",
          "Store signed copies in employee personnel files",
        ],
      },
      {
        id: "comp-2",
        title: "Relieving & Experience Letters",
        duration: "40m",
        summary: "Issue accurate exit documentation during employee offboarding.",
        content: [
          "A Relieving Letter confirms that an employee's resignation has been accepted and they are relieved of duties after completing handover.",
          "An Experience Certificate summarizes tenure, designation, and responsibilities for future employers.",
        ],
        keyTakeaways: [
          "Verify clearance of company assets before relieving",
          "Ensure dates and titles match HRIS records",
          "Maintain a neutral, professional tone",
        ],
      },
      {
        id: "comp-3",
        title: "Confidentiality & Record Retention",
        duration: "35m",
        summary: "Protect sensitive employee PII and follow retention schedules.",
        content: [
          "Employee records contain sensitive personal, medical, and financial data that must be restricted on a need-to-know basis.",
          "Separate medical/accommodation records from general personnel files.",
        ],
        keyTakeaways: [
          "Limit access to personnel files",
          "Separate confidential medical records",
          "Audit document completeness annually",
        ],
      },
    ],
  },
  {
    id: "course-performance",
    title: "Performance Management & Coaching",
    category: "Performance",
    level: "Intermediate",
    duration: "2h 00m",
    instructor: "David Chen",
    description:
      "Run effective 1:1s, deliver constructive feedback, and manage performance improvement plans.",
    accentColor: "#0D9488",
    lessons: [
      {
        id: "perf-1",
        title: "Continuous Feedback Frameworks",
        duration: "35m",
        summary: "Use SBI (Situation-Behavior-Impact) for actionable feedback.",
        content: [
          "Annual reviews alone are too late to course-correct. Continuous feedback builds trust and clarity.",
          "The SBI model keeps feedback objective: describe the Situation, the observable Behavior, and its Impact.",
        ],
        keyTakeaways: [
          "Give feedback close to the event",
          "Focus on observable behavior, not personality",
          "Pair constructive feedback with clear next steps",
        ],
      },
      {
        id: "perf-2",
        title: "Navigating Performance Improvement Plans",
        duration: "45m",
        summary: "Structure fair, measurable PIPs with genuine support.",
        content: [
          "A PIP should be a structured opportunity to succeed, not a formality.",
          "Define specific, measurable goals, a clear timeline (typically 30–60 days), and weekly check-ins.",
        ],
        keyTakeaways: [
          "Set measurable 30–60 day targets",
          "Document weekly coaching check-ins",
          "Partner with HR before initiating a PIP",
        ],
      },
      {
        id: "perf-3",
        title: "Promotion Readiness & Calibration",
        duration: "40m",
        summary: "Evaluate promotion cases objectively across departments.",
        content: [
          "Promotions should be based on sustained performance at the next level, not just tenure.",
          "Calibration sessions help managers apply consistent standards across teams.",
        ],
        keyTakeaways: [
          "Require evidence of next-level impact",
          "Calibrate ratings across peer managers",
          "Communicate outcomes transparently",
        ],
      },
    ],
  },
  {
    id: "course-compensation",
    title: "Compensation, Benefits & Total Rewards",
    category: "Compensation",
    level: "Advanced",
    duration: "1h 45m",
    instructor: "Elena Vance, SPHR",
    description:
      "Design fair pay bands, conduct pay equity audits, and communicate total rewards.",
    accentColor: "#D97706",
    lessons: [
      {
        id: "compen-1",
        title: "Building Salary Bands",
        duration: "35m",
        summary: "Benchmark roles and structure min-mid-max pay ranges.",
        content: [
          "Salary bands anchor pay to market data while allowing room for growth within a role.",
          "Compa-ratio (actual salary / band midpoint) helps HR spot underpaid or over-band employees.",
        ],
        keyTakeaways: [
          "Use reliable market benchmarks",
          "Track compa-ratios across departments",
          "Review bands annually for market movement",
        ],
      },
      {
        id: "compen-2",
        title: "Pay Equity & Merit Cycles",
        duration: "35m",
        summary: "Run fair merit increases and audit for unexplained pay gaps.",
        content: [
          "Separate cost-of-living adjustments from performance-based merit increases.",
          "Audit compensation by gender, ethnicity, and tenure to ensure equal pay for equal work.",
        ],
        keyTakeaways: [
          "Establish clear merit matrices",
          "Conduct annual pay equity audits",
          "Train managers on compensation conversations",
        ],
      },
    ],
  },
  {
    id: "course-relations",
    title: "Employee Relations & Offboarding",
    category: "Employee Relations",
    level: "Intermediate",
    duration: "1h 40m",
    instructor: "Marcus Sterling",
    description:
      "Handle workplace conflicts, internal transfers, and respectful offboarding.",
    accentColor: "#E11D48",
    lessons: [
      {
        id: "rel-1",
        title: "Internal Mobility & Transfers",
        duration: "30m",
        summary: "Support employees transitioning between departments smoothly.",
        content: [
          "Internal mobility retains institutional knowledge and boosts engagement.",
          "Coordinate transition timelines between the current and receiving managers to avoid team disruption.",
        ],
        keyTakeaways: [
          "Encourage transparent career conversations",
          "Set a clear 2–4 week transition plan",
          "Update role and reporting lines in HRIS",
        ],
      },
      {
        id: "rel-2",
        title: "Conducting Exit Interviews",
        duration: "35m",
        summary: "Uncover actionable retention insights from departing employees.",
        content: [
          "Exit interviews work best when conducted by HR rather than the direct manager.",
          "Look for recurring themes across departments—management, workload, growth, or compensation.",
        ],
        keyTakeaways: [
          "Use a consistent exit interview template",
          "Aggregate themes quarterly for leadership",
          "End the relationship on a positive note",
        ],
      },
    ],
  },
];

export const SIMULATION_SCENARIOS: SimulationScenario[] = [
  {
    id: "sim-onboarding",
    category: "Onboarding",
    title: "Day-One Access & Manager Absence",
    employeeName: "Aarav Mehta",
    employeeRole: "Product Designer",
    context:
      "Aarav joins today at 9:00 AM, but his direct manager is out sick and his laptop credentials haven't been activated yet.",
    steps: [
      {
        id: "sim-onb-1",
        prompt: "What is your immediate first step when Aarav arrives?",
        options: [
          {
            id: "a",
            label:
              "Ask Aarav to wait in the lobby until IT responds to your ticket.",
            isOptimal: false,
            feedback:
              "Leaving a new hire waiting in the lobby creates a poor first impression and increases Day-1 anxiety.",
            impactScore: 20,
          },
          {
            id: "b",
            label:
              "Welcome Aarav warmly, escalate IT access as urgent, and pair him with his onboarding buddy for a tour and team intro.",
            isOptimal: true,
            feedback:
              "Excellent! Pairing him with a buddy keeps his morning productive and welcoming while IT resolves the credentials.",
            impactScore: 100,
          },
          {
            id: "c",
            label: "Send Aarav home and ask him to come back tomorrow.",
            isOptimal: false,
            feedback:
              "Sending a new hire home on Day 1 signals disorganization and damages trust.",
            impactScore: 10,
          },
        ],
      },
      {
        id: "sim-onb-2",
        prompt: "How do you follow up with the hiring manager?",
        options: [
          {
            id: "a",
            label:
              "Send a brief summary of Aarav's Day 1 setup and schedule a 30-minute catch-up for when the manager returns.",
            isOptimal: true,
            feedback:
              "Great coordination! Keeping the manager informed ensures a smooth handoff without overwhelming them while sick.",
            impactScore: 100,
          },
          {
            id: "b",
            label: "Wait for the manager to ask how Day 1 went.",
            isOptimal: false,
            feedback:
              "Proactive HR communication prevents gaps in the new hire's first week.",
            impactScore: 40,
          },
        ],
      },
    ],
  },
  {
    id: "sim-promotion",
    category: "Promotion",
    title: "Mid-Year Promotion Request",
    employeeName: "Sofia Rodriguez",
    employeeRole: "Senior Financial Analyst",
    context:
      "Sofia's manager wants to promote her to Finance Manager off-cycle, citing her strong work on the Q3 audit. However, another peer has similar tenure and hasn't been reviewed.",
    steps: [
      {
        id: "sim-prom-1",
        prompt: "How should you advise Sofia's manager?",
        options: [
          {
            id: "a",
            label:
              "Approve the promotion immediately since the manager is happy with her.",
            isOptimal: false,
            feedback:
              "Bypassing calibration creates pay and title inequity across the team.",
            impactScore: 25,
          },
          {
            id: "b",
            label:
              "Ask the manager to document next-level competencies and bring the case to the upcoming calibration committee.",
            isOptimal: true,
            feedback:
              "Spot on! Calibration ensures fair, consistent promotion standards across all peers.",
            impactScore: 100,
          },
        ],
      },
    ],
  },
  {
    id: "sim-transfer",
    category: "Department Transfer",
    title: "Internal Transfer Request",
    employeeName: "Liam O'Connor",
    employeeRole: "Customer Success Specialist",
    context:
      "Liam applied for an open Product Operations role internally and passed the interviews. His current manager is worried about losing him during peak renewal season.",
    steps: [
      {
        id: "sim-trans-1",
        prompt: "How do you facilitate the transfer?",
        options: [
          {
            id: "a",
            label:
              "Block the transfer until next year so Customer Success isn't impacted.",
            isOptimal: false,
            feedback:
              "Blocking internal mobility often leads to external attrition.",
            impactScore: 20,
          },
          {
            id: "b",
            label:
              "Align both managers on a structured 3-week transition plan with knowledge handover and a clear start date.",
            isOptimal: true,
            feedback:
              "Well done! A structured transition protects business continuity while supporting Liam's career growth.",
            impactScore: 100,
          },
        ],
      },
    ],
  },
  {
    id: "sim-performance",
    category: "Performance Discussion",
    title: "Missed Deadlines & Burnout",
    employeeName: "Maya Lin",
    employeeRole: "Software Engineer",
    context:
      "Maya has missed three sprint deadlines this month. Her manager wants to put her on a formal PIP immediately, though Maya has been a top performer for two years.",
    steps: [
      {
        id: "sim-perf-1",
        prompt: "What do you recommend to the manager first?",
        options: [
          {
            id: "a",
            label:
              "Hold a supportive 1:1 using the SBI model to understand root causes—workload, blockers, or personal challenges—before initiating a PIP.",
            isOptimal: true,
            feedback:
              "Great judgment! Sudden drops in performance from a strong contributor often point to burnout or unclear priorities.",
            impactScore: 100,
          },
          {
            id: "b",
            label: "Issue a written warning immediately.",
            isOptimal: false,
            feedback:
              "Jumping straight to disciplinary action without diagnosis can alienate a loyal high performer.",
            impactScore: 25,
          },
        ],
      },
    ],
  },
  {
    id: "sim-offboarding",
    category: "Offboarding",
    title: "Key Employee Resignation",
    employeeName: "Daniel Brooks",
    employeeRole: "Lead DevOps Engineer",
    context:
      "Daniel submitted his two-week notice after receiving an offer elsewhere. He manages critical cloud infrastructure.",
    steps: [
      {
        id: "sim-off-1",
        prompt: "What is the priority during Daniel's notice period?",
        options: [
          {
            id: "a",
            label:
              "Create a documented knowledge-transfer checklist, schedule an HR exit interview, and prepare his Relieving & Experience letters.",
            isOptimal: true,
            feedback:
              "Comprehensive and professional! You protect operational continuity and leave a positive alumni impression.",
            impactScore: 100,
          },
          {
            id: "b",
            label:
              "Revoke all his access on Day 1 of notice without a handover.",
            isOptimal: false,
            feedback:
              "Unless there is a security risk, immediate cutoff prevents critical knowledge transfer.",
            impactScore: 30,
          },
        ],
      },
    ],
  },
];

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: "q1",
    category: "Recruitment",
    question:
      "What does the 'STAR' acronym stand for in behavioral interviewing?",
    options: [
      "Situation, Task, Action, Result",
      "Skills, Talent, Attitude, Readiness",
      "Strategy, Target, Assessment, Review",
      "Strengths, Training, Alignment, Retention",
    ],
    correctIndex: 0,
    explanation:
      "STAR stands for Situation, Task, Action, and Result—a structured way to evaluate past behavior.",
  },
  {
    id: "q2",
    category: "Recruitment",
    question:
      "Which practice most effectively reduces bias during candidate evaluation?",
    options: [
      "Letting each interviewer ask whatever comes to mind",
      "Using standardized questions and a scoring rubric for all candidates",
      "Discussing candidates casually before writing feedback",
      "Prioritizing candidates from the same university",
    ],
    correctIndex: 1,
    explanation:
      "Structured interviews with standardized rubrics ensure every candidate is evaluated against the same job-relevant criteria.",
  },
  {
    id: "q3",
    category: "Compliance",
    question:
      "Which document is typically issued AFTER an employee joins to formalize company policies and probation terms?",
    options: [
      "Relieving Letter",
      "Offer Letter",
      "Appointment Letter",
      "Experience Certificate",
    ],
    correctIndex: 2,
    explanation:
      "An Appointment Letter is issued upon joining to formalize employment terms, whereas an Offer Letter precedes joining.",
  },
  {
    id: "q4",
    category: "Compliance",
    question:
      "What is the primary purpose of a Relieving Letter?",
    options: [
      "To offer a promotion",
      "To confirm an employee's resignation is accepted and duties are handed over",
      "To document a salary increase",
      "To outline 90-day onboarding goals",
    ],
    correctIndex: 1,
    explanation:
      "A Relieving Letter confirms the formal end of employment and completion of handover.",
  },
  {
    id: "q5",
    category: "Performance",
    question:
      "In the SBI feedback model, what does 'I' represent?",
    options: ["Intent", "Improvement", "Impact", "Initiative"],
    correctIndex: 2,
    explanation:
      "SBI stands for Situation, Behavior, Impact—focusing on observable actions and their effect.",
  },
  {
    id: "q6",
    category: "Performance",
    question:
      "What is the recommended typical duration for a structured Performance Improvement Plan (PIP)?",
    options: ["3 days", "30 to 60 days", "2 years", "6 months without check-ins"],
    correctIndex: 1,
    explanation:
      "A 30 to 60 day PIP provides enough time for measurable improvement with weekly coaching.",
  },
  {
    id: "q7",
    category: "Compensation",
    question: "How is a Compa-Ratio calculated?",
    options: [
      "Bonus divided by base salary",
      "Actual salary divided by the salary band midpoint",
      "Market rate minus current salary",
      "Total headcount divided by payroll budget",
    ],
    correctIndex: 1,
    explanation:
      "Compa-ratio = Actual Salary / Band Midpoint. A 1.00 ratio means the employee is paid right at the market midpoint.",
  },
  {
    id: "q8",
    category: "Compensation",
    question:
      "Why should organizations conduct annual pay equity audits?",
    options: [
      "To eliminate all bonuses",
      "To identify and correct unexplained pay gaps across demographics",
      "To reduce base salaries",
      "To replace performance reviews",
    ],
    correctIndex: 1,
    explanation:
      "Pay equity audits ensure equal pay for equal work and help catch systemic disparities early.",
  },
  {
    id: "q9",
    category: "Employee Relations",
    question:
      "Who is best positioned to conduct an unbiased exit interview?",
    options: [
      "The departing employee's direct manager",
      "An HR representative",
      "A junior teammate",
      "An external recruiter",
    ],
    correctIndex: 1,
    explanation:
      "HR conducts exit interviews so departing employees feel safer sharing candid feedback.",
  },
  {
    id: "q10",
    category: "Employee Relations",
    question:
      "What is a key benefit of supporting internal mobility?",
    options: [
      "Higher external recruiting fees",
      "Retaining institutional knowledge and boosting engagement",
      "Longer time-to-productivity",
      "Eliminating the need for onboarding",
    ],
    correctIndex: 1,
    explanation:
      "Internal mobility keeps talented employees within the organization and accelerates ramp-up.",
  },
];

export const INITIAL_HR_STATE: HRAppState = {
  profile: {
    name: "Alex Morgan",
    role: "HR People Partner",
    companyName: "Horizon Tech Solutions",
    email: "alex.morgan@horizontech.io",
    themePreference: "light",
  },
  completedLessonIds: ["rec-1", "rec-2", "onb-1"],
  candidates: [
    {
      id: "cand-1",
      name: "Nadia Patel",
      email: "nadia.patel@example.com",
      phone: "+1 (555) 234-8910",
      role: "Senior Product Designer",
      department: "Design",
      stage: "Interview",
      experience: "6 years",
      appliedDate: "2026-12-10",
      interviewDate: "2026-12-23",
      interviewTime: "10:30 AM",
      interviewer: "Elena Vance",
      rating: 4,
      notes: "Strong portfolio in B2B SaaS design systems.",
    },
    {
      id: "cand-2",
      name: "Jordan Hayes",
      email: "jordan.hayes@example.com",
      phone: "+1 (555) 391-4421",
      role: "Full Stack Engineer",
      department: "Engineering",
      stage: "Offer",
      experience: "5 years",
      appliedDate: "2026-12-04",
      interviewDate: "2026-12-18",
      interviewTime: "02:00 PM",
      interviewer: "David Chen",
      rating: 5,
      notes: "Passed system design and culture-fit rounds with top marks.",
    },
    {
      id: "cand-3",
      name: "Camila Silva",
      email: "camila.silva@example.com",
      phone: "+1 (555) 782-1193",
      role: "People Operations Specialist",
      department: "Human Resources",
      stage: "Screening",
      experience: "3 years",
      appliedDate: "2026-12-16",
      rating: 4,
      notes: "Experience with HRIS migrations and onboarding.",
    },
    {
      id: "cand-4",
      name: "Ethan Brooks",
      email: "ethan.brooks@example.com",
      phone: "+1 (555) 610-3382",
      role: "Account Executive",
      department: "Sales",
      stage: "Applied",
      experience: "4 years",
      appliedDate: "2026-12-19",
      rating: 3,
      notes: "Enterprise SaaS background; pending recruiter screen.",
    },
    {
      id: "cand-5",
      name: "Riya Sharma",
      email: "riya.sharma@example.com",
      phone: "+1 (555) 894-5520",
      role: "Data Analyst",
      department: "Analytics",
      stage: "Hired",
      experience: "4 years",
      appliedDate: "2026-11-25",
      rating: 5,
      notes: "Accepted offer; joining January 4.",
    },
  ],
  quizAttempts: [
    {
      id: "qa-1",
      category: "Recruitment",
      score: 9,
      total: 10,
      percentage: 90,
      date: "2026-12-18",
    },
    {
      id: "qa-2",
      category: "Compliance",
      score: 8,
      total: 10,
      percentage: 80,
      date: "2026-12-15",
    },
  ],
  certificates: [
    {
      id: "cert-101",
      template: "modern",
      learnerName: "Alex Morgan",
      courseName: "Strategic Employee Onboarding",
      completionDate: "2026-12-14",
      issuedAt: "2026-12-14",
    },
  ],
  completedScenarioIds: ["sim-onboarding"],
  learners: [
    {
      id: "lrn-1",
      name: "Alex Morgan",
      email: "alex.morgan@horizontech.io",
      department: "Human Resources",
      assignedCourseIds: ["course-recruitment", "course-onboarding", "course-compliance"],
      completedCourseIds: ["course-onboarding"],
      avgQuizScore: 85,
      lastActive: "2026-12-21",
    },
    {
      id: "lrn-2",
      name: "Samantha Lee",
      email: "samantha.lee@horizontech.io",
      department: "Talent Acquisition",
      assignedCourseIds: ["course-recruitment", "course-performance"],
      completedCourseIds: ["course-recruitment"],
      avgQuizScore: 92,
      lastActive: "2026-12-20",
    },
    {
      id: "lrn-3",
      name: "Carlos Mendez",
      email: "carlos.mendez@horizontech.io",
      department: "People Operations",
      assignedCourseIds: ["course-compliance", "course-compensation"],
      completedCourseIds: [],
      avgQuizScore: 76,
      lastActive: "2026-12-19",
    },
    {
      id: "lrn-4",
      name: "Hannah Abbott",
      email: "hannah.abbott@horizontech.io",
      department: "HR Business Partners",
      assignedCourseIds: ["course-performance", "course-relations", "course-onboarding"],
      completedCourseIds: ["course-performance", "course-relations"],
      avgQuizScore: 94,
      lastActive: "2026-12-21",
    },
  ],
  activities: [
    {
      id: "act-1",
      title: "Completed lesson: Structured Behavioral Interviewing",
      category: "course",
      timestamp: "2 hours ago",
    },
    {
      id: "act-2",
      title: "Scheduled interview for Nadia Patel (Senior Product Designer)",
      category: "recruitment",
      timestamp: "Yesterday",
    },
    {
      id: "act-3",
      title: "Scored 90% on Recruitment Quiz",
      category: "quiz",
      timestamp: "3 days ago",
    },
    {
      id: "act-4",
      title: "Issued Certificate: Strategic Employee Onboarding",
      category: "certificate",
      timestamp: "Dec 14, 2026",
    },
  ],
};
