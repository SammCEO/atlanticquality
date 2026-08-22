import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

// Server-side Gemini AI setup
const getAiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });
};

// --- In-Memory Persistence Store for Admin & Public Interactive Engine ---
let leadsStore = [
  {
    id: "lead-1",
    clientName: "Eleanor & Mark Vance",
    email: "evance.halifax@gmail.com",
    phone: "(902) 488-9120",
    address: "1420 South Park St, South End Halifax, NS B3H 2Z4",
    zone: "Halifax Peninsula",
    serviceType: "Heritage Restorations",
    propertyType: "Heritage / Historic",
    budgetRange: "$65,000 CAD",
    timeframe: "Within 1 Month",
    description: "1920s Victorian home needing kitchen upgrade with structural wall removal and dampness weatherproofing along original foundation wall.",
    status: "Site Visit Scheduled",
    priority: "High",
    assignedStaff: "Marcus Vance",
    source: "Google Search",
    createdAt: "2026-07-25T14:30:00Z",
    aiAnalysis: "High-value priority lead. Victorian home requires HRM Heritage Conservation District permit check and structural engineer sign-off for load-bearing wall.",
    notesList: [
      { id: "n-1", author: "Marcus Vance", content: "Spoke on phone regarding structural beam requirements. Client has original blueprints.", createdAt: "2026-07-26T10:15:00Z", category: "Site Measurement" }
    ],
    activityTimeline: [
      { id: "act-1", type: "inquiry", title: "Inquiry Received", description: "Form submitted via website 'Get Free Estimate'", timestamp: "2026-07-25T14:30:00Z" },
      { id: "act-2", type: "call", title: "Phone Call", description: "Initial 15-min discovery call completed", timestamp: "2026-07-26T10:15:00Z" },
      { id: "act-3", type: "site_visit", title: "Site Visit Scheduled", description: "Scheduled on-site visit for July 30 at 10:00 AM", timestamp: "2026-07-27T09:00:00Z" }
    ],
    attachments: [
      { id: "att-1", name: "South_Park_Kitchen_Existing.jpg", size: "2.4 MB", type: "image/jpeg", url: "/src/assets/images/heritage_restoration_halifax_1785264617486.jpg", uploadedAt: "2026-07-25T14:30:00Z" }
    ],
    tasks: [
      { id: "t-1", title: "Bring laser tape measure and moisture meter to site visit", dueDate: "2026-07-30", assignedStaff: "Marcus Vance", completed: false },
      { id: "t-2", title: "Check HRM Heritage Conservation District guidelines", dueDate: "2026-07-29", assignedStaff: "Sarah Gallagher", completed: true }
    ]
  },
  {
    id: "lead-2",
    clientName: "David Cormier",
    email: "dcormier.dartmouth@eastlink.ca",
    phone: "(902) 463-8812",
    address: "88 Portland St, Downtown Dartmouth, NS B2Y 1H8",
    zone: "Dartmouth",
    serviceType: "Decks & Outdoor",
    propertyType: "Waterfront",
    budgetRange: "$32,000 CAD",
    timeframe: "1 to 3 Months",
    description: "Looking for a composite deck that can withstand Dartmouth harbor dampness and high winter winds. Glass railing preferred.",
    status: "New",
    priority: "High",
    assignedStaff: "Sarah Gallagher",
    source: "Word of Mouth",
    createdAt: "2026-07-27T09:15:00Z",
    aiAnalysis: "Standard composite build. Advise Trex/Fiberon marine-grade fasteners due to Atlantic salt air exposure.",
    notesList: [
      { id: "n-2", author: "Sarah Gallagher", content: "New inquiry from referral. Client wants composite finish with black aluminum posts.", createdAt: "2026-07-27T09:30:00Z", category: "General" }
    ],
    activityTimeline: [
      { id: "act-4", type: "inquiry", title: "Inquiry Received", description: "Online estimate request for waterfront deck", timestamp: "2026-07-27T09:15:00Z" }
    ],
    attachments: [
      { id: "att-2", name: "Backyard_Lake_View.jpg", size: "1.8 MB", type: "image/jpeg", url: "/src/assets/images/dartmouth_deck_addition_1785264605774.jpg", uploadedAt: "2026-07-27T09:15:00Z" }
    ],
    tasks: [
      { id: "t-3", title: "Call client to introduce Atlantic Quality and schedule consult", dueDate: "2026-07-28", assignedStaff: "Sarah Gallagher", completed: false }
    ]
  },
  {
    id: "lead-3",
    clientName: "Sarah & Liam MacLeod",
    email: "smacleod@bedfordtech.ca",
    phone: "(902) 835-2204",
    address: "312 Bedford Highway, Bedford, NS B4A 1C7",
    zone: "Bedford",
    serviceType: "Additions & Extensions",
    propertyType: "Single Family Home",
    budgetRange: "$110,000 CAD",
    timeframe: "3 to 6 Months",
    description: "Adding a 400 sq ft second-story extension over garage + luxury spa bathroom with heated tile floors.",
    status: "Estimate Sent",
    priority: "High",
    assignedStaff: "Marcus Vance",
    source: "Halifax Renovation Expo",
    createdAt: "2026-07-20T11:00:00Z",
    aiAnalysis: "Major structural expansion. Garage foundation load check required. High margin potential.",
    notesList: [
      { id: "n-3", author: "Marcus Vance", content: "Detailed line-item estimate sent for $108,500 CAD including structural engineering.", createdAt: "2026-07-24T16:00:00Z", category: "Budget Note" }
    ],
    activityTimeline: [
      { id: "act-5", type: "inquiry", title: "Inquiry Received", description: "Met at Renovation Expo booth", timestamp: "2026-07-20T11:00:00Z" },
      { id: "act-6", type: "site_visit", title: "Site Visit Completed", description: "Site measurements taken by Marcus Vance", timestamp: "2026-07-22T14:00:00Z" },
      { id: "act-7", type: "estimate", title: "Estimate Sent", description: "Formal PDF Quote #2026-104 emailed", timestamp: "2026-07-24T16:00:00Z" }
    ],
    attachments: [
      { id: "att-3", name: "Estimate_Quote_2026_104.pdf", size: "1.2 MB", type: "application/pdf", url: "#", uploadedAt: "2026-07-24T16:00:00Z" }
    ],
    tasks: [
      { id: "t-4", title: "Follow up with Sarah regarding engineering sign-off", dueDate: "2026-07-30", assignedStaff: "Marcus Vance", completed: false }
    ]
  },
  {
    id: "lead-4",
    clientName: "Maritime Property Management",
    email: "leasing@maritimeproperties.ca",
    phone: "(902) 422-9090",
    address: "5500 Spring Garden Rd, Halifax Peninsula, NS B3J 3T2",
    zone: "Halifax Peninsula",
    serviceType: "Apartment Renovations",
    propertyType: "Condo / Apartment",
    budgetRange: "$48,000 CAD",
    timeframe: "Immediate",
    description: "4 tenant turnover units requiring acoustic subflooring, luxury vinyl planking, fast zero-VOC painting.",
    status: "Contacted",
    priority: "Medium",
    assignedStaff: "David Cormier",
    source: "Direct Referral",
    createdAt: "2026-07-26T16:45:00Z",
    aiAnalysis: "Repeat client potential for multi-unit commercial contract.",
    notesList: [
      { id: "n-4", author: "David Cormier", content: "Sent preliminary rate sheet for 4-unit batch turnover.", createdAt: "2026-07-27T08:30:00Z" }
    ],
    activityTimeline: [
      { id: "act-8", type: "inquiry", title: "Inquiry Received", description: "Commercial inquiry submitted", timestamp: "2026-07-26T16:45:00Z" },
      { id: "act-9", type: "call", title: "Phone Call", description: "Discussed turnover schedule with property manager", timestamp: "2026-07-27T08:30:00Z" }
    ],
    attachments: [],
    tasks: [
      { id: "t-5", title: "Prepare batch unit turnover estimate", dueDate: "2026-07-29", assignedStaff: "David Cormier", completed: false }
    ]
  },
  {
    id: "lead-5",
    clientName: "Arthur & Helen MacLean",
    email: "art.maclean@ns.sympatico.ca",
    phone: "(902) 861-1209",
    address: "18 Fall River Rd, Fall River, NS B2T 1J2",
    zone: "Fall River & Surrounds",
    serviceType: "Kitchens",
    propertyType: "Single Family Home",
    budgetRange: "$52,000 CAD",
    timeframe: "1 to 3 Months",
    description: "Custom oak island kitchen remodel with Taj Mahal quartzite countertops and under-cabinet heating.",
    status: "Awaiting Decision",
    priority: "Medium",
    assignedStaff: "Sarah Gallagher",
    source: "Google Search",
    createdAt: "2026-07-15T10:00:00Z",
    aiAnalysis: "Standard high-end kitchen remodel. Client reviewing material options.",
    notesList: [
      { id: "n-5", author: "Sarah Gallagher", content: "Client visited showroom to look at quartz samples. Decision expected by Friday.", createdAt: "2026-07-25T15:00:00Z" }
    ],
    activityTimeline: [
      { id: "act-10", type: "estimate", title: "Estimate Sent", description: "Detailed proposal sent ($52,000 CAD)", timestamp: "2026-07-21T11:00:00Z" },
      { id: "act-11", type: "followup", title: "Showroom Visit", description: "Client inspected quartz samples in person", timestamp: "2026-07-25T15:00:00Z" }
    ],
    attachments: [
      { id: "att-4", name: "Kitchen_3D_Render.png", size: "3.1 MB", type: "image/png", url: "/src/assets/images/halifax_kitchen_renovation_1785264594474.jpg", uploadedAt: "2026-07-21T11:00:00Z" }
    ],
    tasks: [
      { id: "t-6", title: "Check in on final countertop color choice", dueDate: "2026-07-31", assignedStaff: "Sarah Gallagher", completed: false }
    ]
  },
  {
    id: "lead-6",
    clientName: "Robert & Lisa Landry",
    email: "rlandry@sackvilleauto.com",
    phone: "(902) 865-3301",
    address: "45 Glendale Ave, Lower Sackville, NS B4C 2Y9",
    zone: "Sackville",
    serviceType: "Whole Home",
    propertyType: "Single Family Home",
    budgetRange: "$75,000 CAD",
    timeframe: "Completed",
    description: "Basement rental suite conversion with egress windows, soundproofing, and full bath.",
    status: "Won",
    priority: "High",
    assignedStaff: "Marcus Vance",
    source: "Facebook Page",
    createdAt: "2026-06-10T09:00:00Z",
    aiAnalysis: "Converted lead. Project in progress.",
    notesList: [
      { id: "n-6", author: "Marcus Vance", content: "Contract signed! Deposit received. Added to Work Schedule.", createdAt: "2026-06-18T14:00:00Z" }
    ],
    activityTimeline: [
      { id: "act-12", type: "won", title: "Contract Won", description: "Client signed $75,000 CAD agreement", timestamp: "2026-06-18T14:00:00Z" }
    ],
    attachments: [],
    tasks: []
  },
  {
    id: "lead-7",
    clientName: "Jonathan Ross",
    email: "jross@halifaxport.ca",
    phone: "(902) 490-2100",
    address: "120 Point Pleasant Dr, Halifax, NS B3H 1B5",
    zone: "Halifax Peninsula",
    serviceType: "Coastal Storm Proofing",
    propertyType: "Waterfront",
    budgetRange: "$15,000 CAD",
    timeframe: "Immediate",
    description: "Inquiry for hurricane shutter installation along seawall facing windows.",
    status: "Lost",
    priority: "Low",
    assignedStaff: "David Cormier",
    source: "Online Quote Form",
    createdAt: "2026-07-02T11:30:00Z",
    lossReason: "Price too high / Client delayed project indefinitely",
    notesList: [
      { id: "n-7", author: "David Cormier", content: "Client decided to hold off until next spring due to personal travel.", createdAt: "2026-07-10T11:00:00Z" }
    ],
    activityTimeline: [
      { id: "act-13", type: "lost", title: "Marked as Lost", description: "Project postponed by homeowner", timestamp: "2026-07-10T11:00:00Z" }
    ],
    attachments: [],
    tasks: []
  }
];

