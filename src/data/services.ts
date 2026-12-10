export interface FeaturedServiceCard {
  id: string;
  title: string;
  shortTitle: string;
  pricingLabel: string;
  badge: string;
  scope: string;
  inclusions: string[];
  href: string;
  image: string;
  imageAlt: string;
}

export const FEATURED_SERVICE_CARDS: FeaturedServiceCard[] = [
  {
    id: "top-load-checkup",
    title: "Fully Automatic Top Load Washing Machine Checkup",
    shortTitle: "Top Load Checkup",
    pricingLabel: "Discuss Directly",
    badge: "4.9★ Rated • 1.4k+ Services Completed",
    scope:
      "Complete top-load drum, pulsator/agitator, gearbox clutch, water inlet valve, drain pump, suspension rod, and PCB error code inspection. Discuss pricing directly before repair.",
    inclusions: [
      "Drum, pulsator & clutch gearbox assembly check",
      "Water inlet solenoid valve & pressure sensor check",
      "Drain pump, lid switch & spin vibration check",
      "Inverter & non-inverter PCB error code diagnosis",
    ],
    href: "/top-load-washing-machine-repair-kakinada",
    image: "/images/services/top-load-washing-machine.jpg",
    imageAlt: "Technician inspecting a fully automatic top load washing machine drum and panel",
  },
  {
    id: "front-load-checkup",
    title: "Fully Automatic Front Load Washing Machine Checkup",
    shortTitle: "Front Load Checkup",
    pricingLabel: "Discuss Directly",
    badge: "4.9★ Rated • 950+ Services Done",
    scope:
      "Front-load drum bearing & oil seal check, door lock latch sensor test, shock absorber vibration check, drain pump filter cleanout, and inverter PCB inspection.",
    inclusions: [
      "Drum bearing, spider shaft & rubber door gasket check",
      "Door lock latch sensor & error code troubleshooting",
      "Shock absorber, drive belt & pulley inspection",
      "Drain pump motor, heating element & PCB testing",
    ],
    href: "/front-load-washing-machine-repair-kakinada",
    image: "/images/services/front-load-washing-machine.jpg",
    imageAlt: "Technician inspecting a fully automatic front load washing machine door seal and drum",
  },
  {
    id: "semi-automatic-checkup",
    title: "Semi-Automatic Washing Machine Checkup",
    shortTitle: "Semi-Automatic Checkup",
    pricingLabel: "Discuss Directly",
    badge: "4.9★ Rated • 1.1k+ Services Done",
    scope:
      "Twin-tub wash motor & spin motor testing, mechanical wash/spin timer switch check, spin lid brake cable check, drain selector valve, and belt tension inspection.",
    inclusions: [
      "Wash motor & spin dryer motor capacitor/winding test",
      "Wash timer, spin timer & selector switch check",
      "Spin tub seal, brake cable & drive belt check",
      "Drain bellows valve & outlet hose leakage check",
    ],
    href: "/semi-automatic-washing-machine-repair-kakinada",
    image: "/images/services/semi-automatic-washing-machine.jpg",
    imageAlt: "Technician testing a twin-tub semi-automatic washing machine with a multimeter",
  },
  {
    id: "washer-dryer-combo",
    title: "Washer Dryer Combo Checkup",
    shortTitle: "Washer Dryer Combo",
    pricingLabel: "Discuss Directly",
    badge: "4.9★ Rated • 400+ Services Done",
    scope:
      "All-in-one washer-dryer heating duct, NTC temperature thermistor, condenser blower fan, inverter motor, drain pump, and touch PCB diagnostics.",
    inclusions: [
      "Dryer heater coil, thermal cutoff & NTC sensor test",
      "Blower fan, condenser lint duct & airflow check",
      "Inverter direct-drive motor & drum bearing check",
      "Main control PCB, door interlock & drain pump test",
    ],
    href: "/washer-dryer-combo-repair-kakinada",
    image: "/images/services/washer-dryer-combo.jpg",
    imageAlt: "Technician checking a modern washer dryer combo touch LED control panel",
  },
  {
    id: "installation-uninstallation",
    title: "Washing Machine Installation & Uninstallation",
    shortTitle: "Installation & Setup",
    pricingLabel: "Discuss Directly",
    badge: "4.9★ Rated • 800+ Setups Done",
    scope:
      "Safe doorstep installation, shifting uninstallation, anti-vibration spirit leveling, inlet tap adapter fitting, and leak-proof drain hose routing.",
    inclusions: [
      "Transit bolt removal & precision spirit-level balancing",
      "Inlet hose tap adapter & water pressure leak check",
      "Drain pipe elevation & anti-siphon hook setup",
      "Full wash/spin demo cycle & uninstallation packing",
    ],
    href: "/washing-machine-installation-kakinada",
    image: "/images/services/washing-machine-installation.jpg",
    imageAlt: "Technician installing a washing machine water inlet hose and checking spirit level",
  },
  {
    id: "drum-descaling-cleaning",
    title: "Drum Descaling & Tub Deep Cleaning (Hard-Water Limescale Removal)",
    shortTitle: "Drum Descaling & Cleaning",
    pricingLabel: "Discuss Directly",
    badge: "4.9★ Rated • 1.3k+ Cleanings Done",
    scope:
      "Complete hard-water limescale removal, inner stainless drum & outer tub flush, detergent dispenser descaling, drain filter clearing, and odor elimination.",
    inclusions: [
      "Safe descaling flush for hard-water calcium & rust",
      "Inner drum, pulsator & rubber boot mold removal",
      "Detergent drawer, inlet mesh & drain trap cleaning",
      "Protects heating coil, spider arm & bearing life",
    ],
    href: "/washing-machine-installation-kakinada",
    image: "/images/services/drum-descaling.jpg",
    imageAlt: "Technician deep cleaning and descaling a stainless steel washing machine drum",
  },
];

