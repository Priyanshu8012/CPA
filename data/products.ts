export type ProductCategory =
  | "Tablets & Capsules"
  | "Syrups & Suspensions"
  | "Injections"
  | "Ointments & Creams"
  | "Surgical & Diagnostics"
  | "Ayurvedic & OTC";

export interface Product {
  id: string;
  name: string;
  composition: string;
  manufacturer: string;
  category: ProductCategory;
  packSize: string;
  mrp: number;
  ptr: number;
  gstPercent: 5 | 12;
  inStock: boolean;
  featured?: boolean;
  image: string;
  hsnCode: string;
  batchNo: string;
  expiryDate: string;
  storage: string;
  prescriptionRequired: boolean;
  schemeOffer?: string;
  description: string;
  uses: string[];
  dosageInfo: string;
  safetyNotes: string[];
}

export const CATEGORIES: {
  name: ProductCategory;
  description: string;
  countLabel: string;
}[] = [
  {
    name: "Tablets & Capsules",
    description: "Antibiotics, analgesics, cardiac & diabetic formulations",
    countLabel: "450+ SKUs",
  },
  {
    name: "Syrups & Suspensions",
    description: "Pediatric, cough, antacid & multivitamin liquids",
    countLabel: "180+ SKUs",
  },
  {
    name: "Injections",
    description: "IV/IM vials, ampoules & cold-chain critical care",
    countLabel: "120+ SKUs",
  },
  {
    name: "Ointments & Creams",
    description: "Dermatology, antifungal & pain-relief topicals",
    countLabel: "95+ SKUs",
  },
  {
    name: "Surgical & Diagnostics",
    description: "Gloves, syringes, bandages, glucometers & strips",
    countLabel: "210+ SKUs",
  },
  {
    name: "Ayurvedic & OTC",
    description: "Immunity boosters, balms, digestives & wellness",
    countLabel: "160+ SKUs",
  },
];