let teamStore = [
  {
    id: "team-1",
    name: "Marcus Vance",
    role: "Founder & Managing Director",
    title: "Founder & Managing Director",
    image: "",
    photo: "",
    bio: "15+ years in Halifax residential construction and property restoration.",
    order: 1
  },
  {
    id: "team-2",
    name: "Sarah Jenkins",
    role: "Lead Interior Renovation Architect",
    title: "Lead Interior Renovation Architect",
    image: "",
    photo: "",
    bio: "Specializes in modern layout transformations and heritage home upgrades.",
    order: 2
  },
  {
    id: "team-3",
    name: "David Cormier",
    role: "Master Painter & Coatings Specialist",
    title: "Master Painter & Coatings Specialist",
    image: "",
    photo: "",
    bio: "Expert in high-durability marine-grade and zero-VOC architectural paint systems.",
    order: 3
  },
  {
    id: "team-4",
    name: "Elena Rostova",
    role: "Commercial & Multi-Unit Lead",
    title: "Commercial & Multi-Unit Lead",
    image: "",
    photo: "",
    bio: "Coordinates rapid unit turnover and commercial facility maintenance for HRM portfolios.",
    order: 4
  },
  {
    id: "team-5",
    name: "Thomas Walsh",
    role: "Site Supervisor & Quality Control",
    title: "Site Supervisor & Quality Control",
    image: "",
    photo: "",
    bio: "Ensures every project site maintains strict safety standards and immaculate finishing.",
    order: 5
  }
];

