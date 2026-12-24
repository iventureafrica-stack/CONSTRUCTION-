export type ProjectCategory =
  | 'All'
  | 'Installation'
  | 'Shaft Works'
  | 'Modernization'
  | 'Maintenance';

export interface HeroSlide {
  id: string;
  image: string;
  alt: string;
  caption: string;
  tag: string;
}

export interface ServiceItem {
  id: string;
  number: string;
  title: string;
  shortDesc: string;
  fullDesc: string;
  image: string;
  imageAlt: string;
  deliverables: string[];
  scopeLabel: string;
  specs: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  category: Exclude<ProjectCategory, 'All'>;
  buildingType: string;
  image: string;
  imageAlt: string;
  summary: string;
  challenge: string;
  solution: string;
  highlights: { label: string; value: string }[];
}

export interface TeamEntry {
  id: string;
  name: string;
  role: string;
  isNamedLeader: boolean;
  image: string;
  imageAlt: string;
  bio: string;
  focus: string;
}

export interface InsightItem {
  id: string;
  category: string;
  title: string;
  excerpt: string;
  readTime: string;
  image: string;
  imageAlt: string;
  body: string[];
}

export interface FieldCraftItem {
  id: string;
  image: string;
  alt: string;
  discipline: string;
  title: string;
  caption: string;
  objectPosition: string;
  panVariant: 'lr' | 'rl' | 'up' | 'diag';
  spanClass: string;
  aspectClass: string;
}

export const PHOTOS = {
  cabServicing: '/assets/aistudio/images__14__0dfc0580.jpg',
  shaftAlignment: '/assets/aistudio/images__12__040bfc09.jpg',
  shaftOverhead: '/assets/aistudio/images__11__2203e6b0.jpg',
  brickRetrofit: '/assets/aistudio/images__13__aafc8e1a.jpg',
  steelWelding: '/assets/aistudio/images__8__75fbfd5c.jpg',
  siteEngineers: '/assets/aistudio/images__10__511281be.jpg',
  fieldEngineerPhoto: '/assets/aistudio/images__7__27d6f5d1.jpg',
  siteCoordinatorPhoto: '/assets/aistudio/images__9__4f90eee7.jpg',
  blueprintDesk:
    '/assets/aistudio/hands-engineer-working-blueprint-construction-concept-engineering-tools-vintage-tone-retro-filter-effect-soft-focus-selective-focus_d46fc73c.jpg',
  rebarTying: '/assets/aistudio/steel-bar-site-construction_2806c072.jpg',
  glassBuildingCoord:
    '/assets/aistudio/young-black-race-man-with-blueprint-stading-near-glass-building_ad585abe.jpg',
  dramaticShaftUp: '/assets/aistudio/shaft-elevator-shot-from_6c59aeae.jpg',
  excavationPit:
    '/assets/aistudio/heavy-machines-construction-workers-working-building_9ce3d89a.jpg',
  industrialSteelCore:
    '/assets/aistudio/glommy-grunge-narrow-steel-room-concept_6f860285.jpg',
} as const;

