// DTVET August 2026 Intake — Seed Data
// Source: Ministry of Higher Education, Department of Technical & Vocational
// Education & Training (DTVET) — Brigades and Technical Colleges list,
// plus spot supplementary adverts (Jwaneng Technical College, Madiba Brigades Centre)

const SEED_INSTITUTIONS = [
  // Institutions inferred from course listings — deduplicated
  { id: "bobonong-brigade", name: "Bobonong Brigade", type: "Brigade" },
  { id: "boteti-brigade", name: "Boteti Brigade", type: "Brigade" },
  { id: "chobe-brigade", name: "Chobe Brigade", type: "Brigade" },
  { id: "ghanzi-brigade", name: "Ghanzi Brigade", type: "Brigade" },
  { id: "gweta-brigade", name: "Gweta Brigade", type: "Brigade" },
  { id: "jwaneng-technical-college", name: "Jwaneng Technical College", type: "Technical College", contact: { tel: "+267 5880685", fax: "+267 5880890", address: "Private Bag 009, Jwaneng" } },
  { id: "kang-brigade", name: "Kang Brigade", type: "Brigade" },
  { id: "krda", name: "KRDA", type: "Brigade" },
  { id: "kweneng-bophirima-brigade", name: "Kweneng Bophirima Brigade", type: "Brigade" },
  { id: "kgalagadi-south-brigade", name: "Kgalagadi South Brigade", type: "Brigade" },
  { id: "madiba-brigades-centre", name: "Madiba Brigades Centre", type: "Brigade", contact: { tel: "+267 4710285", fax: "+267 4710384", address: "Private Bag 17, Mahalapye" } },
  { id: "matsheng-brigade", name: "Matsheng Brigade", type: "Brigade" },
  { id: "maun-technical-college", name: "Maun Technical College", type: "Technical College" },
  { id: "moshupa-brigade", name: "Moshupa Brigade", type: "Brigade" },
  { id: "mosetse-brigade", name: "Mosetse Brigade", type: "Brigade" },
  { id: "nswazwi-brigade", name: "Nswazwi Brigade", type: "Brigade" },
  { id: "lobatse-brigade", name: "Lobatse Brigade", type: "Brigade" },
  { id: "okavango-brigade", name: "Okavango Brigade Centre", type: "Brigade" },
  { id: "palapye-technical-college", name: "Palapye Technical College", type: "Technical College" },
  { id: "selebi-phikwe-technical-college", name: "Selebi Phikwe Technical College", type: "Technical College" },
  { id: "serowe-brigade", name: "Serowe Brigade", type: "Brigade" },
  { id: "shashe-brigade", name: "Shashe Brigade", type: "Brigade" },
  { id: "shoshong-brigade", name: "Shoshong Brigade", type: "Brigade" },
  { id: "tswapong-bokone-brigade", name: "Tswapong Bokone Brigade", type: "Brigade" },
  { id: "tswelelopele-brigade", name: "Tswelelopele Brigade", type: "Brigade" },
  { id: "tutume-brigade-centre", name: "Tutume Brigade Centre", type: "Brigade" },
  { id: "zwenshambe-brigade", name: "Zwenshambe Brigade", type: "Brigade" },
  { id: "barolong-vtc", name: "Barolong VTC", type: "Vocational Training Centre" },
  { id: "mahalapye-brigade", name: "Mahalapye Brigade", type: "Brigade" },
  { id: "marapong-brigade", name: "Marapong Brigade", type: "Brigade" },
  { id: "tlokweng-brigade", name: "Tlokweng Brigade", type: "Brigade" },
  { id: "tshwaragano-brigade", name: "Tshwaragano Brigade", type: "Brigade" },
  { id: "marobela-brigade", name: "Marobela Brigade", type: "Brigade" },
  { id: "kanye-brigade", name: "Kanye Brigade", type: "Brigade" },
  { id: "kgatleng-brigade", name: "Kgatleng Brigade", type: "Brigade" },
  { id: "ngethu-brigade", name: "Ngethu Brigade", type: "Brigade" },
];