export const PRODUCTS: Product[] = [
  {
    id: "cp-001",
    name: "Amoxyclav 625 Duo",
    composition: "Amoxycillin 500mg + Clavulanic Acid 125mg",
    manufacturer: "Cipla Ltd.",
    category: "Tablets & Capsules",
    packSize: "10x10 Tabs",
    mrp: 223.0,
    ptr: 158.5,
    gstPercent: 12,
    inStock: true,
    featured: true,
    image: "/images/products/tablets.jpg",
    hsnCode: "30041020",
    batchNo: "CP26A04",
    expiryDate: "09/2028",
    storage: "Store below 25°C in a cool, dry place away from moisture.",
    prescriptionRequired: true,
    schemeOffer: "10+1 Free Box on Bulk Order",
    description:
      "Amoxyclav 625 Duo is a broad-spectrum penicillin antibiotic combination containing Amoxycillin and Clavulanic Acid (beta-lactamase inhibitor) effective against resistant bacterial infections.",
    uses: [
      "Upper and lower respiratory tract infections (sinusitis, bronchitis, pneumonia)",
      "Urinary tract infections (UTIs)",
      "Skin, soft tissue, and dental infections",
      "Ear infections (otitis media)",
    ],
    dosageInfo:
      "To be dispensed strictly against a registered medical practitioner's prescription. Commonly prescribed at the start of a meal to enhance absorption and minimize GI discomfort.",
    safetyNotes: [
      "Contraindicated in patients with known penicillin or beta-lactam hypersensitivity.",
      "Monitor liver function in patients with hepatic impairment.",
      "Complete the full prescribed course to prevent antibiotic resistance.",
    ],
  },
  {
    id: "cp-002",
    name: "Pan-D Capsule PR",
    composition: "Pantoprazole 40mg + Domperidone 30mg SR",
    manufacturer: "Alkem Laboratories",
    category: "Tablets & Capsules",
    packSize: "15 Caps",
    mrp: 210.0,
    ptr: 149.0,
    gstPercent: 12,
    inStock: true,
    featured: true,
    image: "/images/products/tablets.jpg",
    hsnCode: "30049099",
    batchNo: "AK26D19",
    expiryDate: "11/2028",
    storage: "Store below 25°C, protected from light and moisture.",
    prescriptionRequired: true,
    schemeOffer: "5% Extra Cash Discount on 20 Strips",
    description:
      "Pan-D Capsule PR combines a proton pump inhibitor (Pantoprazole) with a prokinetic agent (Domperidone Sustained Release) for fast and sustained relief from acid reflux and dyspepsia.",
    uses: [
      "Gastroesophageal reflux disease (GERD) and acid reflux",
      "Peptic and duodenal ulcer management",
      "Heartburn, nausea, and bloating associated with gastritis",
    ],
    dosageInfo:
      "Typically taken once daily on an empty stomach, 30–45 minutes before breakfast, swallowed whole without crushing or chewing.",
    safetyNotes: [
      "Use with caution in patients with cardiac arrhythmia or QT prolongation.",
      "Long-term PPI therapy should be periodically reviewed by a physician.",
    ],
  },
  {
    id: "cp-003",
    name: "Dolo 650",
    composition: "Paracetamol 650mg IP",
    manufacturer: "Micro Labs Ltd.",
    category: "Tablets & Capsules",
    packSize: "15 Tabs",
    mrp: 33.75,
    ptr: 24.2,
    gstPercent: 12,
    inStock: true,
    featured: true,
    image: "/images/products/tablets.jpg",
    hsnCode: "30049099",
    batchNo: "ML26P88",
    expiryDate: "01/2029",
    storage: "Store in a cool, dry place below 30°C.",
    prescriptionRequired: false,
    description:
      "Dolo 650 is a widely trusted antipyretic and analgesic formulation containing Paracetamol 650mg IP for effective fever reduction and mild-to-moderate pain relief.",
    uses: [
      "Fever management in viral and bacterial illnesses",
      "Headache, migraine, toothache, and body ache",
      "Post-vaccination fever and musculoskeletal pain",
    ],
    dosageInfo:
      "Standard adult dose is 1 tablet every 6–8 hours as needed, not exceeding 4 tablets (2600mg–4000mg max clinical limit) in 24 hours.",
    safetyNotes: [
      "Avoid concurrent use with other paracetamol-containing products.",
      "Caution in patients with severe hepatic impairment or chronic alcohol use.",
    ],
  },
  {
    id: "cp-004",
    name: "Azithral 500",
    composition: "Azithromycin 500mg IP",
    manufacturer: "Alembic Pharma",
    category: "Tablets & Capsules",
    packSize: "5 Tabs",
    mrp: 131.5,
    ptr: 94.0,
    gstPercent: 12,
    inStock: true,
    image: "/images/products/tablets.jpg",
    hsnCode: "30042019",
    batchNo: "AL26Z12",
    expiryDate: "07/2028",
    storage: "Store below 30°C in dry conditions.",
    prescriptionRequired: true,
    description:
      "Azithral 500 is a macrolide antibiotic offering once-daily dosing convenience and high tissue penetration for respiratory and soft-tissue bacterial infections.",
    uses: [
      "Community-acquired pneumonia and acute bronchitis",
      "Pharyngitis, tonsillitis, and sinusitis",
      "Uncomplicated skin and soft-tissue infections",
    ],
    dosageInfo:
      "Dispense on valid prescription. Typically prescribed once daily for 3 to 5 days.",
    safetyNotes: [
      "Monitor patients with known macrolide allergy or QT interval prolongation.",
      "Separate administration from aluminium/magnesium antacids by at least 2 hours.",
    ],
  },
  {
    id: "cp-005",
    name: "Ascoril LS Syrup",
    composition: "Ambroxol + Levosalbutamol + Guaiphenesin",
    manufacturer: "Glenmark Pharma",
    category: "Syrups & Suspensions",
    packSize: "100 ml Bottle",
    mrp: 128.0,
    ptr: 91.5,
    gstPercent: 12,
    inStock: true,
    featured: true,
    image: "/images/products/syrup.jpg",
    hsnCode: "30049099",
    batchNo: "GM26C41",
    expiryDate: "06/2028",
    storage: "Store below 25°C. Keep bottle tightly closed; do not freeze.",
    prescriptionRequired: true,
    description:
      "Ascoril LS Syrup is a triple-action bronchodilator and mucolytic expectorant formulated to relieve productive cough, chest congestion, and bronchospasm.",
    uses: [
      "Productive (wet) cough with thick mucus",
      "Acute and chronic bronchitis",
      "Bronchial asthma and COPD-associated congestion",
    ],
    dosageInfo:
      "Shake well before use. Measure with the provided graduated dosing cap as directed by the physician.",
    safetyNotes: [
      "Use with caution in patients with hypertension, hyperthyroidism, or cardiac disorders.",
      "Keep out of reach of children.",
    ],
  },
  {
    id: "cp-006",
    name: "Digene Gel Mint",
    composition: "Magnesium Hydroxide + Simethicone + Aluminium Hydroxide",
    manufacturer: "Abbott India",
    category: "Syrups & Suspensions",
    packSize: "200 ml Bottle",
    mrp: 155.0,
    ptr: 112.0,
    gstPercent: 12,
    inStock: true,
    image: "/images/products/syrup.jpg",
    hsnCode: "30049099",
    batchNo: "AB26G07",
    expiryDate: "10/2028",
    storage: "Store at room temperature below 30°C. Do not freeze.",
    prescriptionRequired: false,
    description:
      "Digene Gel Mint is a fast-acting sugar-free antacid and antiflatulent suspension providing rapid relief from acidity, gas, and indigestion.",
    uses: [
      "Hyperacidity and heartburn",
      "Gas, bloating, and sour stomach",
      "Gastritis and dyspepsia relief",
    ],
    dosageInfo:
      "Shake bottle well before use. Typically 2 teaspoons (10 ml) after meals or at bedtime.",
    safetyNotes: [
      "Avoid taking within 2 hours of oral antibiotics or iron supplements.",
      "Consult a doctor before use in severe renal impairment.",
    ],
  },
  {
    id: "cp-007",
    name: "Monocef 1g Injection",
    composition: "Ceftriaxone Sodium 1000mg IP",
    manufacturer: "Aristo Pharma",
    category: "Injections",
    packSize: "1 Vial + WFI",
    mrp: 68.5,
    ptr: 46.8,
    gstPercent: 12,
    inStock: true,
    featured: true,
    image: "/images/products/injection.jpg",
    hsnCode: "30041090",
    batchNo: "AR26M55",
    expiryDate: "05/2028",
    storage: "Store below 25°C, protected from light. Use reconstituted solution immediately.",
    prescriptionRequired: true,
    schemeOffer: "Hospital Institutional Rate Available",
    description:
      "Monocef 1g is a third-generation cephalosporin parenteral antibiotic supplied with Sterile Water for Injection (WFI) for IV/IM hospital and clinical administration.",
    uses: [
      "Severe respiratory, urinary, and intra-abdominal infections",
      "Meningitis, sepsis, and surgical prophylaxis",
      "Typhoid (enteric fever) and bone/joint infections",
    ],
    dosageInfo:
      "For IV or deep IM administration only by a qualified healthcare professional after reconstitution.",
    safetyNotes: [
      "Contraindicated in cephalosporin-allergic patients and premature neonates with hyperbilirubinemia.",
      "Do not mix with calcium-containing IV solutions.",
    ],
  },
  {
    id: "cp-008",
    name: "Insulin Glargine 100 IU",
    composition: "Recombinant Insulin Glargine (Cold Chain)",
    manufacturer: "Biocon Biologics",
    category: "Injections",
    packSize: "3 ml Cartridge",
    mrp: 640.0,
    ptr: 475.0,
    gstPercent: 5,
    inStock: false,
    image: "/images/products/injection.jpg",
    hsnCode: "30043110",
    batchNo: "BC26I03",
    expiryDate: "04/2028",
    storage: "Cold Chain Required: Store refrigerated at 2°C – 8°C. Do not freeze.",
    prescriptionRequired: true,
    description:
      "Long-acting basal insulin analog providing steady 24-hour glycemic control for Type 1 and Type 2 diabetes mellitus, handled under strict cold-chain logistics.",
    uses: [
      "Type 1 Diabetes Mellitus in adults and pediatric patients",
      "Type 2 Diabetes Mellitus requiring basal insulin therapy",
    ],
    dosageInfo:
      "Administer subcutaneously once daily at the same time each day. Never administer intravenously.",
    safetyNotes: [
      "Monitor blood glucose regularly to prevent hypoglycemia.",
      "Maintain strict 2°C – 8°C cold chain during transit and pharmacy storage.",
    ],
  },
  {
    id: "cp-009",
    name: "Volini Pain Relief Gel",
    composition: "Diclofenac Diethylamine + Linseed Oil + Methyl Salicylate",
    manufacturer: "Sun Pharma",
    category: "Ointments & Creams",
    packSize: "75 g Tube",
    mrp: 245.0,
    ptr: 176.0,
    gstPercent: 12,
    inStock: true,
    image: "/images/products/ointment.jpg",
    hsnCode: "30049099",
    batchNo: "SP26V22",
    expiryDate: "12/2028",
    storage: "Store below 30°C. Keep tube tightly capped; do not freeze.",
    prescriptionRequired: false,
    description:
      "Volini Gel is a quick-absorbing topical NSAID formulation designed to penetrate deep into joints and muscles for targeted relief from pain and inflammation.",
    uses: [
      "Backache, neck stiffness, and shoulder pain",
      "Sprains, strains, and sports injuries",
      "Osteoarthritis joint pain",
    ],
    dosageInfo:
      "For external use only. Apply gently on the affected area 3–4 times daily.",
    safetyNotes: [
      "Do not apply on open wounds, cuts, or mucous membranes.",
      "Wash hands after application unless hands are the treated area.",
    ],
  },
  {
    id: "cp-010",
    name: "Candid-B Cream",
    composition: "Clotrimazole 1% + Beclomethasone 0.025%",
    manufacturer: "Glenmark Pharma",
    category: "Ointments & Creams",
    packSize: "20 g Tube",
    mrp: 148.0,
    ptr: 106.5,
    gstPercent: 12,
    inStock: true,
    image: "/images/products/ointment.jpg",
    hsnCode: "30043200",
    batchNo: "GM26B18",
    expiryDate: "08/2028",
    storage: "Store below 25°C away from direct sunlight.",
    prescriptionRequired: true,
    description:
      "Candid-B Cream combines a broad-spectrum antifungal (Clotrimazole) with a topical corticosteroid (Beclomethasone) to treat fungal skin infections accompanied by inflammation and itching.",
    uses: [
      "Inflamed fungal skin infections (ringworm, athlete's foot, jock itch)",
      "Eczematous dermatitis with secondary fungal involvement",
    ],
    dosageInfo:
      "Apply a thin layer to the clean, dry affected area twice daily as prescribed.",
    safetyNotes: [
      "For external dermatological use only; avoid contact with eyes.",
      "Do not use for prolonged periods without medical supervision.",
    ],
  },
  {
    id: "cp-011",
    name: "Accu-Chek Active Strips",
    composition: "Blood Glucose Test Strips",
    manufacturer: "Roche Diagnostics",
    category: "Surgical & Diagnostics",
    packSize: "50 Strips Box",
    mrp: 1099.0,
    ptr: 835.0,
    gstPercent: 12,
    inStock: true,
    featured: true,
    image: "/images/products/diagnostics.jpg",
    hsnCode: "38220090",
    batchNo: "RD26A91",
    expiryDate: "10/2027",
    storage: "Store in original closed vial between 2°C – 30°C in a dry place.",
    prescriptionRequired: false,
    schemeOffer: "High-Margin Diagnostic Best Seller",
    description:
      "Accu-Chek Active Blood Glucose Test Strips deliver fast, laboratory-accurate capillary blood sugar readings when used with Accu-Chek Active glucometers.",
    uses: [
      "Self-monitoring of blood glucose (SMBG) at home and clinics",
      "Routine diabetes screening and glycemic tracking",
    ],
    dosageInfo:
      "Use a fresh strip for each test. Close vial cap immediately after removing a strip.",
    safetyNotes: [
      "Do not use strips past the printed expiration date.",
      "Single-use diagnostic consumable.",
    ],
  },
  {
    id: "cp-012",
    name: "Liv.52 DS Tablets",
    composition: "Himsra + Kasani Herbal Hepatoprotective",
    manufacturer: "Himalaya Wellness",
    category: "Ayurvedic & OTC",
    packSize: "60 Tabs Bottle",
    mrp: 195.0,
    ptr: 142.0,
    gstPercent: 12,
    inStock: true,
    image: "/images/products/ayurvedic.jpg",
    hsnCode: "30049011",
    batchNo: "HW26L34",
    expiryDate: "02/2029",
    storage: "Store in a cool, dry place away from direct sunlight.",
    prescriptionRequired: false,
    description:
      "Liv.52 DS is a double-strength Ayurvedic hepatoprotective formulation that supports liver cell regeneration, improves appetite, and protects against hepatic toxins.",
    uses: [
      "Supportive care in fatty liver and viral hepatitis",
      "Appetite loss and sluggish liver function",
      "Protection against drug-induced hepatotoxicity",
    ],
    dosageInfo:
      "Typically 1–2 tablets twice daily with water, or as directed by a healthcare practitioner.",
    safetyNotes: [
      "Keep bottle tightly sealed after use.",
      "Consult a physician during pregnancy or lactation.",
    ],
  },
  {
    id: "cp-013",
    name: "Nephro-Plus Capsules",
    composition: "Alpha Ketoanalogue + Essential Amino Acids",
    manufacturer: "ALNICHE",
    category: "Tablets & Capsules",
    packSize: "10x10 Tabs",
    mrp: 480.0,
    ptr: 345.0,
    gstPercent: 12,
    inStock: true,
    image: "/images/products/tablets.jpg",
    hsnCode: "30049099",
    batchNo: "AN26N11",
    expiryDate: "09/2028",
    storage: "Store below 25°C in a cool, dry place.",
    prescriptionRequired: true,
    description:
      "Specialized renal nutrition therapy formulated by Alniche Lifesciences to support chronic kidney disease management.",
    uses: [
      "Nutritional support in chronic kidney disease (CKD)",
      "Protein metabolism support on low-protein diet",
    ],
    dosageInfo: "To be taken strictly as prescribed by a nephrologist.",
    safetyNotes: [
      "Monitor serum calcium levels periodically.",
      "Contraindicated in hypercalcemia.",
    ],
  },
  {
    id: "cp-014",
    name: "Lancet-D3 60K Softgel",
    composition: "Cholecalciferol (Vitamin D3) 60,000 IU",
    manufacturer: "LANCER",
    category: "Tablets & Capsules",
    packSize: "4 Softgels",
    mrp: 135.0,
    ptr: 92.0,
    gstPercent: 12,
    inStock: true,
    image: "/images/products/tablets.jpg",
    hsnCode: "30045090",
    batchNo: "LN26D05",
    expiryDate: "12/2028",
    storage: "Store below 25°C away from direct sunlight.",
    prescriptionRequired: false,
    description:
      "High-potency Vitamin D3 softgel capsules from Lancer for rapid correction of Vitamin D deficiency and bone health support.",
    uses: [
      "Vitamin D3 deficiency & insufficiency",
      "Osteoporosis & bone mineral density support",
    ],
    dosageInfo: "1 softgel once weekly for 8 weeks, or as directed by physician.",
    safetyNotes: ["Do not exceed recommended weekly dosage."],
  },
  {
    id: "cp-015",
    name: "Adsil-Rab DSR",
    composition: "Rabeprazole 20mg + Domperidone 30mg SR",
    manufacturer: "ADSILA",
    category: "Tablets & Capsules",
    packSize: "10x10 Caps",
    mrp: 195.0,
    ptr: 132.0,
    gstPercent: 12,
    inStock: true,
    image: "/images/products/tablets.jpg",
    hsnCode: "30049099",
    batchNo: "AD26R08",
    expiryDate: "08/2028",
    storage: "Store in a cool, dry place below 25°C.",
    prescriptionRequired: true,
    description:
      "Sustained-release gastro-protective capsule from Adsila Organics for 24-hour acid control and antiemetic relief.",
    uses: [
      "GERD, erosive esophagitis, and acid peptic disorders",
      "Nausea and epigastric fullness",
    ],
    dosageInfo: "1 capsule daily before breakfast.",
    safetyNotes: ["Swallow whole; do not open or chew capsule."],
  },
  {
    id: "cp-016",
    name: "Moxikind-CV 625",
    composition: "Amoxycillin 500mg + Clavulanic Acid 125mg",
    manufacturer: "MANKIND",
    category: "Tablets & Capsules",
    packSize: "10 Tabs",
    mrp: 204.0,
    ptr: 146.0,
    gstPercent: 12,
    inStock: true,
    image: "/images/products/tablets.jpg",
    hsnCode: "30041020",
    batchNo: "MK26M31",
    expiryDate: "10/2028",
    storage: "Store below 25°C in a dry place.",
    prescriptionRequired: true,
    description:
      "Trusted beta-lactamase stable antibiotic from Mankind Pharma for respiratory, ENT, and soft-tissue infections.",
    uses: [
      "Acute bacterial sinusitis and bronchitis",
      "Dental and urinary tract infections",
    ],
    dosageInfo: "Dispense strictly on valid medical prescription.",
    safetyNotes: ["Check for penicillin allergy prior to dispensing."],
  },
  {
    id: "cp-017",
    name: "Gluconorm-G1 Forte",
    composition: "Glimepiride 1mg + Metformin 1000mg SR",
    manufacturer: "Lupin",
    category: "Tablets & Capsules",
    packSize: "15 Tabs",
    mrp: 188.0,
    ptr: 136.5,
    gstPercent: 12,
    inStock: true,
    image: "/images/products/tablets.jpg",
    hsnCode: "30049099",
    batchNo: "LP26G14",
    expiryDate: "11/2028",
    storage: "Store below 30°C in dry conditions.",
    prescriptionRequired: true,
    description:
      "Dual-action oral antidiabetic formulation from Lupin for effective glycemic control in Type 2 Diabetes Mellitus.",
    uses: [
      "Type 2 Diabetes Mellitus management alongside diet and exercise",
    ],
    dosageInfo: "Typically taken once daily with the first main meal.",
    safetyNotes: ["Monitor blood glucose to avoid hypoglycemia."],
  },
  {
    id: "cp-018",
    name: "Aurum-Vit Multivitamin Syrup",
    composition: "Lycopene + Multivitamins + Multiminerals",
    manufacturer: "AURUM LIFESCIENCES",
    category: "Syrups & Suspensions",
    packSize: "200 ml Bottle",
    mrp: 175.0,
    ptr: 122.0,
    gstPercent: 12,
    inStock: true,
    image: "/images/products/syrup.jpg",
    hsnCode: "30045090",
    batchNo: "AU26V09",
    expiryDate: "07/2028",
    storage: "Store below 25°C away from direct light.",
    prescriptionRequired: false,
    description:
      "Antioxidant-rich daily nutritional supplement syrup from Aurum Lifesciences for immunity and convalescence.",
    uses: [
      "General weakness, fatigue, and nutritional deficiency",
      "Post-illness recovery and immunity support",
    ],
    dosageInfo: "1–2 teaspoons daily after meals.",
    safetyNotes: ["Shake well before use."],
  },
];