export const FIELD_CRAFT_ITEMS: FieldCraftItem[] = [
  {
    id: 'craft-shaft-vertical',
    image: PHOTOS.dramaticShaftUp,
    alt: 'Low-angle view looking straight up a dark architectural steel elevator shaft toward a geometric skylight',
    discipline: 'Hoistway Geometry',
    title: 'Vertical Shaft Sightline',
    caption:
      'Continuous plumb clearances from pit base to skylight beam govern guide-rail alignment and ride smoothness.',
    objectPosition: '46% 32%',
    panVariant: 'up',
    spanClass: 'lg:col-span-5 lg:row-span-2',
    aspectClass: 'aspect-[4/5] lg:aspect-auto lg:h-full min-h-[340px] lg:min-h-[540px]',
  },
  {
    id: 'craft-excavation-pit',
    image: PHOTOS.excavationPit,
    alt: 'Excavators and construction crew preparing a reinforced concrete foundation pit with steel rebar mat',
    discipline: 'Civil Works',
    title: 'Foundation Pit Excavation',
    caption:
      'Heavy excavation, dewatering checks, and bottom rebar mats prepared before core formwork rises.',
    objectPosition: '50% 58%',
    panVariant: 'lr',
    spanClass: 'lg:col-span-7',
    aspectClass: 'aspect-[16/10] sm:aspect-[16/9]',
  },
  {
    id: 'craft-rebar-tying',
    image: PHOTOS.rebarTying,
    alt: 'Close-up of gloved construction worker tying structural steel reinforcement bar with yellow pliers',
    discipline: 'Structural Core',
    title: 'Reinforcement & Anchor Cage',
    caption:
      'Tied steel rebar cages establish structural load paths for pit walls, buffer mounts, and threshold beams.',
    objectPosition: '58% 46%',
    panVariant: 'rl',
    spanClass: 'sm:col-span-1 lg:col-span-4',
    aspectClass: 'aspect-[4/3]',
  },
  {
    id: 'craft-blueprint-desk',
    image: PHOTOS.blueprintDesk,
    alt: 'Engineer hands reviewing architectural shaft blueprints with divider compass and white hard hat',
    discipline: 'Design Review',
    title: 'Hoistway Drawing Verification',
    caption:
      'Checking shaft width, pit depth, and overhead clearances on architectural drawings before fabrication.',
    objectPosition: '58% 58%',
    panVariant: 'diag',
    spanClass: 'sm:col-span-1 lg:col-span-3',
    aspectClass: 'aspect-[4/3]',
  },
  {
    id: 'craft-steel-core',
    image: PHOTOS.industrialSteelCore,
    alt: 'Narrow steel-framed stairwell and hoistway enclosure illuminated by a warm amber work lamp',
    discipline: 'Core Retrofit',
    title: 'Legacy Steel Enclosure',
    caption:
      'Assessing existing steel framing and narrow clearances during occupied building modernization.',
    objectPosition: '52% 40%',
    panVariant: 'lr',
    spanClass: 'lg:col-span-7',
    aspectClass: 'aspect-[16/9]',
  },
  {
    id: 'craft-facade-coord',
    image: PHOTOS.glassBuildingCoord,
    alt: 'Site coordinator wearing a white hard hat and high-visibility vest holding rolled blueprints outside a modern glass building',
    discipline: 'Pre-Install Coordination',
    title: 'Glass-Facade Core Walkthrough',
    caption:
      'Aligning architectural glazing lines, lobby access, and lift delivery sequences with site teams.',
    objectPosition: '50% 22%',
    panVariant: 'rl',
    spanClass: 'lg:col-span-5',
    aspectClass: 'aspect-[4/3] lg:aspect-auto lg:h-full min-h-[260px]',
  },
];

export const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'slide-dramatic-shaft',
    image: PHOTOS.dramaticShaftUp,
    alt: 'Low-angle architectural view looking up a steel elevator shaft toward a bright geometric skylight',
    tag: 'Hoistway Architecture',
    caption: 'Vertical shaft framing and skylight-lit guide rail clearances',
  },
  {
    id: 'slide-alignment',
    image: PHOTOS.shaftAlignment,
    alt: 'Elevonic engineers checking elevator landing door alignment with a laser level',
    tag: 'Shaft Alignment',
    caption: 'Optical landing frame verification prior to rail installation',
  },
  {
    id: 'slide-excavation',
    image: PHOTOS.excavationPit,
    alt: 'Heavy excavators and crew preparing a deep reinforced concrete foundation pit with steel rebar',
    tag: 'Pit & Civil Core',
    caption: 'Excavation, drainage, and structural rebar mat preparation',
  },
  {
    id: 'slide-cab',
    image: PHOTOS.cabServicing,
    alt: 'Elevonic technician servicing brushed stainless steel elevator cab ceiling and floor display',
    tag: 'Cab Commissioning',
    caption: 'Stainless steel cab ceiling lighting and floor display fit-out',
  },
  {
    id: 'slide-steel',
    image: PHOTOS.steelWelding,
    alt: 'Welder fabricating heavy-gauge structural steel elevator shaft beams',
    tag: 'Steel Fabrication',
    caption: 'Structural steel hoistway welding and bracket assembly',
  },
];

