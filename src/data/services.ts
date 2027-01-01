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
    badge: "Top Load • Kakinada",
    scope:
      "Request a washing machine technician in Kakinada to inspect top-load drums, pulsators, gearbox clutches, inlet valves, drain pumps, suspension rods, and PCB error codes.",
    inclusions: [
      "Drum, pulsator & clutch gearbox inspection",
      "Water inlet valve & pressure sensor check",
      "Drain pump, lid switch & spin vibration check",
      "Inverter & non-inverter PCB error diagnosis",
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
    badge: "Front Load • Kakinada",
    scope:
      "Request front-load washing machine service in Kakinada covering drum bearings, oil seals, door lock sensors, shock absorbers, drain filters, and PCB checks.",
    inclusions: [
      "Drum bearing, spider shaft & door gasket check",
      "Door lock latch sensor & error code diagnosis",
      "Shock absorber, drive belt & pulley inspection",
      "Drain pump, heating element & PCB testing",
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
    badge: "Semi-Automatic • Kakinada",
    scope:
      "Twin-tub wash motor and spin motor inspection, timer switch checks, spin lid brake review, drain selector valve, and belt tension checks.",
    inclusions: [
      "Wash motor & spin dryer motor/capacitor check",
      "Wash timer, spin timer & selector switch check",
      "Spin tub seal, brake cable & drive belt check",
      "Drain bellows valve & outlet hose leak check",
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
    badge: "Washer Dryer • Kakinada",
    scope:
      "All-in-one washer-dryer heating duct, NTC temperature sensor, condenser blower fan, motor, drain pump, and control PCB diagnostics.",
    inclusions: [
      "Dryer heater coil, cutoff & NTC sensor check",
      "Blower fan, condenser lint duct & airflow check",
      "Inverter motor & drum bearing inspection",
      "Main control PCB, door lock & drain pump test",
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
    badge: "Setup & Shifting • Kakinada",
    scope:
      "Connect with a local technician for installation, uninstallation before shifting, spirit-level balancing, inlet tap coupling, and drain hose routing.",
    inclusions: [
      "Transit bolt handling & spirit-level balancing",
      "Inlet hose tap adapter & water leak check",
      "Drain pipe elevation & anti-siphon hook setup",
      "Test wash/spin run & shifting uninstallation",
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
    badge: "Maintenance • Kakinada",
    scope:
      "Washing machine maintenance in Kakinada for hard-water limescale, detergent residue, dispenser cleaning, drain filter clearing, and odor reduction.",
    inclusions: [
      "Descaling flush for hard-water mineral buildup",
      "Inner drum, pulsator & gasket cleaning",
      "Detergent drawer, inlet mesh & drain trap clean",
      "Helps reduce odor and scale on internal parts",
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
    details: "Diagnosis of top-load drum, pulsator, inlet valves, drain pump, and PCB.",
    tag: "Top Load",
  },
  {
    number: 2,
    title: "Fully Automatic Front Load Washing Machine Checkup",
    category: "Checkup & Setup",
    details: "Inspection of front-load drum bearings, door lock, heater, drain pump, and PCB.",
    tag: "Front Load",
  },
  {
    number: 3,
    title: "Semi-Automatic Washing Machine Checkup",
    category: "Checkup & Setup",
    details: "Twin-tub wash and spin motor, timer switch, brake, and drain valve check.",
    tag: "Semi-Auto",
  },
  {
    number: 4,
    title: "Washer Dryer Combo Checkup",
    category: "Checkup & Setup",
    details: "Wash and heat-dry duct, blower fan, thermistor, and inverter PCB testing.",
    tag: "Combo Unit",
  },
  {
    number: 5,
    title: "Washing Machine Installation & Uninstallation",
    category: "Checkup & Setup",
    details: "Spirit leveling, inlet tap coupling, drain pipe routing, and transit bolt handling.",
    tag: "Setup / Shifting",
  },
  {
    number: 6,
    title: "Water Not Draining / Drain Pump Replacement",
    category: "Drainage & Water",
    details: "Clears coin/lint clogs and replaces faulty drain pumps or retractors (OE/5E).",
    tag: "Drain Fix",
  },
  {
    number: 7,
    title: "Water Inlet Valve Replacement (Slow or No Water Filling)",
    category: "Drainage & Water",
    details: "Addresses continuous filling, dead coils, and IE/4E water intake faults.",
    tag: "Inlet Valve",
  },
  {
    number: 8,
    title: "Pressure Sensor / Water Level Switch Repair",
    category: "Drainage & Water",
    details: "Helps resolve overfilling, PE/1E errors, and wash-to-spin transition faults.",
    tag: "Water Sensor",
  },
  {
    number: 9,
    title: "Drum Not Spinning / Agitator Repair",
    category: "Drum & Mechanical",
    details: "Addresses stuck wash tubs, loose pulsator splines, coupler wear, and rotation faults.",
    tag: "Drum & Pulsator",
  },
  {
    number: 10,
    title: "Gearbox & Clutch Assembly Replacement (Top Load)",
    category: "Drum & Mechanical",
    details: "Addresses grinding noise and sluggish agitation with compatible gearbox units.",
    tag: "Top Load Gear",
  },
  {
    number: 11,
    title: "Drum Bearing & Seal Replacement (Front Load)",
    category: "Drum & Mechanical",
    details: "Addresses loud spin roar and rear tub leaks with compatible bearings and seals.",
    tag: "Front Load",
  },
  {
    number: 12,
    title: "Shock Absorber / Suspension Rod Replacement (Vibration & Noise Fix)",
    category: "Drum & Mechanical",
    details: "Helps reduce heavy tub banging, movement, and UE/UB unbalanced spin errors.",
    tag: "Vibration Fix",
  },
  {
    number: 13,
    title: "Drive Belt & Pulley Replacement",
    category: "Drum & Mechanical",
    details: "Replaces slipped, cracked, or noisy belts and worn motor/drum pulleys.",
    tag: "Belt & Pulley",
  },
  {
    number: 14,
    title: "Inverter & Non-Inverter PCB Board Repair / Replacement",
    category: "Motors & Electronics",
    details: "Addresses dead display panels, power surge damage, moisture faults, and relays.",
    tag: "PCB Check",
  },
  {
    number: 15,
    title: "Door Lock / Lid Switch Sensor Replacement (Error Code Fix)",
    category: "Motors & Electronics",
    details: "Addresses dE/dE1/dE2/LE door-open errors and jammed front-load door latches.",
    tag: "Error Code Fix",
  },
  {
    number: 16,
    title: "Main Wash Motor / Spin Motor Repair & Rewinding",
    category: "Motors & Electronics",
    details: "Motor checks, carbon brush replacement, capacitor swaps, and rewinding options.",
    tag: "Motor Care",
  },
  {
    number: 17,
    title: "Drum Descaling & Tub Deep Cleaning (Hard-Water Limescale Removal)",
    category: "Drainage & Water",
    details: "Maintenance cleaning for borewell mineral buildup, soap scum, and odor.",
    tag: "Maintenance",
  },
  {
    number: 18,
    title: "Drain Pipe & Inlet Hose Replacement",
    category: "Drainage & Water",
    details: "Replaces leaking, cracked, or damaged inlet hoses and flexible drain pipes.",
    tag: "Pipe & Hose",
  },
];

export const COMMON_ISSUES = [
  {
    title: "Water Not Draining (OE / 5E)",
    description:
      "Standing soapy water in the drum checked for drain trap clogs, retractor, or drain pump faults.",
  },
  {
    title: "Slow or No Water Filling (IE / 4E)",
    description:
      "Hard-water sediment in the inlet filter or faulty solenoid valve coils inspected and serviced.",
  },
  {
    title: "Heavy Spin Vibration & Noise (UE)",
    description:
      "Worn top-load suspension rods, front-load shock absorbers, or noisy drum bearings inspected.",
  },
  {
    title: "Drum Not Spinning or Agitating",
    description:
      "Snapped drive belts, worn top-load gearbox clutches, capacitors, or motor brush issues diagnosed.",
  },
  {
    title: "Door Lock & Lid Switch Errors (dE)",
    description:
      "Machines that will not start or stay locked checked for door interlock and lid switch faults.",
  },
  {
    title: "Inverter & Standard PCB Faults",
    description:
      "Unresponsive buttons, blinking power lights, and water-level pressure sensor errors inspected.",
  },
  {
    title: "Hard-Water Limescale & Bad Odor",
    description:
      "Routine washing machine maintenance in Kakinada to clear borewell scale, residue, and odor.",
  },
  {
    title: "Rat-Damaged Hoses & Wiring",
    description:
      "Leaking drain pipes, punctured inlet hoses, and damaged wiring harnesses inspected for safety.",
  },
];