export interface RepairServiceItem {
  number: number;
  title: string;
  category: "Checkup & Setup" | "Drainage & Water" | "Drum & Mechanical" | "Motors & Electronics";
  details: string;
  tag: string;
}

export const ALL_WASHING_MACHINE_SERVICES: RepairServiceItem[] = [
  {
    number: 1,
    title: "Fully Automatic Top Load Washing Machine Checkup",
    category: "Checkup & Setup",
    details: "Full doorstep diagnosis of top-load drum, pulsator, valves, drain pump & PCB.",
    tag: "Top Load",
  },
  {
    number: 2,
    title: "Fully Automatic Front Load Washing Machine Checkup",
    category: "Checkup & Setup",
    details: "Full inspection of front-load drum bearings, door lock, heater, drain pump & PCB.",
    tag: "Front Load",
  },
  {
    number: 3,
    title: "Semi-Automatic Washing Machine Checkup",
    category: "Checkup & Setup",
    details: "Complete twin-tub wash & spin motor, timer switch, brake & drain valve check.",
    tag: "Semi-Auto",
  },
  {
    number: 4,
    title: "Washer Dryer Combo Checkup",
    category: "Checkup & Setup",
    details: "Comprehensive wash + heat-dry duct, blower fan, thermistor & inverter PCB testing.",
    tag: "Combo Unit",
  },
  {
    number: 5,
    title: "Washing Machine Installation & Uninstallation",
    category: "Checkup & Setup",
    details: "Spirit leveling, inlet tap coupling, drain pipe routing & transit bolt handling.",
    tag: "Setup / Shifting",
  },
  {
    number: 6,
    title: "Water Not Draining / Drain Pump Replacement",
    category: "Drainage & Water",
    details: "Clears coin/lint clogs and replaces burned drain pumps or spin drain motors (OE/5E).",
    tag: "Drain Fix",
  },
  {
    number: 7,
    title: "Water Inlet Valve Replacement (Slow or No Water Filling)",
    category: "Drainage & Water",
    details: "Fixes continuous filling, dead coils, and IE/4E water intake faults with OEM valves.",
    tag: "Inlet Valve",
  },
  {
    number: 8,
    title: "Pressure Sensor / Water Level Switch Repair",
    category: "Drainage & Water",
    details: "Resolves overfilling, PE/1E errors, and failure to advance from wash to spin cycle.",
    tag: "Water Sensor",
  },
  {
    number: 9,
    title: "Drum Not Spinning / Agitator Repair",
    category: "Drum & Mechanical",
    details: "Fixes stuck wash tub, loose pulsator splines, coupler wear, and one-way rotation.",
    tag: "Drum & Pulsator",
  },
  {
    number: 10,
    title: "Gearbox & Clutch Assembly Replacement (Top Load)",
    category: "Drum & Mechanical",
    details: "Stops grinding noise and sluggish agitation with exact-fit top-load gearbox units.",
    tag: "Top Load Gear",
  },
  {
    number: 11,
    title: "Drum Bearing & Seal Replacement (Front Load)",
    category: "Drum & Mechanical",
    details: "Eliminates jet-engine spin roar and rear tub water leaks with SKF-grade bearings & seals.",
    tag: "Front Load",
  },
  {
    number: 12,
    title: "Shock Absorber / Suspension Rod Replacement (Vibration & Noise Fix)",
    category: "Drum & Mechanical",
    details: "Stops heavy tub banging, walking machines, and UE/UB unbalanced spin shutdowns.",
    tag: "Vibration Fix",
  },
  {
    number: 13,
    title: "Drive Belt & Pulley Replacement",
    category: "Drum & Mechanical",
    details: "Replaces slipped, cracked, or squealing V-belts and worn motor/drum pulleys.",
    tag: "Belt & Pulley",
  },
  {
    number: 14,
    title: "Inverter & Non-Inverter PCB Board Repair / Replacement",
    category: "Motors & Electronics",
    details: "Fixes dead display panels, voltage surge faults, moisture damage & power relay failures.",
    tag: "PCB Specialist",
  },
  {
    number: 15,
    title: "Door Lock / Lid Switch Sensor Replacement (Error Code Fix)",
    category: "Motors & Electronics",
    details: "Resolves dE/dE1/dE2/LE door-open errors and jammed front-load door latches.",
    tag: "Error Code Fix",
  },
  {
    number: 16,
    title: "Main Wash Motor / Spin Motor Repair & Rewinding",
    category: "Motors & Electronics",
    details: "Copper rewinding, carbon brush replacement, capacitor swaps & inverter stator testing.",
    tag: "Motor Care",
  },
  {
    number: 17,
    title: "Drum Descaling & Tub Deep Cleaning (Hard-Water Limescale Removal)",
    category: "Drainage & Water",
    details: "Removes borewell calcium buildup, black mold & bad smell from drum and heater.",
    tag: "Deep Cleaning",
  },
  {
    number: 18,
    title: "Drain Pipe & Inlet Hose Replacement",
    category: "Drainage & Water",
    details: "Replaces leaking, cracked, or rat-damaged inlet hoses and flexible outlet drain pipes.",
    tag: "Pipe & Hose",
  },
];