export const SERVICES: ServiceItem[] = [
  {
    id: 'passenger-commercial',
    number: '01',
    title: 'Passenger & Commercial Elevators',
    shortDesc:
      'Supply, rigging, and commissioning of machine-room-less and traction lifts for offices, hospitals, and residential buildings.',
    fullDesc:
      'From initial shaft layout review to cab interior installation and final safety load testing, our teams deliver dependable elevator systems matched to your building traffic and layout.',
    image: PHOTOS.cabServicing,
    imageAlt:
      'Elevonic technician servicing brushed stainless steel elevator cab ceiling and floor display',
    deliverables: [
      'Shaft layout drawings and preliminary sizing',
      'Traction and machine-room-less lift installation',
      'Brushed stainless steel and custom cab interiors',
      'Control programming and safety load testing',
    ],
    scopeLabel: 'New builds & core fit-outs',
    specs: 'Passenger · Hospital bed · Residential · Commercial',
  },
  {
    id: 'shaft-steelwork',
    number: '02',
    title: 'Shaft Construction & Steel Hoistways',
    shortDesc:
      'Fabrication and erection of self-supporting structural steel shafts, rail brackets, pit preparation, and lifting beams.',
    fullDesc:
      'We construct plumb, load-rated hoistways for both new construction and external retrofit cores. Every weld, anchor bolt, and divider beam is checked before mechanical guide rails are installed.',
    image: PHOTOS.steelWelding,
    imageAlt:
      'Welder fabricating structural steel elevator shaft framing wearing protective gear',
    deliverables: [
      'Self-supporting structural steel shaft towers',
      'Reinforced pit framing and waterproofing coordination',
      'Laser-plumb guide rail bracket mounting',
      'Structural welding and joint inspection',
    ],
    scopeLabel: 'Internal & external hoistways',
    specs: 'Structural steel · Concrete cores · Divider beams',
  },
  {
    id: 'modernization',
    number: '03',
    title: 'Modernization & Core Retrofits',
    shortDesc:
      'Upgrading masonry and concrete shafts with modern drives, safety landing doors, and refreshed cab controls.',
    fullDesc:
      'Extend the working life of existing lift cores without major demolition. Phased retrofit schedules help limit occupant disruption while aging drives, doors, and panels are replaced.',
    image: PHOTOS.brickRetrofit,
    imageAlt:
      'Technician inside masonry elevator shaft aligning upgraded landing doors and guide rails',
    deliverables: [
      'Controller and variable-frequency drive upgrades',
      'Landing door and safety interlock replacement',
      'LED cab lighting and tactile operating panels',
      'Phased floor-by-floor handover planning',
    ],
    scopeLabel: 'Occupied building upgrades',
    specs: 'Masonry shafts · Legacy core retrofits · Drive swaps',
  },
  {
    id: 'alignment-maintenance',
    number: '04',
    title: 'Alignment, Inspection & Maintenance',
    shortDesc:
      'Scheduled preventive servicing, guide-rail alignment checks, safety testing, and responsive repair support.',
    fullDesc:
      'Service agreements pair routine mechanical and electrical inspections with spare-parts planning for traction drives, door operators, ropes, and landing interlocks.',
    image: PHOTOS.shaftOverhead,
    imageAlt:
      'Overhead view inside concrete elevator shaft showing technician inspecting guide rails',
    deliverables: [
      'Routine mechanical and electrical inspection logs',
      'Optical rail alignment and ride-quality checks',
      'Annual safety and load certification support',
      'Preventive repairs and spare-parts replacement',
    ],
    scopeLabel: 'Ongoing service agreements',
    specs: 'Preventive care · Fault diagnostics · Safety checks',
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'commercial-lift-bank',
    title: 'Commercial Tower Lift Bank',
    category: 'Installation',
    buildingType: 'Commercial Office',
    image: PHOTOS.cabServicing,
    imageAlt:
      'Elevonic technician inspecting finished stainless steel elevator cab ceiling',
    summary:
      'Brushed stainless steel passenger cab installation featuring digital floor displays, ceiling LED panels, and traction drive commissioning.',
    challenge:
      'Compact core clearances inside a multi-story commercial building required slimline door headers and staged hoistway deliveries.',
    solution:
      'Pre-assembled landing frames off-site and plumbed counterweighted rails using laser reference lines before final cab fit-out.',
    highlights: [
      { label: 'Scope', value: 'Supply & install' },
      { label: 'Cab Finish', value: 'Brushed steel' },
      { label: 'Drive', value: 'Traction' },
      { label: 'Testing', value: 'Load certified' },
    ],
  },
  {
    id: 'clinical-core-alignment',
    title: 'Healthcare Shaft Alignment',
    category: 'Shaft Works',
    buildingType: 'Hospital / Clinical',
    image: PHOTOS.shaftAlignment,
    imageAlt:
      'Two engineers using a laser level to verify elevator shaft landing alignment',
    summary:
      'Laser-plumb landing door alignment and guide-rail bracket setting for deep clinical elevator shafts.',
    challenge:
      'Hospital bed-lift thresholds require smooth, level sills and quiet rail mounting adjacent to patient care areas.',
    solution:
      'Verified every landing opening with optical lasers and mounted vibration-isolated rail brackets prior to final threshold grouting.',
    highlights: [
      { label: 'Scope', value: 'Alignment & framing' },
      { label: 'Threshold', value: 'Level sill' },
      { label: 'Survey', value: 'Optical laser' },
      { label: 'Use', value: 'Clinical lift' },
    ],
  },
  {
    id: 'masonry-shaft-retrofit',
    title: 'Masonry Core Modernization',
    category: 'Modernization',
    buildingType: 'Hospitality / Residential',
    image: PHOTOS.brickRetrofit,
    imageAlt:
      'Technician inside brick elevator shaft installing upgraded doors and rail assemblies',
    summary:
      'Door operator, guide-rail, and control upgrades carried out inside an existing brick elevator hoistway.',
    challenge:
      'Uneven legacy masonry walls and obsolete relay controls caused leveling drift and recurring door faults.',
    solution:
      'Installed custom steel shim channels, replaced landing door assemblies, and modernized electrical controls in planned stages.',
    highlights: [
      { label: 'Scope', value: 'Core retrofit' },
      { label: 'Structure', value: 'Existing brick' },
      { label: 'Controls', value: 'VVVF upgrade' },
      { label: 'Doors', value: 'New interlocks' },
    ],
  },
  {
    id: 'steel-freight-hoistway',
    title: 'Industrial Steel Hoistway',
    category: 'Shaft Works',
    buildingType: 'Industrial Freight',
    image: PHOTOS.steelWelding,
    imageAlt:
      'Welder fabricating heavy-gauge steel hoistway structural beams with safety mask',
    summary:
      'Heavy-gauge welded structural steel hoistway framing erected for industrial and warehouse freight movement.',
    challenge:
      'Existing floor slabs were not designed to carry heavy hoistway loads or pallet-loading impacts at landing bays.',
    solution:
      'Fabricated an independent structural steel shaft tower tied to dedicated footings and reinforced loading thresholds.',
    highlights: [
      { label: 'Scope', value: 'Steel fabrication' },
      { label: 'Structure', value: 'Self-supporting' },
      { label: 'Joints', value: 'Inspected welds' },
      { label: 'Use', value: 'Freight bay' },
    ],
  },
  {
    id: 'concrete-shaft-service',
    title: 'Concrete Shaft Maintenance',
    category: 'Maintenance',
    buildingType: 'Residential Tower',
    image: PHOTOS.shaftOverhead,
    imageAlt:
      'Maintenance specialist inspecting guide rails inside a concrete lift shaft',
    summary:
      'Routine guide-rail inspection, bracket checks, and hoist-rope servicing inside a multi-level concrete elevator shaft.',
    challenge:
      'High daily usage accelerates door-sensor drift, rail wear, and hardware loosening if preventive checks lapse.',
    solution:
      'Scheduled recurring mechanical inspections, rail lubrication, and protective hardware servicing to support steady operation.',
    highlights: [
      { label: 'Scope', value: 'Preventive service' },
      { label: 'Structure', value: 'Concrete core' },
      { label: 'Checks', value: 'Rails & ropes' },
      { label: 'Reporting', value: 'Inspection logs' },
    ],
  },
  {
    id: 'mixed-use-core-planning',
    title: 'Mixed-Use Core Planning',
    category: 'Installation',
    buildingType: 'Mixed-Use Building',
    image: PHOTOS.siteEngineers,
    imageAlt:
      'Two engineers reviewing vertical transport blueprints and floor specs on site',
    summary:
      'On-site drawing coordination, hoistway dimension checks, and vertical transport layout planning prior to installation.',
    challenge:
      'Balancing public lobby circulation, parking levels, and upper-floor access from a compact shared core.',
    solution:
      'Reviewed structural drawings on site with architects and contractors to align shaft openings, pit depth, and headroom before equipment staging.',
    highlights: [
      { label: 'Scope', value: 'Core planning' },
      { label: 'Phase', value: 'Pre-install' },
      { label: 'Coordination', value: 'Site & drawings' },
      { label: 'Use', value: 'Mixed-use' },
    ],
  },
];

