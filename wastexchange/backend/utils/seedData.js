const bcrypt = require('bcryptjs');

const getHashedPassword = (pwd) => bcrypt.hashSync(pwd, 10);
const getHashedAnswer = (ans) => bcrypt.hashSync(ans.trim().toLowerCase(), 10);

const defaultSecurityQuestions = [
  {
    questionId: 'school_name',
    question: 'What was the name of your first school?',
    answerHash: getHashedAnswer('greenwood high')
  },
  {
    questionId: 'childhood_friend',
    question: 'What was the name of your childhood best friend?',
    answerHash: getHashedAnswer('rahul')
  },
  {
    questionId: 'birth_city',
    question: 'What is the name of the city where you were born?',
    answerHash: getHashedAnswer('ahmedabad')
  }
];

const demoUsers = [
  {
    _id: '66d000000000000000000001',
    name: 'Gujarat EcoSynthetics Ltd.',
    email: 'seller@wastexchange.com',
    password: getHashedPassword('password123'),
    organization: 'EcoSynthetics Chemicals & Polymers',
    gstin: '24AAACG1234A1Z5',
    gstVerificationStatus: 'Verified',
    role: 'user',
    isVerified: true,
    isSuspended: false,
    location: 'Ahmedabad, Gujarat',
    contactPhone: '+91 98250 11223',
    procurementPreferences: ['Metals', 'Plastics', 'Chemicals'],
    securityQuestions: defaultSecurityQuestions,
    createdAt: new Date('2026-01-15')
  },
  {
    _id: '66d000000000000000000002',
    name: 'GreenTech Recycling Solutions',
    email: 'buyer@wastexchange.com',
    password: getHashedPassword('password123'),
    organization: 'GreenTech Metals & Polymer Recycling',
    gstin: '24BBBCG5678B1Z2',
    gstVerificationStatus: 'Verified',
    role: 'user',
    isVerified: true,
    isSuspended: false,
    location: 'Surat, Gujarat',
    contactPhone: '+91 98980 44556',
    procurementPreferences: ['Metals', 'Plastics', 'E-Waste'],
    securityQuestions: defaultSecurityQuestions,
    createdAt: new Date('2026-01-20')
  },
  {
    _id: '66d000000000000000000003',
    name: 'System Super Admin',
    email: 'admin@wastexchange.com',
    password: getHashedPassword('admin123'),
    organization: 'ResourceX Governance Authority',
    gstin: '24GOVXX0000A1Z0',
    gstVerificationStatus: 'Verified',
    role: 'admin',
    isVerified: true,
    isSuspended: false,
    location: 'Gandhinagar, Gujarat',
    contactPhone: '+91 90000 00000',
    securityQuestions: defaultSecurityQuestions,
    createdAt: new Date('2026-01-01')
  },
  {
    _id: '66d000000000000000000004',
    name: 'Apex Scrap & Metal Works',
    email: 'apexmetal@example.com',
    password: getHashedPassword('password123'),
    organization: 'Apex Industrial Recycling',
    gstin: '24CCCCG9012C1Z8',
    gstVerificationStatus: 'Verified',
    role: 'user',
    isVerified: true,
    isSuspended: false,
    location: 'Vadodara, Gujarat',
    contactPhone: '+91 97123 99887',
    procurementPreferences: ['Metals', 'Rubber & Tyres'],
    securityQuestions: defaultSecurityQuestions,
    createdAt: new Date('2026-02-01')
  },
  {
    _id: '66d000000000000000000005',
    name: 'Sterling BioEnergy Corp',
    email: 'sterling@example.com',
    password: getHashedPassword('password123'),
    organization: 'Sterling Biofuels & Organic Recyclers',
    gstin: '24DDDCG3456D1Z1',
    gstVerificationStatus: 'Pending Verification',
    role: 'user',
    isVerified: false,
    isSuspended: false,
    location: 'Rajkot, Gujarat',
    contactPhone: '+91 96555 12345',
    procurementPreferences: ['Biomass & Organic', 'Chemicals & Liquids'],
    securityQuestions: defaultSecurityQuestions,
    createdAt: new Date('2026-02-10')
  }
];