let aboutStore = {
  overviewHeading: "Who We Are",
  overviewStory: "Atlantic Quality Painting & Maintenance Services Ltd. was established with a clear mandate: to redefine property care in Atlantic Canada through meticulous craftsmanship, honest pricing, and transparent communication.",
  founderName: "Marcus Vance",
  founderTitle: "Founder & Managing Director",
  founderPhoto: "",
  founderBio: "Marcus brings over 15 years of hands-on construction and property development expertise across Nova Scotia. His client-first methodology emphasizes direct oversight on every job site, ensuring guaranteed timelines and uncompromising quality standards.",
  founderQuote: "We built Atlantic Quality on the belief that every property deserves craftsmanship, honesty, and attention to detail. Every project is an opportunity to improve someone's home or investment."
};

let clientsStore = [
  {
    id: "client-101",
    name: "Eleanor Vance",
    phone: "(902) 488-9120",
    email: "evance.halifax@gmail.com",
    address: "1420 South Park St, South End Halifax, NS",
    zone: "Halifax Peninsula",
    activeProjectsCount: 1,
    totalSpentCAD: 12500,
    status: "Active Job Site",
    notes: "Restoring heritage moldings. Prefers updates by email in the morning."
  },
  {
    id: "client-102",
    name: "Robert Landry",
    phone: "(902) 865-3301",
    email: "rlandry@sackvilleauto.com",
    address: "45 Glendale Ave, Lower Sackville, NS",
    zone: "Sackville",
    activeProjectsCount: 0,
    totalSpentCAD: 38400,
    status: "Completed",
    notes: "Basement suite finished ahead of schedule. Great candidate for Google Review request."
  }
];