export const PROJECT_CATEGORIES: ProjectCategory[] = [
  'All',
  'Installation',
  'Shaft Works',
  'Modernization',
  'Maintenance',
];

export const CEO_PROFILE = {
  name: 'Bob Asiimwe',
  role: 'Chief Executive Officer',
  summary:
    'Leads Elevonic strategy, engineering standards, and project delivery across commercial elevator installation, structural shaft construction, and preventive maintenance.',
  focus: 'Executive Leadership · Engineering Oversight · Client Delivery',
};

export const TEAM_ENTRIES: TeamEntry[] = [
  {
    id: 'field-engineering',
    name: 'Field Engineering',
    role: 'Site Inspection & Shaft Verification',
    isNamedLeader: false,
    image: PHOTOS.fieldEngineerPhoto,
    imageAlt:
      'Field engineer in yellow hard hat and high-visibility orange safety jacket at a construction site',
    bio: 'On-site oversight of shaft readiness, safety compliance, and technical standards from foundation pit through commissioning.',
    focus: 'Site Supervision · Safety Standards',
  },
  {
    id: 'project-delivery-team',
    name: 'Project Delivery',
    role: 'Coordination & Commissioning',
    isNamedLeader: false,
    image: PHOTOS.siteCoordinatorPhoto,
    imageAlt:
      'Engineer in white hard hat and high-visibility vest holding site documentation',
    bio: 'Coordinates architects, structural contractors, and lift crews from core handover through safety inspection and sign-off.',
    focus: 'Scheduling · Quality Assurance',
  },
  {
    id: 'fabrication-rigging-team',
    name: 'Fabrication & Rigging',
    role: 'Structural Steel & Shaft Works',
    isNamedLeader: false,
    image: PHOTOS.steelWelding,
    imageAlt:
      'Welder fabricating structural steel elevator hoistway beams on site',
    bio: 'Builds steel hoistway towers, rail brackets, and welded support beams for new elevator shafts and legacy building retrofits.',
    focus: 'Welding · Hoistway Erection',
  },
];

