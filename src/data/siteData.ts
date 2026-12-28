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
    alt: 'Nehemiah Consults Limited engineers checking elevator landing door alignment with a laser level',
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
    alt: 'Nehemiah Consults Limited technician servicing brushed stainless steel elevator cab ceiling and floor display',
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
    id: 'shaft-steelwork',
    number: '01',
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
    number: '02',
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
    number: '03',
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

export const CEO_PROFILE = {
  name: 'Bob Joseph Asiimwe',
  role: 'Chief Executive Officer',
  summary:
    'Leads Nehemiah Consults Limited strategy, engineering standards, and project delivery across commercial elevator installation, structural shaft construction, and preventive maintenance.',
  focus: 'Executive Leadership · Engineering Oversight · Client Delivery',
};

export const COMPANY_PHONES = [
  {
    id: 'airtel',
    label: 'Nehemiah Consults Ltd Airtel No.',
    shortLabel: 'Airtel',
    display: '+256 743 561729',
    href: 'tel:+256743561729',
  },
  {
    id: 'mtn',
    label: 'Nehemiah Consults MTN No.',
    shortLabel: 'MTN',
    display: '+256 766 857825',
    href: 'tel:+256766857825',
  },
] as const;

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