let meetingsStore = [
  {
    id: "meet-1",
    clientName: "Eleanor & Mark Vance",
    phone: "(902) 488-9120",
    address: "1420 South Park St, South End Halifax, NS",
    zone: "Halifax Peninsula",
    meetingType: "On-Site Consultation & Measurements",
    date: "2026-07-30",
    time: "10:00 AM",
    assignedEstimator: "Marcus Ross (Lead Red Seal Builder)",
    status: "Upcoming",
    notes: "Inspect foundation wall dampness and verify HRM permit requirements."
  },
  {
    id: "meet-2",
    clientName: "David Cormier",
    phone: "(902) 463-8812",
    address: "88 Portland St, Downtown Dartmouth, NS",
    zone: "Dartmouth",
    meetingType: "Deck Location & Wind Assessment",
    date: "2026-07-31",
    time: "02:30 PM",
    assignedEstimator: "Sarah Gallagher (Design Director)",
    status: "Upcoming",
    notes: "Bring composite deck color samples (Cedar vs Slate Grey)."
  },
  {
    id: "meet-3",
    clientName: "Sarah MacLeod",
    phone: "(902) 835-2204",
    address: "312 Bedford Highway, Bedford, NS",
    zone: "Bedford",
    meetingType: "Contract Review & Permit Signing",
    date: "2026-08-02",
    time: "11:00 AM",
    assignedEstimator: "Marcus Ross",
    status: "Upcoming",
    notes: "Review final HVAC & Plumbing mechanical drawings."
  }
];

let scheduleStore = [
  {
    id: "sched-1",
    projectName: "South End Heritage Kitchen & Structural Load",
    client: "Eleanor Vance",
    location: "South Park St, Halifax Peninsula",
    tradeCrew: "Carpentry Team A + Coastal Plumbing",
    startDate: "2026-08-03",
    endDate: "2026-08-28",
    progressPercent: 15,
    status: "In Progress",
    weatherImpact: "Low Impact (Interior)",
    milestone: "Wall Framing & Beam Support"
  },
  {
    id: "sched-2",
    projectName: "Portland Street Lakefront Composite Deck",
    client: "David Cormier",
    location: "Portland St, Downtown Dartmouth",
    tradeCrew: "Deck & Exterior Crew B",
    startDate: "2026-08-05",
    endDate: "2026-08-15",
    progressPercent: 0,
    status: "Scheduled",
    weatherImpact: "Coastal Wind Watch",
    milestone: "Helical Piles & Footing Pour"
  },
  {
    id: "sched-3",
    projectName: "Bedford Highway Master Suite Addition",
    client: "Sarah MacLeod",
    location: "Bedford Highway, Bedford",
    tradeCrew: "Framing & Roofing Trades",
    startDate: "2026-08-12",
    endDate: "2026-09-30",
    progressPercent: 0,
    status: "Permit Pending",
    weatherImpact: "Normal",
    milestone: "HRM Building Inspection Phase 1"
  }
];