const demoWasteListings = [
  {
    _id: '66d100000000000000000001',
    seller: '66d000000000000000000001',
    title: 'High-Grade Heavy Copper Wire Scrap (99.9% Pure)',
    wasteType: 'Metals',
    quantity: 1500,
    unit: 'kg',
    description: 'Clean insulated and stripped high conductivity copper wires from plant electrical upgrade. Moisture free, 99.9% purity certified.',
    location: {
      city: 'Ahmedabad',
      state: 'Gujarat',
      address: 'Plot 42, GIDC Vatva Industrial Area',
      lat: 22.9554,
      lng: 72.6318
    },
    askingPrice: 720,
    openToOffers: true,
    images: [
      'https://images.unsplash.com/photo-1605559424843-9e4c228bf1c2?w=800',
      'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800'
    ],
    status: 'Active',
    viewsCount: 142,
    createdAt: new Date('2026-02-15')
  },
  {
    _id: '66d100000000000000000002',
    seller: '66d000000000000000000001',
    title: 'Industrial HDPE Plastic Drum Granules',
    wasteType: 'Plastics',
    quantity: 3500,
    unit: 'kg',
    description: 'Washed and shredded High-Density Polyethylene from chemical container recycling. Melt flow rate 0.8g/10min.',
    location: {
      city: 'Surat',
      state: 'Gujarat',
      address: 'Hazira Industrial Zone',
      lat: 21.1702,
      lng: 72.8311
    },
    askingPrice: 85,
    openToOffers: true,
    images: [
      'https://images.unsplash.com/photo-1530587191325-3db32d826c18?w=800'
    ],
    status: 'Active',
    viewsCount: 88,
    createdAt: new Date('2026-02-18')
  },
  {
    _id: '66d100000000000000000003',
    seller: '66d000000000000000000001',
    title: 'Industrial Solvent Recovery Residue (Ethanol Blend)',
    wasteType: 'Chemicals & Liquids',
    quantity: 2000,
    unit: 'liters',
    description: 'Spent solvent mixture containing 75% ethanol and 20% ethyl acetate suitable for fuel blending or secondary distillation.',
    location: {
      city: 'Ankleshwar',
      state: 'Gujarat',
      address: 'GIDC Ankleshwar Estate',
      lat: 21.6264,
      lng: 73.0033
    },
    askingPrice: 45,
    openToOffers: false,
    images: [
      'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800'
    ],
    status: 'Pending Verification',
    viewsCount: 19,
    createdAt: new Date('2026-02-25')
  },
  {
    _id: '66d100000000000000000004',
    seller: '66d000000000000000000001',
    title: 'Pressed Shredded Steel Slag & Billet Ends',
    wasteType: 'Metals',
    quantity: 12,
    unit: 'ton',
    description: 'Heavy structural steel offcuts and furnace slag suitable for foundry remelting. Cleaned of oil contaminants.',
    location: {
      city: 'Vadodara',
      state: 'Gujarat',
      address: 'Makarpura Industrial Area',
      lat: 22.2537,
      lng: 73.1979
    },
    askingPrice: 38000,
    openToOffers: true,
    images: [
      'https://images.unsplash.com/photo-1504917595217-d4dc5ebe6122?w=800'
    ],
    status: 'Active',
    viewsCount: 205,
    createdAt: new Date('2026-02-10')
  },
  {
    _id: '66d100000000000000000005',
    seller: '66d000000000000000000001',
    title: 'Post-Industrial Recycled PET Flakes (Clear/Blue)',
    wasteType: 'Plastics',
    quantity: 5000,
    unit: 'kg',
    description: 'Hot-washed high-viscosity recycled PET bottle flakes with < 50ppm moisture, ideal for polyester staple fiber and thermoforming sheets.',
    location: {
      city: 'Surat',
      state: 'Gujarat',
      address: 'Sachin GIDC Industrial Estate',
      lat: 21.0858,
      lng: 72.8837
    },
    askingPrice: 62,
    openToOffers: true,
    images: [
      'https://images.unsplash.com/photo-1530587191325-3db32d826c18?w=800'
    ],
    status: 'Active',
    viewsCount: 95,
    createdAt: new Date('2026-02-22')
  },
  {
    _id: '66d100000000000000000006',
    seller: '66d000000000000000000001',
    title: 'Vulcanized Industrial Crumb Rubber (Mesh 30-40)',
    wasteType: 'Rubber & Tyres',
    quantity: 8000,
    unit: 'kg',
    description: 'Ambient ground truck tyre crumb rubber, 99.8% fiber and steel wire free. Perfect for modified bitumen asphalt and sports flooring.',
    location: {
      city: 'Ahmedabad',
      state: 'Gujarat',
      address: 'Sanand Industrial Estate, Phase 2',
      lat: 22.9912,
      lng: 72.3815
    },
    askingPrice: 28,
    openToOffers: true,
    images: [
      'https://images.unsplash.com/photo-1578844251758-2f71da64c96f?w=800'
    ],
    status: 'Active',
    viewsCount: 110,
    createdAt: new Date('2026-02-20')
  },
  {
    _id: '66d100000000000000000007',
    seller: '66d000000000000000000001',
    title: 'High-Strength Corrugated Cardboard Bales (OCC 11)',
    wasteType: 'Paper & Cardboard',
    quantity: 25,
    unit: 'ton',
    description: 'Baled Old Corrugated Containers (OCC) from logistics warehouse distribution hub. Moisture < 12%, tightly strapped.',
    location: {
      city: 'Vapi',
      state: 'Gujarat',
      address: 'GIDC Industrial Area, Vapi',
      lat: 20.3714,
      lng: 72.9106
    },
    askingPrice: 14500,
    openToOffers: true,
    images: [
      'https://images.unsplash.com/photo-1607613009820-a29f7bb81c04?w=800'
    ],
    status: 'Active',
    viewsCount: 64,
    createdAt: new Date('2026-02-24')
  },
  {
    _id: '66d100000000000000000008',
    seller: '66d000000000000000000001',
    title: 'De-energized Telecom PCB Motherboards (Gold/Copper Rich)',
    wasteType: 'E-Waste',
    quantity: 650,
    unit: 'kg',
    description: 'Grade A electronic circuit boards harvested from data center decommission. Certified e-waste handlers and recyclers only.',
    location: {
      city: 'Vadodara',
      state: 'Gujarat',
      address: 'Savli GIDC Technology Park',
      lat: 22.5601,
      lng: 73.2208
    },
    askingPrice: 1450,
    openToOffers: false,
    images: [
      'https://images.unsplash.com/photo-1518770660439-4636190af475?w=800'
    ],
    status: 'Active',
    viewsCount: 178,
    createdAt: new Date('2026-02-26')
  },

  // === METALS (3 Additional Listings) ===
  {
    _id: '66d100000000000000000101',
    seller: '66d000000000000000000004',
    title: 'CNC Brass Turning & Boring Swarf (CuZn37 Free-Cutting)',
    wasteType: 'Metals',
    quantity: 2200,
    unit: 'kg',
    description: 'Dry, centrifuge-deoiled golden brass turning curls and boring chips collected from automated CNC component machining lines.',
    location: {
      city: 'Jamnagar',
      state: 'Gujarat',
      address: 'Shankar Tekri Brass Industrial Estate, Phase 2',
      lat: 22.4562,
      lng: 70.0577
    },
    askingPrice: 410,
    openToOffers: true,
    images: ['/images/metals_brass_turnings.jpg'],
    status: 'Active',
    viewsCount: 94,
    createdAt: new Date('2026-03-01')
  },
  {
    _id: '66d100000000000000000102',
    seller: '66d000000000000000000001',
    title: '6063 Extruded Aluminum Profile Offcuts (Mill Finish)',
    wasteType: 'Metals',
    quantity: 4800,
    unit: 'kg',
    description: 'Clean, unpainted 6063-T5 aluminum architectural extrusion crop ends and window section trimmings bundled for remelt.',
    location: {
      city: 'Rajkot',
      state: 'Gujarat',
      address: 'Metoda GIDC Gate 3, Kalawad Road',
      lat: 22.2382,
      lng: 70.6644
    },
    askingPrice: 192,
    openToOffers: true,
    images: ['/images/aluminum_extrusions.png'],
    status: 'Active',
    viewsCount: 118,
    createdAt: new Date('2026-03-02')
  },
  {
    _id: '66d100000000000000000103',
    seller: '66d000000000000000000002',
    title: 'Bright Bare Copper Busbar & Armature Winding Scrap',
    wasteType: 'Metals',
    quantity: 1250,
    unit: 'kg',
    description: 'Uncoated electrolytic copper busbar offcuts and stripped transformer winding coils free of solder or varnish contamination.',
    location: {
      city: 'Surat',
      state: 'Gujarat',
      address: 'Pandesara GIDC Industrial Corridor',
      lat: 21.1489,
      lng: 72.8335
    },
    askingPrice: 745,
    openToOffers: true,
    images: ['/images/copper_wire.png'],
    status: 'Active',
    viewsCount: 162,
    createdAt: new Date('2026-03-03')
  },

  // === PLASTICS (3 Additional Listings) ===
  {
    _id: '66d100000000000000000104',
    seller: '66d000000000000000000001',
    title: 'Compressed Polypropylene (PP) Woven Raffia Bag Bales',
    wasteType: 'Plastics',
    quantity: 7500,
    unit: 'kg',
    description: 'Tightly baled post-industrial white and blue PP woven jumbo & fertilizer sacks, moisture below 2%, ready for pelletizing.',
    location: {
      city: 'Morbi',
      state: 'Gujarat',
      address: '8A National Highway Polymer Zone',
      lat: 22.8173,
      lng: 70.8377
    },
    askingPrice: 54,
    openToOffers: true,
    images: ['/images/plastics_pp_raffia.jpg'],
    status: 'Active',
    viewsCount: 77,
    createdAt: new Date('2026-03-01')
  },
  {
    _id: '66d100000000000000000105',
    seller: '66d000000000000000000004',
    title: 'Rigid Grey uPVC Pipe Cutoffs & Extrusion Regrind',
    wasteType: 'Plastics',
    quantity: 4200,
    unit: 'kg',
    description: 'Sorted lead-free grey rigid uPVC plumbing pipe ends and factory extrusion startup regrind packed in FIBC jumbo bags.',
    location: {
      city: 'Vadodara',
      state: 'Gujarat',
      address: 'Por Ramangamdi GIDC Industrial Estate',
      lat: 22.1422,
      lng: 73.1753
    },
    askingPrice: 48,
    openToOffers: true,
    images: ['/images/plastics_pvc_pipes.jpg'],
    status: 'Active',
    viewsCount: 65,
    createdAt: new Date('2026-03-02')
  },
  {
    _id: '66d100000000000000000106',
    seller: '66d000000000000000000002',
    title: 'Baled Clear & Light-Blue PET Beverage Bottle Grade A',
    wasteType: 'Plastics',
    quantity: 6200,
    unit: 'kg',
    description: 'De-capped and colour-sorted clear PET bottle bales with < 1% PVC/label content, ideal for food-grade rPET flake lines.',
    location: {
      city: 'Surat',
      state: 'Gujarat',
      address: 'Ichhapore GIDC Recycling Hub',
      lat: 21.1865,
      lng: 72.7368
    },
    askingPrice: 59,
    openToOffers: true,
    images: ['/images/pet_bottles.png'],
    status: 'Active',
    viewsCount: 109,
    createdAt: new Date('2026-03-03')
  },

  // === CHEMICALS & LIQUIDS (3 Listings) ===
  {
    _id: '66d100000000000000000107',
    seller: '66d000000000000000000001',
    title: 'Spent Caustic Soda Lye (NaOH 18-22% Aqueous Solution)',
    wasteType: 'Chemicals & Liquids',
    quantity: 15000,
    unit: 'liters',
    description: 'Recovered alkaline scrubbing caustic lye stored in UN-certified 1000L IBC totes, suitable for effluent neutralization or ETP.',
    location: {
      city: 'Ankleshwar',
      state: 'Gujarat',
      address: 'Plot 714, GIDC Ankleshwar Chemical Zone',
      lat: 21.6285,
      lng: 73.0125
    },
    askingPrice: 14,
    openToOffers: true,
    images: ['/images/chemicals_caustic_lye.jpg'],
    status: 'Active',
    viewsCount: 83,
    createdAt: new Date('2026-03-01')
  },
  {
    _id: '66d100000000000000000108',
    seller: '66d000000000000000000004',
    title: 'Recovered Monoethylene Glycol (MEG) Chiller Fluid',
    wasteType: 'Chemicals & Liquids',
    quantity: 25,
    unit: 'barrels',
    description: 'Used industrial HVAC heat-transfer glycol blend in sealed 210L HDPE drums; 72% MEG concentration verified by GC assay.',
    location: {
      city: 'Bharuch',
      state: 'Gujarat',
      address: 'Dahej SEZ Part 2, Bharuch',
      lat: 21.7098,
      lng: 72.5924
    },
    askingPrice: 6200,
    openToOffers: true,
    images: ['/images/solvent_drums.png'],
    status: 'Active',
    viewsCount: 54,
    createdAt: new Date('2026-03-02')
  },
  {
    _id: '66d100000000000000000109',
    seller: '66d000000000000000000001',
    title: 'Spent Mixed Ethyl Acetate & IPA Printing Wash Solvent',
    wasteType: 'Chemicals & Liquids',
    quantity: 35,
    unit: 'barrels',
    description: 'Clean flexographic printing wash solvent mixture suitable for thin-film vacuum distillation recovery. Supplied in 200L drums.',
    location: {
      city: 'Vapi',
      state: 'Gujarat',
      address: 'Phase 3 Chemical Estate, GIDC Vapi',
      lat: 20.3692,
      lng: 72.9218
    },
    askingPrice: 5400,
    openToOffers: false,
    images: ['/images/solvent_drums.png', '/images/chemicals_caustic_lye.jpg'],
    status: 'Active',
    viewsCount: 68,
    createdAt: new Date('2026-03-03')
  },

  // === TEXTILES & FIBERS (3 Listings) ===
  {
    _id: '66d100000000000000000110',
    seller: '66d000000000000000000002',
    title: '100% Combed Cotton Hosiery Cutting Clips (White & Pastel)',
    wasteType: 'Textiles & Fibers',
    quantity: 5500,
    unit: 'kg',
    description: 'Pre-consumer knitted combed cotton garment cutting clips sorted by light shades, free of synthetics, pressed in 250kg bales.',
    location: {
      city: 'Ahmedabad',
      state: 'Gujarat',
      address: 'Narol Textile Industrial Corridor',
      lat: 22.9612,
      lng: 72.5892
    },
    askingPrice: 42,
    openToOffers: true,
    images: ['/images/textiles_cotton_clips.jpg'],
    status: 'Active',
    viewsCount: 91,
    createdAt: new Date('2026-03-01')
  },
  {
    _id: '66d100000000000000000111',
    seller: '66d000000000000000000001',
    title: 'Pre-Consumer Indigo Denim Selvedge & Fabric Offcuts',
    wasteType: 'Textiles & Fibers',
    quantity: 8000,
    unit: 'kg',
    description: '10-14 oz cotton-rich indigo denim weaving selvedge and cutting room scraps ready for mechanical fiber garnetting.',
    location: {
      city: 'Ahmedabad',
      state: 'Gujarat',
      address: 'Aslali Textile & Logistics Park',
      lat: 22.9255,
      lng: 72.6011
    },
    askingPrice: 31,
    openToOffers: true,
    images: ['/images/textiles_denim_shred.jpg'],
    status: 'Active',
    viewsCount: 112,
    createdAt: new Date('2026-03-02')
  },
  {
    _id: '66d100000000000000000112',
    seller: '66d000000000000000000004',
    title: 'Industrial Cotton Mill Wiping Rags & Loom Sweeps',
    wasteType: 'Textiles & Fibers',
    quantity: 3200,
    unit: 'kg',
    description: 'Absorbent mixed cotton textile remnants and weaving loom ends baled for industrial wiper conversion or shoddy yarn.',
    location: {
      city: 'Surat',
      state: 'Gujarat',
      address: 'Kadodara Textile Processing Belt',
      lat: 21.1745,
      lng: 72.9489
    },
    askingPrice: 28,
    openToOffers: true,
    images: ['/images/cotton_rags.png'],
    status: 'Active',
    viewsCount: 74,
    createdAt: new Date('2026-03-03')
  },

  // === PAPER & CARDBOARD (3 Additional Listings) ===
  {
    _id: '66d100000000000000000113',
    seller: '66d000000000000000000001',
    title: 'Virgin Kraft Paper Mill Side-Trim Reels & Core Offcuts',
    wasteType: 'Paper & Cardboard',
    quantity: 14,
    unit: 'ton',
    description: 'Uncoated high-BF brown kraft paper side-trim rolls and heavy spiral tube cores from corrugation plant production.',
    location: {
      city: 'Vapi',
      state: 'Gujarat',
      address: 'GIDC Phase 2 Paper & Packaging Zone',
      lat: 20.3765,
      lng: 72.9154
    },
    askingPrice: 21500,
    openToOffers: true,
    images: ['/images/paper_kraft_rolls.jpg'],
    status: 'Active',
    viewsCount: 86,
    createdAt: new Date('2026-03-01')
  },
  {
    _id: '66d100000000000000000114',
    seller: '66d000000000000000000002',
    title: 'Shredded White Sorted Office Paper (SOP Grade Bales)',
    wasteType: 'Paper & Cardboard',
    quantity: 9,
    unit: 'ton',
    description: 'Bright white A4 ledger and copier paper trimmings free of carbon or plastic bindings, compressed into 500kg wire-tied bales.',
    location: {
      city: 'Ahmedabad',
      state: 'Gujarat',
      address: 'Changodar GIDC Industrial Hub',
      lat: 22.9225,
      lng: 72.4352
    },
    askingPrice: 19000,
    openToOffers: true,
    images: ['/images/paper_office_sop.jpg'],
    status: 'Active',
    viewsCount: 79,
    createdAt: new Date('2026-03-02')
  },
  {
    _id: '66d100000000000000000115',
    seller: '66d000000000000000000004',
    title: 'Double-Wall Corrugated Carton Bales (OCC 12 Export Grade)',
    wasteType: 'Paper & Cardboard',
    quantity: 18,
    unit: 'ton',
    description: 'Clean warehouse-sourced double-wall corrugated boxes baled with < 10% moisture and zero food/oil contamination.',
    location: {
      city: 'Surat',
      state: 'Gujarat',
      address: 'Kim GIDC Logistics & Packaging Park',
      lat: 21.4041,
      lng: 72.9261
    },
    askingPrice: 15200,
    openToOffers: true,
    images: ['/images/cardboard_bales.png'],
    status: 'Active',
    viewsCount: 97,
    createdAt: new Date('2026-03-03')
  },

  // === RUBBER & TYRES (3 Additional Listings) ===
  {
    _id: '66d100000000000000000116',
    seller: '66d000000000000000000004',
    title: 'Whole End-of-Life OTR Mining & Tractor Tyres (Pyrolysis Grade)',
    wasteType: 'Rubber & Tyres',
    quantity: 22,
    unit: 'ton',
    description: 'Heavy-duty nylon and steel-belted OTR earthmover and agricultural tractor tyres graded for continuous pyrolysis or shredding.',
    location: {
      city: 'Mundra',
      state: 'Gujarat',
      address: 'Mundra Port Industrial Logistics Park, Kutch',
      lat: 22.8396,
      lng: 69.7213
    },
    askingPrice: 16500,
    openToOffers: true,
    images: ['/images/rubber_otr_tyres.jpg'],
    status: 'Active',
    viewsCount: 114,
    createdAt: new Date('2026-03-01')
  },
  {
    _id: '66d100000000000000000117',
    seller: '66d000000000000000000001',
    title: 'Decommissioned Steel-Cord Industrial Conveyor Belt Rolls',
    wasteType: 'Rubber & Tyres',
    quantity: 1400,
    unit: 'meters',
    description: 'Heavy 12mm-18mm thick industrial quarry conveyor belt coils (1000mm width) suitable for rubber mat fabrication or reclaim.',
    location: {
      city: 'Bhavnagar',
      state: 'Gujarat',
      address: 'Chitra GIDC Industrial Area',
      lat: 21.7418,
      lng: 72.1039
    },
    askingPrice: 165,
    openToOffers: true,
    images: ['/images/rubber_conveyor_belts.jpg'],
    status: 'Active',
    viewsCount: 88,
    createdAt: new Date('2026-03-02')
  },
  {
    _id: '66d100000000000000000118',
    seller: '66d000000000000000000002',
    title: 'Shredded Radial Truck Tyre Chips (50mm TDF Grade)',
    wasteType: 'Rubber & Tyres',
    quantity: 15,
    unit: 'ton',
    description: 'Primary-shredded radial truck tyre chips (50x50mm) ideal for cement kiln Tyre Derived Fuel (TDF) co-processing.',
    location: {
      city: 'Halol',
      state: 'Gujarat',
      address: 'GIDC Halol Automotive Belt',
      lat: 22.5027,
      lng: 73.4701
    },
    askingPrice: 11800,
    openToOffers: true,
    images: ['/images/rubber_tyres.png'],
    status: 'Active',
    viewsCount: 72,
    createdAt: new Date('2026-03-03')
  },

  // === E-WASTE (3 Additional Listings) ===
  {
    _id: '66d100000000000000000119',
    seller: '66d000000000000000000002',
    title: 'Decommissioned Enterprise Server Motherboards & Backplanes',
    wasteType: 'E-Waste',
    quantity: 420,
    unit: 'pieces',
    description: 'High-yield dual-socket server PCB boards and backplanes from certified data center refresh. CPCB-authorized recyclers only.',
    location: {
      city: 'Gandhinagar',
      state: 'Gujarat',
      address: 'GIFT City IT & Electronics Zone',
      lat: 23.1604,
      lng: 72.6838
    },
    askingPrice: 1250,
    openToOffers: false,
    images: ['/images/ewaste_boards.png'],
    status: 'Active',
    viewsCount: 153,
    createdAt: new Date('2026-03-01')
  },
  {
    _id: '66d100000000000000000120',
    seller: '66d000000000000000000004',
    title: 'Industrial PLC Control Cards & Gold-Finger RAM Modules',
    wasteType: 'E-Waste',
    quantity: 850,
    unit: 'kg',
    description: 'Sorted automation controller PCBs, gold-plated edge connectors, and telecom rack cards packed in antistatic containers.',
    location: {
      city: 'Vadodara',
      state: 'Gujarat',
      address: 'Waghodia GIDC Electronics Cluster',
      lat: 22.2991,
      lng: 73.3897
    },
    askingPrice: 1680,
    openToOffers: true,
    images: ['/images/ewaste_boards.png'],
    status: 'Active',
    viewsCount: 129,
    createdAt: new Date('2026-03-02')
  },
  {
    _id: '66d100000000000000000121',
    seller: '66d000000000000000000001',
    title: 'Obsolete Industrial Power Supply Units & SMPS Circuit Boards',
    wasteType: 'E-Waste',
    quantity: 1400,
    unit: 'kg',
    description: 'Medium-grade SMPS boards, copper choke coils, and aluminum heat-sink assemblies from factory switchgear upgrades.',
    location: {
      city: 'Surat',
      state: 'Gujarat',
      address: 'Sachin GIDC E-Waste Collection Hub',
      lat: 21.0891,
      lng: 72.8812
    },
    askingPrice: 460,
    openToOffers: true,
    images: ['/images/ewaste_boards.png'],
    status: 'Active',
    viewsCount: 84,
    createdAt: new Date('2026-03-03')
  },

  // === BIOMASS & ORGANIC (3 Listings) ===
  {
    _id: '66d100000000000000000122',
    seller: '66d000000000000000000001',
    title: 'Compressed Groundnut Shell & Mustard Husk Biomass Briquettes',
    wasteType: 'Biomass & Organic',
    quantity: 30,
    unit: 'ton',
    description: '90mm cylindrical industrial boiler briquettes (4,150 kcal/kg GCV, < 8% moisture, < 6% ash) ready for steam boilers.',
    location: {
      city: 'Rajkot',
      state: 'Gujarat',
      address: 'Gondal Agro-Processing Estate',
      lat: 21.9619,
      lng: 70.7923
    },
    askingPrice: 7800,
    openToOffers: true,
    images: ['/images/biomass_pellets.png'],
    status: 'Active',
    viewsCount: 102,
    createdAt: new Date('2026-03-01')
  },
  {
    _id: '66d100000000000000000123',
    seller: '66d000000000000000000002',
    title: 'Dehydrated Brewery & Grain Processing Spent Husk Cake',
    wasteType: 'Biomass & Organic',
    quantity: 16,
    unit: 'ton',
    description: 'Low-moisture dried grain husk and spent malted meal packed in 500kg FIBC bags for biogas digesters or composting.',
    location: {
      city: 'Mehsana',
      state: 'Gujarat',
      address: 'Dediyasan GIDC Agro Park',
      lat: 23.6061,
      lng: 72.3712
    },
    askingPrice: 6500,
    openToOffers: true,
    images: ['/images/biomass_spent_grain.jpg'],
    status: 'Active',
    viewsCount: 67,
    createdAt: new Date('2026-03-02')
  },
  {
    _id: '66d100000000000000000124',
    seller: '66d000000000000000000004',
    title: 'Densified Sawdust & Agro-Waste 8mm Wood Fuel Pellets',
    wasteType: 'Biomass & Organic',
    quantity: 24,
    unit: 'ton',
    description: 'High-density 8mm binder-free biomass pellets (< 3% ash content) suitable for automated hot-air generators and thermic heaters.',
    location: {
      city: 'Surat',
      state: 'Gujarat',
      address: 'Olpad Agro-Biofuel Depot',
      lat: 21.3371,
      lng: 72.7524
    },
    askingPrice: 9200,
    openToOffers: true,
    images: ['/images/biomass_pellets.png'],
    status: 'Active',
    viewsCount: 93,
    createdAt: new Date('2026-03-03')
  },

  // === GLASS (3 Listings) ===
  {
    _id: '66d100000000000000000125',
    seller: '66d000000000000000000001',
    title: 'Furnace-Ready Mixed Flint & Green Glass Cullet (Washed)',
    wasteType: 'Glass',
    quantity: 20,
    unit: 'ton',
    description: 'Crushed 10-40mm bottle glass cullet washed of labels and ferrous caps, ready for container glass furnace batching.',
    location: {
      city: 'Surat',
      state: 'Gujarat',
      address: 'Kosamba Glass Industrial Zone',
      lat: 21.4664,
      lng: 72.9562
    },
    askingPrice: 4800,
    openToOffers: true,
    images: ['/images/glass_cullet.png'],
    status: 'Active',
    viewsCount: 71,
    createdAt: new Date('2026-03-01')
  },
  {
    _id: '66d100000000000000000126',
    seller: '66d000000000000000000004',
    title: 'Pharmaceutical Type-I Borosilicate Vial & Ampoule Cullet',
    wasteType: 'Glass',
    quantity: 12,
    unit: 'ton',
    description: 'Clean high-purity neutral borosilicate glass cullet from pharma vial reject lines, free of rubber stoppers or aluminum seals.',
    location: {
      city: 'Ankleshwar',
      state: 'Gujarat',
      address: 'Panoli GIDC Pharma Packaging Belt',
      lat: 21.5641,
      lng: 72.9905
    },
    askingPrice: 6400,
    openToOffers: true,
    images: ['/images/glass_cullet.png'],
    status: 'Active',
    viewsCount: 58,
    createdAt: new Date('2026-03-02')
  },
  {
    _id: '66d100000000000000000127',
    seller: '66d000000000000000000002',
    title: 'Clear Architectural Float Glass Trim & Mirror Edge Cullet',
    wasteType: 'Glass',
    quantity: 15,
    unit: 'ton',
    description: 'Uncoated low-iron float glass trimming offcuts from solar panel and facade fabrication units, stored in steel skip bins.',
    location: {
      city: 'Ahmedabad',
      state: 'Gujarat',
      address: 'Bavla Kerala GIDC Glass Cluster',
      lat: 22.8384,
      lng: 72.3621
    },
    askingPrice: 3900,
    openToOffers: true,
    images: ['/images/glass_cullet.png'],
    status: 'Active',
    viewsCount: 64,
    createdAt: new Date('2026-03-03')
  },

  // === WOOD WASTE (3 Listings) ===
  {
    _id: '66d100000000000000000128',
    seller: '66d000000000000000000002',
    title: 'Heat-Treated Pine & Hardwood Broken Export Pallets',
    wasteType: 'Wood Waste',
    quantity: 850,
    unit: 'pieces',
    description: 'ISPM-15 stamped dismantled pinewood and hardwood pallets from import machinery crating, ideal for repair or wood chipping.',
    location: {
      city: 'Gandhidham',
      state: 'Gujarat',
      address: 'Kandla Timber & Port Logistics Zone',
      lat: 23.0753,
      lng: 70.1337
    },
    askingPrice: 185,
    openToOffers: true,
    images: ['/images/wood_pallets.png'],
    status: 'Active',
    viewsCount: 89,
    createdAt: new Date('2026-03-01')
  },
  {
    _id: '66d100000000000000000129',
    seller: '66d000000000000000000004',
    title: 'Untreated Timber Crate Planks & Sawmill Offcut Slabs',
    wasteType: 'Wood Waste',
    quantity: 18,
    unit: 'ton',
    description: 'Dry untreated softwood crate battens and structural dunnage lumber free of chemical preservatives or paint.',
    location: {
      city: 'Surat',
      state: 'Gujarat',
      address: 'Hazira Port Timber & Logistics Yard',
      lat: 21.1192,
      lng: 72.6512
    },
    askingPrice: 5200,
    openToOffers: true,
    images: ['/images/wood_pallets.png'],
    status: 'Active',
    viewsCount: 61,
    createdAt: new Date('2026-03-02')
  },
  {
    _id: '66d100000000000000000130',
    seller: '66d000000000000000000001',
    title: 'Industrial Packing Crate Plywood & Particleboard Offcuts',
    wasteType: 'Wood Waste',
    quantity: 11,
    unit: 'ton',
    description: 'Clean commercial-grade plywood and blockboard sheet trimmings stacked on pallets for particleboard or boiler feedstock.',
    location: {
      city: 'Vadodara',
      state: 'Gujarat',
      address: 'Ranoli GIDC Industrial Estate',
      lat: 22.3982,
      lng: 73.1329
    },
    askingPrice: 6400,
    openToOffers: true,
    images: ['/images/wood_pallets.png'],
    status: 'Active',
    viewsCount: 53,
    createdAt: new Date('2026-03-03')
  },

  // === CONSTRUCTION & DEMOLITION (3 Listings) ===
  {
    _id: '66d100000000000000000131',
    seller: '66d000000000000000000004',
    title: 'Screened Recycled Concrete Aggregate (RCA 20-40mm)',
    wasteType: 'Construction & Demolition',
    quantity: 60,
    unit: 'ton',
    description: 'Crushed and magnetically separated RCC demolition concrete aggregate screened to 20-40mm for road sub-base and backfilling.',
    location: {
      city: 'Ahmedabad',
      state: 'Gujarat',
      address: 'Dholera SIR Infra Material Yard',
      lat: 22.2485,
      lng: 72.1926
    },
    askingPrice: 680,
    openToOffers: true,
    images: ['/images/concrete_rubble.png'],
    status: 'Active',
    viewsCount: 116,
    createdAt: new Date('2026-03-01')
  },
  {
    _id: '66d100000000000000000132',
    seller: '66d000000000000000000001',
    title: 'Fired Ceramic & Vitrified Tile Kiln Rejects (Grog Grade)',
    wasteType: 'Construction & Demolition',
    quantity: 40,
    unit: 'ton',
    description: 'Broken fired vitrified tile rejects and red clay brick rubble ideal for ceramic grog crushing or terrazzo aggregate.',
    location: {
      city: 'Morbi',
      state: 'Gujarat',
      address: 'Jetpar Road Ceramic Cluster, Morbi',
      lat: 22.8614,
      lng: 70.8752
    },
    askingPrice: 950,
    openToOffers: true,
    images: ['/images/concrete_rubble.png'],
    status: 'Active',
    viewsCount: 74,
    createdAt: new Date('2026-03-02')
  },
  {
    _id: '66d100000000000000000133',
    seller: '66d000000000000000000002',
    title: 'Crushed Masonry & Asphalt Milling Sub-Base Rubble',
    wasteType: 'Construction & Demolition',
    quantity: 55,
    unit: 'ton',
    description: 'Processed demolition brickbat and reclaimed asphalt pavement (RAP) mix suitable for industrial yard leveling and paving.',
    location: {
      city: 'Surat',
      state: 'Gujarat',
      address: 'Magdalla Port Infra Yard',
      lat: 21.1432,
      lng: 72.7581
    },
    askingPrice: 740,
    openToOffers: true,
    images: ['/images/concrete_rubble.png'],
    status: 'Active',
    viewsCount: 68,
    createdAt: new Date('2026-03-03')
  },

  // === HOUSEHOLD & RECYCLABLE (3 Listings) ===
  {
    _id: '66d100000000000000000134',
    seller: '66d000000000000000000002',
    title: 'Dismantled Domestic White-Goods Plastics & Motor Scrap',
    wasteType: 'Household & Recyclable',
    quantity: 3400,
    unit: 'kg',
    description: 'MRF-sorted washing machine ABS tubs, refrigerator HIPS liners, and stripped copper-wound small appliance motors in cages.',
    location: {
      city: 'Vadodara',
      state: 'Gujarat',
      address: 'Makarpura Municipal MRF Hub',
      lat: 22.2415,
      lng: 73.1892
    },
    askingPrice: 52,
    openToOffers: true,
    images: ['/images/household_mixed_appliances.jpg'],
    status: 'Active',
    viewsCount: 91,
    createdAt: new Date('2026-03-01')
  },
  {
    _id: '66d100000000000000000135',
    seller: '66d000000000000000000001',
    title: 'Sorted Post-Consumer Beverage PET & Milk Jug Bales',
    wasteType: 'Household & Recyclable',
    quantity: 4800,
    unit: 'kg',
    description: 'Curbside-recovered and washed household PET bottles and HDPE dairy jugs baled at our automated sorting facility.',
    location: {
      city: 'Surat',
      state: 'Gujarat',
      address: 'Bhatar MRF Recycling Center',
      lat: 21.1618,
      lng: 72.8114
    },
    askingPrice: 44,
    openToOffers: true,
    images: ['/images/pet_bottles.png'],
    status: 'Active',
    viewsCount: 82,
    createdAt: new Date('2026-03-02')
  },
  {
    _id: '66d100000000000000000136',
    seller: '66d000000000000000000004',
    title: 'Segregated Household Mixed Appliance & E-Scrap Lot',
    wasteType: 'Household & Recyclable',
    quantity: 2900,
    unit: 'kg',
    description: 'Segregated microwave chassis, ceiling fan stators, and durable household polymer casings ready for secondary recovery.',
    location: {
      city: 'Ahmedabad',
      state: 'Gujarat',
      address: 'Pirana Resource Recovery Complex',
      lat: 22.9821,
      lng: 72.5642
    },
    askingPrice: 49,
    openToOffers: true,
    images: ['/images/household_mixed_appliances.jpg'],
    status: 'Active',
    viewsCount: 76,
    createdAt: new Date('2026-03-03')
  },

  // === OTHER (3 Listings) ===
  {
    _id: '66d100000000000000000137',
    seller: '66d000000000000000000001',
    title: 'Dry Electrostatic Precipitator (ESP) Boiler Fly Ash',
    wasteType: 'Other',
    quantity: 80,
    unit: 'ton',
    description: 'Fine pozzolanic coal-fired captive power boiler fly ash (< 1% LOI) packed in 1-ton FIBC spout bags for RMC & fly-ash bricks.',
    location: {
      city: 'Jamnagar',
      state: 'Gujarat',
      address: 'Sikka Thermal Power Industrial Corridor',
      lat: 22.4294,
      lng: 69.8398
    },
    askingPrice: 520,
    openToOffers: true,
    images: ['/images/other_fly_ash.jpg'],
    status: 'Active',
    viewsCount: 108,
    createdAt: new Date('2026-03-01')
  },
  {
    _id: '66d100000000000000000138',
    seller: '66d000000000000000000004',
    title: 'Industrial Baghouse Silica Fume & Foundry Filter Dust',
    wasteType: 'Other',
    quantity: 25,
    unit: 'ton',
    description: 'High-silica micro-fine industrial dust captured in baghouse collectors, packed in sealed jumbo bags for cement blending.',
    location: {
      city: 'Bharuch',
      state: 'Gujarat',
      address: 'Jhagadia GIDC Industrial Estate',
      lat: 21.6468,
      lng: 73.1492
    },
    askingPrice: 1350,
    openToOffers: true,
    images: ['/images/other_fly_ash.jpg'],
    status: 'Active',
    viewsCount: 62,
    createdAt: new Date('2026-03-02')
  },
  {
    _id: '66d100000000000000000139',
    seller: '66d000000000000000000002',
    title: 'Captive Boiler Bottom Ash & Calcined Lime Residue',
    wasteType: 'Other',
    quantity: 45,
    unit: 'ton',
    description: 'Sieved dry captive power plant mineral ash residue in bulk jumbo bags suitable for brick kiln and geotechnical stabilization.',
    location: {
      city: 'Surat',
      state: 'Gujarat',
      address: 'Hazira Industrial Power Corridor',
      lat: 21.1325,
      lng: 72.6481
    },
    askingPrice: 610,
    openToOffers: true,
    images: ['/images/other_fly_ash.jpg'],
    status: 'Active',
    viewsCount: 59,
    createdAt: new Date('2026-03-03')
  }
];