// Courses: { institutionId, courseName, levels: [ "NCQF III", "NCQF IV", "NCC" ] }
const SEED_COURSES = [
  // BRICKLAYING & PLASTERING
  { institutionId: "bobonong-brigade", course: "Bricklaying & Plastering", levels: ["NCQF III", "NCQF IV"] },
  { institutionId: "boteti-brigade", course: "Bricklaying & Plastering", levels: ["NCQF III"] },
  { institutionId: "chobe-brigade", course: "Bricklaying & Plastering", levels: ["NCQF III"] },
  { institutionId: "ghanzi-brigade", course: "Bricklaying & Plastering", levels: ["NCQF III", "NCQF IV"] },
  { institutionId: "gweta-brigade", course: "Bricklaying & Plastering", levels: ["NCQF III", "NCQF IV"] },
  { institutionId: "jwaneng-technical-college", course: "Bricklaying & Plastering", levels: ["NCQF III", "NCC", "NCQF IV"] },
  { institutionId: "kang-brigade", course: "Bricklaying & Plastering", levels: ["NCQF III", "NCQF IV"] },
  { institutionId: "krda", course: "Bricklaying & Plastering", levels: ["NCQF III", "NCC"] },
  { institutionId: "kweneng-bophirima-brigade", course: "Bricklaying & Plastering", levels: ["NCQF III"] },
  { institutionId: "kgalagadi-south-brigade", course: "Bricklaying & Plastering", levels: ["NCQF III", "NCQF IV"] },
  { institutionId: "madiba-brigades-centre", course: "Bricklaying & Plastering", levels: ["NCQF IV"] },
  { institutionId: "matsheng-brigade", course: "Bricklaying & Plastering", levels: ["NCQF III"] },
  { institutionId: "maun-technical-college", course: "Bricklaying & Plastering", levels: ["NCQF III", "NCC"] },
  { institutionId: "moshupa-brigade", course: "Bricklaying & Plastering", levels: ["NCQF III", "NCQF IV"] },
  { institutionId: "mosetse-brigade", course: "Bricklaying & Plastering", levels: ["NCQF III"] },
  { institutionId: "nswazwi-brigade", course: "Bricklaying & Plastering", levels: ["NCQF III", "NCQF IV"] },
  { institutionId: "lobatse-brigade", course: "Bricklaying & Plastering", levels: ["NCQF III"] },
  { institutionId: "okavango-brigade", course: "Bricklaying & Plastering", levels: ["NCQF III", "NCQF IV"] },
  { institutionId: "palapye-technical-college", course: "Bricklaying & Plastering", levels: ["NCQF III", "NCQF IV", "NCC"] },
  { institutionId: "selebi-phikwe-technical-college", course: "Bricklaying & Plastering", levels: ["NCQF III", "NCQF IV"] },
  { institutionId: "serowe-brigade", course: "Bricklaying & Plastering", levels: ["NCQF III", "NCQF IV"] },
  { institutionId: "shashe-brigade", course: "Bricklaying & Plastering", levels: ["NCQF IV"] },
  { institutionId: "shoshong-brigade", course: "Bricklaying & Plastering", levels: ["NCQF III", "NCQF IV"] },
  { institutionId: "tswapong-bokone-brigade", course: "Bricklaying & Plastering", levels: ["NCQF III", "NCQF IV"] },
  { institutionId: "tswelelopele-brigade", course: "Bricklaying & Plastering", levels: ["NCQF III", "NCQF IV", "NCC"] },
  { institutionId: "tutume-brigade-centre", course: "Bricklaying & Plastering", levels: ["NCQF III", "NCQF IV"] },
  { institutionId: "zwenshambe-brigade", course: "Bricklaying & Plastering", levels: ["NCQF III"] },

  // BOREHOLE MECHANICS & WATER MANAGEMENT
  { institutionId: "boteti-brigade", course: "Borehole Mechanics & Water Management", levels: ["NCQF III", "NCQF IV"] },

  // AUTOMOTIVE ENGINEERING
  { institutionId: "bobonong-brigade", course: "Automotive Engineering", levels: ["NCQF IV"] },
  { institutionId: "chobe-brigade", course: "Automotive Engineering", levels: ["NCQF III"] },
  { institutionId: "ghanzi-brigade", course: "Automotive Engineering", levels: ["NCQF III", "NCQF IV"] },
  { institutionId: "gweta-brigade", course: "Automotive Engineering", levels: ["NCQF III", "NCQF IV"] },
  { institutionId: "jwaneng-technical-college", course: "Automotive Engineering", levels: ["NCQF III", "NCQF IV"] },
  { institutionId: "kanye-brigade", course: "Automotive Engineering", levels: ["NCQF IV"] },
  { institutionId: "kang-brigade", course: "Automotive Engineering", levels: ["NCQF III"] },
  { institutionId: "krda", course: "Automotive Engineering", levels: ["NCQF III", "NCQF IV"] },
  { institutionId: "kweneng-bophirima-brigade", course: "Automotive Engineering", levels: ["NCQF III", "NCQF IV"] },
  { institutionId: "marobela-brigade", course: "Automotive Engineering", levels: ["NCQF III", "NCQF IV"] },
  { institutionId: "matsheng-brigade", course: "Automotive Engineering", levels: ["NCQF III"] },
  { institutionId: "maun-technical-college", course: "Automotive Engineering", levels: ["NCQF IV"] },
  { institutionId: "mosetse-brigade", course: "Automotive Engineering", levels: ["NCQF III", "NCQF IV"] },
  { institutionId: "okavango-brigade", course: "Automotive Engineering", levels: ["NCQF III", "NCQF IV"] },
  { institutionId: "palapye-technical-college", course: "Automotive Engineering", levels: ["NCQF III"] },
  { institutionId: "selebi-phikwe-technical-college", course: "Automotive Engineering", levels: ["NCQF III", "NCQF IV"] },
  { institutionId: "serowe-brigade", course: "Automotive Engineering", levels: ["NCQF III", "NCQF IV"] },
  { institutionId: "tswelelopele-brigade", course: "Automotive Engineering", levels: ["NCQF III", "NCQF IV"] },
  { institutionId: "tutume-brigade-centre", course: "Automotive Engineering", levels: ["NCQF III", "NCQF IV"] },
  { institutionId: "zwenshambe-brigade", course: "Automotive Engineering", levels: ["NCQF III"] },
  { institutionId: "madiba-brigades-centre", course: "Automotive Engineering (Auto Mechanics)", levels: ["NCQF III"] },

  // AUTO BODY REPAIR
  { institutionId: "krda", course: "Auto Body Repair", levels: ["NCQF III", "NCQF IV"] },
  { institutionId: "maun-technical-college", course: "Auto Body Repair", levels: ["NCQF III"] },

  // WELDING & FABRICATION
  { institutionId: "kgatleng-brigade", course: "Welding & Fabrication", levels: ["NCQF III"] },
  { institutionId: "kang-brigade", course: "Welding & Fabrication", levels: ["NCQF III"] },
  { institutionId: "ngethu-brigade", course: "Welding & Fabrication", levels: ["NCQF III"] },
  { institutionId: "maun-technical-college", course: "Welding & Fabrication", levels: ["NCC"] },
  { institutionId: "palapye-technical-college", course: "Welding & Fabrication", levels: ["NCC"] },
  { institutionId: "shashe-brigade", course: "Welding & Fabrication", levels: ["NCQF III"] },
  { institutionId: "serowe-brigade", course: "Welding & Fabrication", levels: ["NCC"] },
  { institutionId: "jwaneng-technical-college", course: "Welding & Fabrication", levels: ["NCQF III"] },

  // ELECTRONICS
  { institutionId: "maun-technical-college", course: "Electronics", levels: ["NCC"] },

  // TRAVEL & TOURISM
  { institutionId: "maun-technical-college", course: "Travel & Tourism", levels: ["NCQF III"] },

  // AUTO MECHANICS (NCC)
  { institutionId: "kang-brigade", course: "Auto Mechanics", levels: ["NCC"] },
  { institutionId: "maun-technical-college", course: "Auto Mechanics", levels: ["NCC"] },
  { institutionId: "serowe-brigade", course: "Auto Mechanics", levels: ["NCC"] },
  { institutionId: "tswelelopele-brigade", course: "Auto Mechanics", levels: ["NCC"] },
  { institutionId: "madiba-brigades-centre", course: "Auto Mechanics", levels: ["NCQF III"] },

  // LIVESTOCK FARMING & MANAGEMENT
  { institutionId: "barolong-vtc", course: "Livestock Farming & Management", levels: ["NCQF III", "NCQF IV"] },
  { institutionId: "serowe-brigade", course: "Livestock Farming & Management", levels: ["NCQF III", "NCQF IV"] },
  { institutionId: "ghanzi-brigade", course: "Livestock Farming & Management", levels: ["NCQF IV"] },
  { institutionId: "kgalagadi-south-brigade", course: "Livestock Farming & Management", levels: ["NCQF III"] },

  // CLOTHING DESIGN & TECHNOLOGY
  { institutionId: "barolong-vtc", course: "Clothing Design & Technology", levels: ["NCQF III", "NCQF IV"] },
  { institutionId: "mahalapye-brigade", course: "Clothing Design & Technology", levels: ["NCQF III"] },
  { institutionId: "marapong-brigade", course: "Clothing Design & Technology", levels: ["NCQF III"] },
  { institutionId: "maun-technical-college", course: "Clothing Design & Technology", levels: ["NCQF IV"] },
  { institutionId: "moshupa-brigade", course: "Clothing Design & Technology", levels: ["NCQF III", "NCQF IV"] },
  { institutionId: "selebi-phikwe-technical-college", course: "Clothing Design & Technology", levels: ["NCQF III"] },
  { institutionId: "tlokweng-brigade", course: "Clothing Design & Technology", levels: ["NCQF III", "NCQF IV"] },
  { institutionId: "tshwaragano-brigade", course: "Clothing Design & Technology", levels: ["NCQF III"] },

  // CARPENTRY & JOINERY
  { institutionId: "bobonong-brigade", course: "Carpentry & Joinery", levels: ["NCQF III", "NCQF IV"] },
  { institutionId: "gweta-brigade", course: "Carpentry & Joinery", levels: ["NCQF III"] },
  { institutionId: "jwaneng-technical-college", course: "Carpentry & Joinery", levels: ["NCQF III", "NCC", "NCQF IV"] },
  { institutionId: "boteti-brigade", course: "Carpentry & Joinery", levels: ["NCQF III"] },
  { institutionId: "krda", course: "Carpentry & Joinery", levels: ["NCQF III", "NCQF IV"] },
  { institutionId: "lobatse-brigade", course: "Carpentry & Joinery", levels: ["NCQF III"] },
  { institutionId: "madiba-brigades-centre", course: "Carpentry & Joinery", levels: ["NCQF III"] },
  { institutionId: "marobela-brigade", course: "Carpentry & Joinery", levels: ["NCQF III", "NCQF IV"] },
  { institutionId: "nswazwi-brigade", course: "Carpentry & Joinery", levels: ["NCQF III", "NCQF IV"] },
  { institutionId: "okavango-brigade", course: "Carpentry & Joinery", levels: ["NCQF III", "NCQF IV"] },
  { institutionId: "selebi-phikwe-technical-college", course: "Carpentry & Joinery", levels: ["NCQF III"] },
  { institutionId: "shashe-brigade", course: "Carpentry & Joinery", levels: ["NCQF IV"] },
  { institutionId: "serowe-brigade", course: "Carpentry & Joinery", levels: ["NCQF III", "NCQF IV"] },
  { institutionId: "chobe-brigade", course: "Carpentry & Joinery", levels: ["NCQF III"] },
  { institutionId: "tlokweng-brigade", course: "Carpentry & Joinery", levels: ["NCQF III", "NCQF IV"] },
  { institutionId: "tswapong-bokone-brigade", course: "Carpentry & Joinery", levels: ["NCQF III", "NCQF IV"] },
  { institutionId: "tswelelopele-brigade", course: "Carpentry & Joinery", levels: ["NCQF III", "NCQF IV", "NCC"] },
  { institutionId: "tutume-brigade-centre", course: "Carpentry & Joinery", levels: ["NCQF III", "NCQF IV"] },
  { institutionId: "zwenshambe-brigade", course: "Carpentry & Joinery", levels: ["NCQF III"] },
  { institutionId: "kang-brigade", course: "Carpentry & Joinery", levels: ["NCQF III", "NCQF IV"] },
  { institutionId: "palapye-technical-college", course: "Carpentry & Joinery", levels: ["NCC"] },
  { institutionId: "maun-technical-college", course: "Carpentry & Joinery", levels: ["NCQF III"] },

  // ELECTRICAL INSTALLATION & MAINTENANCE
  { institutionId: "ghanzi-brigade", course: "Electrical Installation & Maintenance", levels: ["NCQF III", "NCQF IV"] },
  { institutionId: "kanye-brigade", course: "Electrical Installation & Maintenance", levels: ["NCQF IV"] },
  { institutionId: "jwaneng-technical-college", course: "Electrical Installation & Maintenance", levels: ["NCQF III"] },
  { institutionId: "madiba-brigades-centre", course: "Electrical Installation & Maintenance", levels: ["NCQF IV"] },
  { institutionId: "maun-technical-college", course: "Electrical Installation & Maintenance", levels: ["NCQF IV"] },
  { institutionId: "palapye-technical-college", course: "Electrical Installation & Maintenance", levels: ["NCQF III", "NCC"] },
  { institutionId: "selebi-phikwe-technical-college", course: "Electrical Installation & Maintenance", levels: ["NCQF III"] },

  // PAINTING & DECORATING
  { institutionId: "jwaneng-technical-college", course: "Painting & Decorating", levels: ["NCQF III", "NCC"] },
  { institutionId: "maun-technical-college", course: "Painting & Decorating", levels: ["NCQF III"] },
  { institutionId: "nswazwi-brigade", course: "Painting & Decorating", levels: ["NCQF III"] },
  { institutionId: "palapye-technical-college", course: "Painting & Decorating", levels: ["NCQF III"] },
  { institutionId: "selebi-phikwe-technical-college", course: "Painting & Decorating", levels: ["NCQF III"] },

  // REFRIGERATION, VENTILATION & AIR CONDITIONING
  { institutionId: "kanye-brigade", course: "Refrigeration, Ventilation & Air Conditioning", levels: ["NCQF III"] },

  // HOSPITALITY OPERATIONS
  { institutionId: "maun-technical-college", course: "Hospitality Operations", levels: ["NCQF IV"] },
  { institutionId: "tlokweng-brigade", course: "Hospitality Operations", levels: ["NCQF III", "NCQF IV"] },

  // MAINTENANCE FITTING
  { institutionId: "palapye-technical-college", course: "Maintenance Fitting", levels: ["NCQF III"] },
  { institutionId: "serowe-brigade", course: "Maintenance Fitting", levels: ["NCQF III"] },
  { institutionId: "maun-technical-college", course: "Maintenance Fitting", levels: ["NCQF III"] },

  // PLUMBING AND PIPEFITTING
  { institutionId: "kgatleng-brigade", course: "Plumbing & Pipefitting", levels: ["NCQF III"] },
  { institutionId: "madiba-brigades-centre", course: "Plumbing & Pipefitting", levels: ["NCQF III"] },
  { institutionId: "maun-technical-college", course: "Plumbing & Pipefitting", levels: ["NCQF III"] },
  { institutionId: "palapye-technical-college", course: "Plumbing & Pipefitting", levels: ["NCC"] },
  { institutionId: "jwaneng-technical-college", course: "Plumbing & Pipefitting", levels: ["NCQF III"] },

  // RENEWABLE ENERGY (Solar) — Madiba spot advert
  { institutionId: "madiba-brigades-centre", course: "Renewable Energy (Solar Energy)", levels: ["NCQF III"] },
];