let galleryStore = [
  {
    id: "proj-1",
    title: "Hydrostone Heritage Home Restoration",
    category: "Heritage Restorations",
    zone: "Halifax Peninsula",
    location: "Hydrostone District, Halifax, NS",
    propertyType: "Heritage / Historic",
    completionDate: "June 2026",
    budgetCAD: "$68,000",
    completionTime: "6 Weeks",
    image: "/src/assets/images/heritage_restoration_halifax_1785264617486.jpg",
    beforeImage: "/src/assets/images/before_exterior_paint_1785274799922.jpg",
    additionalImages: [
      "/src/assets/images/after_exterior_paint_1785274812419.jpg",
      "/src/assets/images/editorial_kitchen_hero_1785276044658.jpg",
      "/src/assets/images/living_room_interior_1785268140885.jpg"
    ],
    description: "Complete exterior restoration and custom interior kitchen expansion adhering strictly to HRM Heritage Conservation standards. Preserved original gingerbread woodwork with modern spray-foam thermal insulation.",
    features: ["Heritage District Permit Clearance", "Custom Cedar Moldings", "Sub-Zero Thermal Envelope", "Halifax Harbor Weather Shield"]
  },
  {
    id: "proj-2",
    title: "Bedford Lakefront Luxury Kitchen & Island",
    category: "Kitchens",
    zone: "Bedford",
    location: "Bedford Basin View, NS",
    propertyType: "Single Family Home",
    completionDate: "July 2026",
    budgetCAD: "$52,000",
    completionTime: "4 Weeks",
    image: "/src/assets/images/halifax_kitchen_renovation_1785264594474.jpg",
    beforeImage: "/src/assets/images/before_kitchen_renov_1785274776622.jpg",
    additionalImages: [
      "/src/assets/images/after_kitchen_renov_1785274787981.jpg",
      "/src/assets/images/kitchen_interior_1785268129668.jpg",
      "/src/assets/images/editorial_kitchen_hero_1785276044658.jpg"
    ],
    description: "Open-concept modern kitchen with solid white oak cabinetry, Taj Mahal quartzite countertops, built-in pantry, and recessed ocean-view ambient lighting.",
    features: ["Quartzite Waterfall Island", "Custom Oak Millwork", "Under-Cabinet Heating", "Coastal Moisture-Resistant Drywall"]
  },
  {
    id: "proj-3",
    title: "Downtown Dartmouth Waterfront Deck & Pergola",
    category: "Decks & Outdoor",
    zone: "Dartmouth",
    location: "Portland Estates, Dartmouth, NS",
    propertyType: "Waterfront Estate",
    completionDate: "May 2026",
    budgetCAD: "$32,000",
    completionTime: "2.5 Weeks",
    image: "/src/assets/images/dartmouth_deck_addition_1785264605774.jpg",
    beforeImage: "https://images.unsplash.com/photo-1591825729269-caeb344f6df2?auto=format&fit=crop&w=800&q=80",
    additionalImages: [
      "/src/assets/images/dartmouth_deck_addition_1785264605774.jpg",
      "/src/assets/images/halifax_hero_banner_1785264583174.jpg"
    ],
    description: "High-durability composite deck engineered for Atlantic gale winds up to 120 km/h. Features frameless tempered glass railings and built-in low-voltage LED step lighting.",
    features: ["Galvanized Helical Screw Piles", "Marine-Grade Stainless Hardware", "Frameless Tempered Glass", "Built-In Seating & Storage"]
  },
  {
    id: "proj-4",
    title: "South End Halifax Modern Home Transformation",
    category: "Whole Home",
    zone: "Halifax Peninsula",
    location: "South Park St Area, Halifax, NS",
    propertyType: "Single Family Home",
    completionDate: "April 2026",
    budgetCAD: "$115,000",
    completionTime: "10 Weeks",
    image: "/src/assets/images/halifax_hero_banner_1785264583174.jpg",
    beforeImage: "/src/assets/images/before_exterior_paint_1785274799922.jpg",
    additionalImages: [
      "/src/assets/images/after_exterior_paint_1785274812419.jpg",
      "/src/assets/images/living_room_interior_1785268140885.jpg",
      "/src/assets/images/bedroom_interior_1785268149772.jpg"
    ],
    description: "Architectural exterior overhaul combining James Hardie slate siding, local Nova Scotia timber highlights, energy-efficient triple-pane Atlantic windows, and open concept interior layout.",
    features: ["Triple-Pane Energy Star Windows", "James Hardie Weatherproof Siding", "Structural Ridge Beam Installation", "Heat Pump & HVAC Duct Upgrade"]
  },
  {
    id: "proj-5",
    title: "Downtown Halifax Apartment Community Overhaul",
    category: "Apartment Renovations",
    zone: "Halifax Peninsula",
    location: "Spring Garden Rd Area, Halifax, NS",
    propertyType: "Condo / Apartment",
    completionDate: "June 2026",
    budgetCAD: "$85,000",
    completionTime: "3 Weeks",
    image: "/src/assets/images/apartment_interior_1785268158388.jpg",
    beforeImage: "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=800&q=80",
    additionalImages: [
      "/src/assets/images/bedroom_interior_1785268149772.jpg",
      "/src/assets/images/living_room_interior_1785268140885.jpg"
    ],
    description: "Complete apartment interior renovation including acoustic subflooring, luxury vinyl planking, low-VOC washable wall finishes, and modern trim package.",
    features: ["Acoustic Soundproofing Subfloor", "Commercial-Grade LVP", "Scuff-Resistant Low-VOC Paint", "Fast-Turnaround Multi-Unit Finishing"]
  },
  {
    id: "proj-6",
    title: "South End Modern Living & Bath Suite",
    category: "Bathrooms",
    zone: "Halifax Peninsula",
    location: "South Park St, Halifax, NS",
    propertyType: "Luxury Suite",
    completionDate: "July 2026",
    budgetCAD: "$38,000",
    completionTime: "2 Weeks",
    image: "/src/assets/images/lifestyle_interior_1785274762884.jpg",
    beforeImage: "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=800&q=80",
    additionalImages: [
      "/src/assets/images/lifestyle_interior_1785274762884.jpg",
      "/src/assets/images/bedroom_interior_1785268149772.jpg"
    ],
    description: "Spa-inspired bathroom and adjoining master suite upgrade featuring porcelain marble tile, floating oak vanity, and frameless glass shower enclosure.",
    features: ["Waterproof Membrane System", "Heated Porcelain Floors", "Custom Oak Vanity", "Frameless Glass Enclosure"]
  }
];