const demoAuctions = [
  {
    _id: '66d200000000000000000001',
    seller: '66d000000000000000000001',
    machineName: 'Caterpillar 500kW Heavy Duty Industrial Diesel Generator Set',
    specifications: '3-Phase 415V 50Hz Caterpillar CAT C15 Engine, Soundproof Enclosure, Automatic Transfer Switch (ATS) included.',
    condition: 'Like New',
    usageHours: 1250,
    photos: [
      'https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=800',
      'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=800'
    ],
    reservePrice: 1850000,
    minBidIncrement: 25000,
    currentHighestBid: 1950000,
    winningBidder: '66d000000000000000000002',
    startTime: new Date(Date.now() - 24 * 3600 * 1000),
    endTime: new Date(Date.now() + 48 * 3600 * 1000),
    status: 'Active',
    location: { city: 'Vadodara', state: 'Gujarat' },
    createdAt: new Date('2026-02-01')
  },
  {
    _id: '66d200000000000000000002',
    seller: '66d000000000000000000001',
    machineName: 'CNC Heavy Lathe Machine - Mazak Quick Turn 350',
    specifications: 'Maximum Swing 750mm, Turning Length 1500mm, 30kW Spindle Drive, SmoothG CNC Controls.',
    condition: 'Good',
    usageHours: 4800,
    photos: [
      'https://images.unsplash.com/photo-1563986768609-322da13575f3?w=800'
    ],
    reservePrice: 2400000,
    minBidIncrement: 50000,
    currentHighestBid: 2400000,
    winningBidder: '66d000000000000000000004',
    startTime: new Date(Date.now() - 5 * 24 * 3600 * 1000),
    endTime: new Date(Date.now() + 12 * 3600 * 1000),
    status: 'Active',
    location: { city: 'Ahmedabad', state: 'Gujarat' },
    createdAt: new Date('2026-02-05')
  }
];