export const INSIGHTS: InsightItem[] = [
  {
    id: 'insight-shaft-plumb',
    category: 'Field Engineering',
    title: 'How Laser Plumb Surveys Prevent Late Handovers',
    excerpt:
      'Measuring hoistway drift while the core is still under construction helps avoid custom bracket shimming and door alignment rework.',
    readTime: 'Field note',
    image: PHOTOS.shaftOverhead,
    imageAlt:
      'Technician inside concrete elevator shaft checking guide rail spacing',
    body: [
      'Concrete shafts rarely finish dead plumb from pit to headroom. Deviations caught late force crews to fabricate extended brackets, delaying rail erection and landing door anchoring.',
      'Before releasing final landing frames, surveyors establish continuous laser axes from the pit slab to the lifting beam so bracket offsets are mapped clearly for every floor.',
      'Scheduling a joint shaft check during structural framing helps site teams resolve clearance issues before elevator equipment arrives.',
    ],
  },
  {
    id: 'insight-modernize-vs-replace',
    category: 'Modernization',
    title: 'Modernizing a Lift Core vs. Full Replacement',
    excerpt:
      'Comparing retained structural steel, electrical upgrades, and downtime considerations when planning work on an aging elevator.',
    readTime: 'Planning guide',
    image: PHOTOS.cabServicing,
    imageAlt:
      'Technician upgrading ceiling lighting and digital floor display inside an Elevonic cab',
    body: [
      'Frequent door faults or rough leveling do not always mean replacing every component in the shaft. Guide rails, counterweights, and structural car slings can often be retained after thorough inspection.',
      'Targeted upgrades—replacing legacy relay cabinets with modern drives, upgrading door operators, and refreshing cab lighting—improve reliability and ride comfort without tearing down the core.',
      'Full replacement is appropriate when existing shaft dimensions cannot accommodate required accessibility clearances or updated building capacity.',
    ],
  },
  {
    id: 'insight-blueprint-review',
    category: 'Pre-Construction',
    title: 'Checking Shaft Drawings Before Structural Framing',
    excerpt:
      'Early coordination of pit depth, overhead clearance, and structural beam loads avoids costly rework once concrete is poured.',
    readTime: 'Planning note',
    image: PHOTOS.blueprintDesk,
    imageAlt:
      'Engineer hands checking elevator shaft blueprints with drafting compass and hard hat',
    body: [
      'Confirming finished hoistway clear dimensions on architectural drawings before structural framing saves weeks of chipping or bracket fabrication later in the build.',
      'Key items checked together with architects and structural engineers include pit waterproofing depth, clear overhead travel, landing sill pockets, and lifting-beam load ratings.',
      'A joint drawing sign-off ensures electrical riser locations and machine-room-less controller alcoves line up cleanly with lobby finishes.',
    ],
  },
  {
    id: 'insight-rebar-coordination',
    category: 'Civil & Core Works',
    title: 'Coordinating Pit Rebar & Anchor Plates With Civil Teams',
    excerpt:
      'Setting reinforcement cages and embed plates accurately during excavation streamlines subsequent rail and buffer installation.',
    readTime: 'Site note',
    image: PHOTOS.rebarTying,
    imageAlt:
      'Gloved worker tying structural steel reinforcement bar cage with yellow pliers',
    body: [
      'Lift pits carry concentrated loads from hydraulic buffers, guide-rail columns, and landing sill frames. Tying reinforcement cleanly to drawing tolerances prevents drilling conflicts into primary bars.',
      'Where steel embed plates are cast directly into concrete shaft walls, bracket mounting becomes faster and keeps noise and dust down during mechanical installation.',
      'Photographing completed rebar cages and confirming datum levels prior to concrete pour provides a reliable reference for both structural and mechanical inspectors.',
    ],
  },
];

export const PROCESS_PILLARS = [
  {
    step: '01',
    label: 'Site Survey & Sizing',
    sub: 'Clear shaft checks, pit depth, and layout guidance',
  },
  {
    step: '02',
    label: 'Shaft & Lift Installation',
    sub: 'Steel hoistways, rail rigging, and cab commissioning',
  },
  {
    step: '03',
    label: 'Inspection & Servicing',
    sub: 'Safety testing, preventive checks, and ongoing support',
  },
];