// --- API ENDPOINTS ---

// AI Instant Renovation Scope & Weatherproofing Advisor
app.post("/api/gemini/quote-ai", async (req, res) => {
  const { serviceType, zone, budget, description, address } = req.body;

  const fallbackData = {
    scopeSummary: `Custom ${serviceType || "Renovation"} plan tailored for ${zone || "Halifax Regional Municipality"}. Includes HRM building code compliance, Atlantic weather protection (salt air & freeze-thaw protection), and structural inspection.`,
    estimatedRangeCAD: budget || "$20,000 - $45,000 CAD",
    recommendedMaterials: [
      "Atlantic Coast Moisture Barrier & Ice/Water Shield",
      "Marine-Grade Stainless Steel Fasteners",
      "High-Efficiency Triple-Pane Windows (Zone 2 Energy Rated)",
      "Mold-Resistant Greenboard & Custom Timber Accents"
    ],
    timelineWeeks: "3 - 5 Weeks",
    localPermitNote: "HRM Fast-Track Permit eligible. Requires standard site inspection by Halifax Building Authority."
  };

  try {
    const ai = getAiClient();
    if (!ai) {
      return res.json(fallbackData);
    }

    const prompt = `
You are the Lead Master Carpenter and Estimator for "Halifax Maritime Renovations & Construction", serving Halifax, Dartmouth, Bedford, and Sackville, Nova Scotia.
Analyze this homeowner's project request and provide a professional, highly localized Maritime renovation scope:

Project Details:
- Service Type: ${serviceType}
- Target HRM Zone: ${zone} (Halifax / Dartmouth / Bedford / Sackville / HRM)
- Homeowner Address/Location: ${address || "Halifax Regional Municipality"}
- Selected Budget Tier: ${budget}
- Description: ${description}

Provide a JSON output matching this schema EXACTLY:
{
  "scopeSummary": "3-4 sentence expert breakdown referencing Atlantic Canada weather durability (salt air, damp fog, winter freeze-thaw), Halifax/Dartmouth local building requirements, and structural steps.",
  "estimatedRangeCAD": "Detailed realistic estimated price range in CAD (e.g., $32,000 - $48,000 CAD)",
  "recommendedMaterials": ["Array of 4 specific durable materials ideal for Maritime climate"],
  "timelineWeeks": "Estimated project timeline in weeks (e.g. 3 to 5 Weeks)",
  "localPermitNote": "Specific guidance on Halifax Regional Municipality (HRM) permits, heritage bylaws if Halifax Peninsula, or setback rules."
}
`;

    // Try models in fallback order to handle temporary 503 high demand
    const modelsToTry = ["gemini-3.6-flash", "gemini-2.5-flash", "gemini-1.5-flash"];
    let responseText = "";

    for (const modelName of modelsToTry) {
      try {
        const response = await ai.models.generateContent({
          model: modelName,
          contents: prompt,
          config: {
            responseMimeType: "application/json"
          }
        });
        if (response && response.text) {
          responseText = response.text;
          break;
        }
      } catch (err) {
        console.warn(`Gemini model ${modelName} call failed, trying next model...`, err);
      }
    }

    if (responseText) {
      const parsed = JSON.parse(responseText);
      return res.json(parsed);
    }

    // If all models failed (e.g. 503 high demand), return fallback data gracefully
    return res.json(fallbackData);
  } catch (error) {
    console.error("Gemini Quote AI Graceful Recovery:", error);
    return res.json(fallbackData);
  }
});