const demoOrders = [
  {
    _id: '66d300000000000000000001',
    orderNumber: 'ORD-984120',
    buyer: '66d000000000000000000002',
    seller: '66d000000000000000000001',
    itemType: 'Waste',
    wasteListing: '66d100000000000000000001',
    quantity: 1000,
    totalAmount: 720000,
    status: 'In Transit',
    escrowStatus: 'Held In Escrow',
    shippingAddress: {
      address: 'Plot 104, GreenTech Recycle Hub',
      city: 'Surat',
      state: 'Gujarat',
      pincode: '395003'
    },
    statusHistory: [
      { status: 'Placed', updatedAt: new Date('2026-02-20'), note: 'Order placed by GreenTech Recycling' },
      { status: 'Verified', updatedAt: new Date('2026-02-21'), note: 'Escrow payment verified' },
      { status: 'Confirmed', updatedAt: new Date('2026-02-21'), note: 'Seller dispatched batch' },
      { status: 'In Transit', updatedAt: new Date('2026-02-22'), note: 'Shipment dispatched via Logistics Corp' }
    ],
    createdAt: new Date('2026-02-20')
  }
];

const demoComplaints = [
  {
    _id: '66e000000000000000000001',
    complaintNumber: 'CMP-492108',
    complainant: '66d000000000000000000002', // Buyer: GreenTech
    complainantRole: 'Buyer',
    targetUser: '66d000000000000000000001', // Seller: Gujarat EcoSynthetics
    targetRole: 'Industry',
    targetName: 'EcoSynthetics Chemicals & Polymers',
    targetEmail: 'seller@wastexchange.com',
    targetPhone: '+91 98250 11223',
    relatedOrder: '66d300000000000000000001',
    relatedOrderNumber: 'ORD-984120',
    category: 'Delayed Dispatch or Non-Delivery',
    priority: 'High',
    subject: 'Consignment tracking unresponsive for 3 days on ORD-984120',
    description: 'We deposited ₹7,20,000 into Escrow 4 days ago. Dispatch tracking details have not been provided by the seller and truck driver phone number is switched off.',
    status: 'Pending',
    adminNotes: '',
    resolution: '',
    createdAt: new Date('2026-02-23')
  },
  {
    _id: '66e000000000000000000002',
    complaintNumber: 'CMP-783912',
    complainant: '66d000000000000000000001', // Industry: Gujarat EcoSynthetics
    complainantRole: 'Industry',
    targetUser: '66d000000000000000000002', // Buyer: GreenTech
    targetRole: 'Buyer',
    targetName: 'GreenTech Metals & Polymer Recycling',
    targetEmail: 'buyer@wastexchange.com',
    targetPhone: '+91 98980 44556',
    relatedOrder: null,
    relatedOrderNumber: '',
    category: 'Payment / Escrow Acceptance Delay',
    priority: 'Medium',
    subject: 'Buyer delayed gate pass authorization for scrap pickup',
    description: 'The buyer transporter arrived at our industrial gate 48 hours late without standard safety compliance gear, delaying our plant loading operations.',
    status: 'In Review',
    adminNotes: 'Contacted buyer logistics desk. Transporter re-scheduled with PPE compliance.',
    resolution: '',
    createdAt: new Date('2026-02-22')
  }
];

module.exports = {
  demoUsers,
  demoWasteListings,
  demoAuctions,
  demoOrders,
  demoComplaints
};