export const COMMON_ISSUES = [
  {
    title: "Water Not Draining (OE / 5E)",
    description:
      "Stagnant soapy water inside the drum fixed via drain trap cleanout, retractor, or drain pump replacement.",
  },
  {
    title: "Slow or No Water Filling (IE / 4E)",
    description:
      "Hard-water sediment clogging the inlet filter or faulty solenoid valve coils replaced on site.",
  },
  {
    title: "Heavy Spin Vibration & Noise (UE)",
    description:
      "Worn top-load suspension rods, front-load shock absorbers, or noisy drum bearings replaced cleanly.",
  },
  {
    title: "Drum Not Spinning or Agitating",
    description:
      "Snapped drive belt, worn top-load gearbox clutch, motor capacitor, or carbon brush faults fixed same day.",
  },
  {
    title: "Door Lock & Lid Switch Errors (dE)",
    description:
      "Machine refuses to start wash/spin or door stays locked—resolved with genuine door interlocks & sensors.",
  },
  {
    title: "Inverter & Standard PCB Faults",
    description:
      "Unresponsive buttons, blinking power lights, and water-level pressure sensor errors repaired at doorstep.",
  },
  {
    title: "Hard-Water Limescale & Bad Odor",
    description:
      "Deep tub descaling removes borewell scale deposits from the drum, rubber gasket, and heating coil.",
  },
  {
    title: "Rat-Damaged Hoses & Wiring",
    description:
      "Leaking drain pipes, punctured inlet hoses, and chewed internal wire harnesses restored safely.",
  },
];