// AI Lead Prioritizer & Email Draft Generator for Admin
app.post("/api/gemini/lead-summary", async (req, res) => {
  const { lead } = req.body;

  const fallbackData = {
    priorityRating: "High",
    summary: `Strong inquiry for ${lead?.serviceType || "renovation"} in ${lead?.zone || "HRM"}. High probability of conversion based on stated budget range (${lead?.budgetRange || "flexible"}).`,
    suggestedNextStep: "Schedule an on-site visit within 24 hours to measure property.",
    draftEmailReply: `Hi ${(lead?.clientName || "Valued Homeowner").split(" ")[0]},\n\nThank you for reaching out to Halifax Maritime Renovations! We reviewed your request for a ${lead?.serviceType || "project"} at ${lead?.address || "your home"}.\n\nOur Halifax-Dartmouth site team is available this week for a complimentary site visit and measurement session. Would Thursday at 10:00 AM or Friday at 2:00 PM work best for you?\n\nWarm regards,\nMarcus Ross\nLead Estimator | Halifax Maritime Renovations\n(902) 400-HRM-BUILD`
  };

  try {
    const ai = getAiClient();
    if (!ai) {
      return res.json(fallbackData);
    }

    const prompt = `
You are the Operations Director for Halifax Maritime Renovations & Construction in Halifax, NS.
Analyze this incoming sales lead and create an executive summary + quick draft email:

Lead Data:
- Name: ${lead?.clientName}
- Location: ${lead?.address} (${lead?.zone})
- Service: ${lead?.serviceType}
- Stated Budget: ${lead?.budgetRange}
- Timeframe: ${lead?.timeframe}
- Notes: ${lead?.description}

Return JSON with keys:
{
  "priorityRating": "High | Medium | Low",
  "summary": "2-3 sentence strategic analysis of project complexity, revenue potential, and trade dependencies.",
  "suggestedNextStep": "Specific action item for Halifax admin staff.",
  "draftEmailReply": "Professional, polite, warm Maritime response email template proposing a site visit."
}
`;

    const modelsToTry = ["gemini-3.6-flash", "gemini-2.5-flash", "gemini-1.5-flash"];
    let responseText = "";

    for (const modelName of modelsToTry) {
      try {
        const response = await ai.models.generateContent({
          model: modelName,
          contents: prompt,
          config: {
            responseMimeType: "application/json"
          }
        });
        if (response && response.text) {
          responseText = response.text;
          break;
        }
      } catch (err) {
        console.warn(`Gemini model ${modelName} call failed, trying next model...`, err);
      }
    }

    if (responseText) {
      const parsed = JSON.parse(responseText);
      return res.json(parsed);
    }

    return res.json(fallbackData);
  } catch (error) {
    console.error("Gemini Lead AI Graceful Recovery:", error);
    return res.json(fallbackData);
  }
});

// GET / POST / PATCH / DELETE LEADS
app.get("/api/leads", (req, res) => {
  res.json(leadsStore);
});

app.post("/api/leads", (req, res) => {
  const newLead = {
    id: `lead-${Date.now()}`,
    createdAt: new Date().toISOString(),
    status: "New Quote",
    source: "Online Quote Form",
    ...req.body
  };
  leadsStore.unshift(newLead);
  res.status(201).json(newLead);
});

const updateLeadHandler = (req: express.Request, res: express.Response) => {
  const { id } = req.params;
  const index = leadsStore.findIndex(l => l.id === id);
  if (index !== -1) {
    leadsStore[index] = { ...leadsStore[index], ...req.body };
    res.json(leadsStore[index]);
  } else {
    res.status(404).json({ error: "Lead not found" });
  }
};

app.patch("/api/leads/:id", updateLeadHandler);
app.patch("/api/leads/:id/status", updateLeadHandler);

app.delete("/api/leads/:id", (req, res) => {
  const { id } = req.params;
  leadsStore = leadsStore.filter(l => l.id !== id);
  res.json({ success: true });
});

// GET / POST CLIENTS
app.get("/api/clients", (req, res) => {
  res.json(clientsStore);
});

app.post("/api/clients", (req, res) => {
  const newClient = {
    id: `client-${Date.now()}`,
    activeProjectsCount: 1,
    totalSpentCAD: 0,
    status: "Active Job Site",
    ...req.body
  };
  clientsStore.unshift(newClient);
  res.status(201).json(newClient);
});

// GET / POST / PATCH MEETINGS
app.get("/api/meetings", (req, res) => {
  res.json(meetingsStore);
});

app.post("/api/meetings", (req, res) => {
  const newMeeting = {
    id: `meet-${Date.now()}`,
    status: "Upcoming",
    assignedEstimator: "Marcus Ross",
    ...req.body
  };
  meetingsStore.unshift(newMeeting);
  res.status(201).json(newMeeting);
});