const INTAKE_META = {
  intakeName: "August 2026 Intake",
  ministry: "Ministry of Higher Education",
  department: "Department of Technical & Vocational Education & Training (DTVET)",
  applicationFee: "P50.00 (Non-refundable), payable at all Public TVET institutions",
  ageRequirement: "16–35 years",
  requirements: {
    "NCQF Certificate Level IV": "Applicant must possess NCQF Certificate Level III or equivalent. Duration: 12 months.",
    "NCQF Certificate Level III": "Applicant must be in possession of a minimum of Junior Certificate/NCQF Level II (BGCSE) or equivalent. Duration: 12 months.",
  },
  documentsRequired: [
    "Completed application form",
    "Proof of payment (P50 application fee)",
    "Certified copies of educational certificates",
    "Certified copy of Omang",
    "Valid assessment report (if applying under disadvantaged/special needs category)",
  ],
  officialNote: "DTVET's own printed rule states candidates should apply for ONE PROGRAMME ONLY, with disqualification for non-compliance. This platform improves on that by letting students apply to multiple institutions/programmes, then automatically locking all other pending applications the moment any one institution admits the student — giving students more chances while still guaranteeing only one final admission.",
};

if (typeof module !== "undefined" && module.exports) {
  module.exports = { SEED_INSTITUTIONS, SEED_COURSES, INTAKE_META };
}