const updateMeetingHandler = (req: express.Request, res: express.Response) => {
  const { id } = req.params;
  const index = meetingsStore.findIndex(m => m.id === id);
  if (index !== -1) {
    meetingsStore[index] = { ...meetingsStore[index], ...req.body };
    res.json(meetingsStore[index]);
  } else {
    res.status(404).json({ error: "Meeting not found" });
  }
};

app.patch("/api/meetings/:id", updateMeetingHandler);
app.patch("/api/meetings/:id/status", updateMeetingHandler);

// GET / POST / PATCH SCHEDULE
app.get("/api/schedule", (req, res) => {
  res.json(scheduleStore);
});

app.post("/api/schedule", (req, res) => {
  const newSchedule = {
    id: `sched-${Date.now()}`,
    progressPercent: 0,
    status: "Scheduled",
    weatherImpact: "Normal",
    ...req.body
  };
  scheduleStore.push(newSchedule);
  res.status(201).json(newSchedule);
});

const updateScheduleHandler = (req: express.Request, res: express.Response) => {
  const { id } = req.params;
  const index = scheduleStore.findIndex(s => s.id === id);
  if (index !== -1) {
    scheduleStore[index] = { ...scheduleStore[index], ...req.body };
    res.json(scheduleStore[index]);
  } else {
    res.status(404).json({ error: "Schedule item not found" });
  }
};

app.patch("/api/schedule/:id", updateScheduleHandler);
app.patch("/api/schedule/:id/progress", updateScheduleHandler);

// GET / POST GALLERY PROJECTS
const getGalleryHandler = (req: express.Request, res: express.Response) => {
  res.json(galleryStore);
};

const postGalleryHandler = (req: express.Request, res: express.Response) => {
  const newProj = {
    id: `proj-${Date.now()}`,
    ...req.body
  };
  galleryStore.unshift(newProj);
  res.status(201).json(newProj);
};

app.get("/api/gallery", getGalleryHandler);
app.get("/api/gallery-projects", getGalleryHandler);
app.post("/api/gallery", postGalleryHandler);
app.post("/api/gallery-projects", postGalleryHandler);

// GET / POST / PUT / PATCH / DELETE TEAM MEMBERS
app.get("/api/about", (req, res) => {
  res.json(aboutStore);
});

app.put("/api/about", (req, res) => {
  aboutStore = { ...aboutStore, ...req.body };
  res.json(aboutStore);
});

app.get("/api/team", (req, res) => {
  res.json(teamStore);
});

app.post("/api/team", (req, res) => {
  const img = req.body.image || req.body.photo || "https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&q=80&w=600";
  const r = req.body.role || req.body.title || "Team Member";
  const newMember = {
    id: `team-${Date.now()}`,
    name: req.body.name || "New Team Member",
    role: r,
    title: r,
    image: img,
    photo: img,
    bio: req.body.bio || "Dedicated property restoration and maintenance expert in Halifax.",
    order: teamStore.length + 1,
    ...req.body
  };
  teamStore.push(newMember);
  res.status(201).json(newMember);
});

app.put("/api/team", (req, res) => {
  if (Array.isArray(req.body)) {
    teamStore = req.body;
    return res.json(teamStore);
  }
  res.status(400).json({ error: "Expected array of team members" });
});

app.patch("/api/team/:id", (req, res) => {
  const { id } = req.params;
  const index = teamStore.findIndex(m => m.id === id);
  if (index !== -1) {
    const updated = { ...teamStore[index], ...req.body };
    if (req.body.photo) updated.image = req.body.photo;
    if (req.body.image) updated.photo = req.body.image;
    if (req.body.title) updated.role = req.body.title;
    if (req.body.role) updated.title = req.body.role;
    teamStore[index] = updated;
    res.json(teamStore[index]);
  } else {
    res.status(404).json({ error: "Team member not found" });
  }
});

app.delete("/api/team/:id", (req, res) => {
  const { id } = req.params;
  teamStore = teamStore.filter(m => m.id !== id);
  res.json({ success: true });
});

// Weather API Simulator for Maritime Job Sites
app.get("/api/weather/hrm", (req, res) => {
  res.json({
    location: "Halifax / Dartmouth Waterfront",
    tempC: 19,
    condition: "Partly Cloudy - Coastal Breeze",
    windSpeedKmH: 22,
    humidityPercent: 78,
    advisory: "Favorable conditions for exterior decking and roofing in HRM today.",
    forecast: [
      { day: "Today", temp: "19°C", wind: "22 km/h", risk: "Low" },
      { day: "Tomorrow", temp: "17°C", wind: "35 km/h", risk: "Moderate Coastal Wind" },
      { day: "Thursday", temp: "21°C", wind: "15 km/h", risk: "Low" }
    ]
  });
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Halifax Maritime Construction server running at http://localhost:${PORT}`);
  });
}

startServer();
