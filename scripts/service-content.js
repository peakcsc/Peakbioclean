/* Service architecture + detailed content for Peak Bio Clean service pages.
   GROUPS decides navigation/homepage grouping. DETAIL adds service-specific sections; any
   service without a DETAIL entry falls back to the shared template copy in generate-pages.js.
   Keep wording factual: no guaranteed outcomes, no DIY cleanup instructions, no invented credentials. */

const GROUPS = [
  {
    key: 'emergency',
    name: 'Emergency Cleanup',
    blurb: 'Urgent, discreet cleanup after a death, injury, crime, or other biohazard exposure. Available 24/7.',
    featured: ['biohazard-cleanup', 'crime-scene-cleanup', 'trauma-cleanup', 'unattended-death-cleanup', 'blood-cleanup', 'suicide-cleanup'],
    slugs: ['biohazard-cleanup', 'crime-scene-cleanup', 'trauma-cleanup', 'unattended-death-cleanup', 'blood-cleanup', 'suicide-cleanup', 'decomposition-cleanup', 'homicide-cleanup', 'accident-cleanup', 'infectious-disease-cleanup', 'biohazard-waste-disposal', 'commercial-biohazard-cleanup', 'industrial-accident-cleanup', 'jail-cell-cleanup', 'tear-gas-cleanup', 'covid-19-cleanup', 'medical-waste-cleanup']
  },
  {
    key: 'specialty',
    name: 'Specialty Cleaning',
    blurb: 'Scheduled cleanup for hoarding, odors, animal and rodent contamination, vehicles, and neglected properties.',
    featured: ['hoarding-cleanup', 'odor-removal', 'rodent-waste-removal', 'vehicle-cleanup', 'vehicle-interior-deep-cleaning', 'carpet-extraction-cleaning'],
    slugs: ['hoarding-cleanup', 'odor-removal', 'rodent-waste-removal', 'vehicle-cleanup', 'vehicle-interior-deep-cleaning', 'carpet-extraction-cleaning', 'urine-and-feces-cleanup', 'animal-waste-removal', 'gross-filth-cleanup', 'nicotine-odor-removal', 'estate-cleanout', 'eviction-cleanout', 'homeless-camp-cleanup', 'attic-crawlspace-decontamination', 'deep-cleaning', 'rental-deep-cleaning', 'move-cleaning', 'junk-debris-removal', 'vandalism-cleanup']
  },
  {
    key: 'property',
    name: 'Water, Mold & Fire Restoration',
    blurb: 'Water extraction and drying, mold remediation, and fire and smoke cleanup for homes and businesses.',
    featured: ['water-damage-cleanup', 'mold-remediation', 'fire-damage-cleanup'],
    slugs: ['water-damage-cleanup', 'water-removal', 'sewage-cleanup', 'mold-remediation', 'water-damage-mold-removal', 'mold-damage-restoration', 'flood-cleanup', 'flood-restoration', 'fire-damage-cleanup', 'smoke-damage-cleanup', 'storm-damage-cleanup', 'storm-damage-restoration', 'hurricane-damage-cleanup', 'hurricane-restoration', 'chemical-spill-cleanup', 'drug-lab-cleanup', 'meth-lab-cleanup', 'meth-lab-testing']
  }
];

// Short display names for cards and menus (fall back to the page title).
const SHORT = {
  'crime-scene-cleanup': 'Crime Scene Cleanup',
  'suicide-cleanup': 'Suicide Cleanup',
  'vehicle-cleanup': 'Vehicle Biohazard Cleanup',
  'carpet-extraction-cleaning': 'Carpet & Upholstery Extraction',
  'infectious-disease-cleanup': 'Disinfection & Decontamination',
  'rodent-waste-removal': 'Rodent Contamination Cleanup',
  'odor-removal': 'Professional Odor Removal',
  'hoarding-cleanup': 'Hoarding & Extreme Cleanup',
  'water-damage-cleanup': 'Water Damage Restoration',
  'mold-remediation': 'Mold Remediation',
  'fire-damage-cleanup': 'Fire Damage Restoration',
  'mold-damage-restoration': 'Mold Damage Restoration',
  'smoke-damage-cleanup': 'Smoke Damage Cleanup',
  'vehicle-interior-deep-cleaning': 'Vehicle Interior Deep Cleaning'
};

// One-line card descriptions for the homepage and /services/.
const CARD = {
  'biohazard-cleanup': 'Safe removal and decontamination of blood, bodily fluids, and other biological hazards in homes and businesses.',
  'crime-scene-cleanup': 'Cleanup after authorities release a property, handled quietly and respectfully.',
  'trauma-cleanup': 'Cleanup after accidents, injuries, and medical emergencies at home, work, or in a vehicle.',
  'unattended-death-cleanup': 'Compassionate cleanup, decontamination, and odor control after a death that was not discovered right away.',
  'blood-cleanup': 'Bloodborne-pathogen-safe cleanup of blood and bodily fluids, from small areas to whole rooms.',
  'suicide-cleanup': 'Confidential, judgment-free cleanup so the family does not have to face it.',
  'hoarding-cleanup': 'Patient, judgment-free clean-outs that restore a safe, livable home.',
  'odor-removal': 'Source-focused treatment for odors from decomposition, smoke, pets, and waste.',
  'rodent-waste-removal': 'Removal of droppings, nesting, and contaminated materials, followed by disinfection.',
  'infectious-disease-cleanup': 'Disinfection of homes, offices, and facilities using EPA-registered products.',
  'vehicle-cleanup': 'Biohazard decontamination of cars, trucks, and fleet vehicles after an incident.',
  'carpet-extraction-cleaning': 'Hot-water extraction for carpets, rugs, and upholstery in homes and businesses.',
  'water-damage-cleanup': 'Water extraction, structural drying, and cleanup after leaks, burst pipes, and flooding.',
  'mold-remediation': 'Containment, removal, and cleanup of mold growth, with the moisture source identified.',
  'fire-damage-cleanup': 'Soot and smoke cleanup, debris removal, and deodorizing after a fire.',
  'vehicle-interior-deep-cleaning': 'Scheduled interior deep cleaning for everyday vehicles — upholstery, carpets, and surfaces.'
};

// Owner confirmed these restoration services in December 2026. Other services in the property group
// still show a scope notice until confirmed.
const CONFIRMED_PROPERTY = ['water-damage-cleanup', 'water-removal', 'water-damage-mold-removal', 'mold-remediation', 'mold-damage-restoration', 'fire-damage-cleanup', 'smoke-damage-cleanup'];

const DETAIL = {
  'water-damage-cleanup': {
    situations: ['Burst or leaking pipes, water heaters, and appliance lines', 'AC drain line and air handler leaks', 'Roof leaks and storm water intrusion', 'Overflowing toilets, tubs, and sinks', 'Water coming from a neighboring condo unit'],
    process: [['Call us', 'Stop the water source if you safely can, then call.'], ['Inspection', 'We find where the water went, including under flooring and inside walls, using moisture meters.'], ['Extraction', 'Standing water is extracted and unsalvageable wet materials are removed.'], ['Drying', 'Air movers and dehumidifiers dry the structure, with moisture readings taken until it reaches dry standards.'], ['Cleanup and documentation', 'Affected areas are cleaned and treated, and you get photos and moisture records for your insurer.']],
    limits: ['Rebuilding drywall, flooring, and cabinets after drying is done by a licensed contractor; we can coordinate with yours.', 'Water from sewage backups is handled as sewage cleanup, with extra precautions.', 'Plumbing repairs to stop a leak are done by a licensed plumber.'],
    expect: 'In South Florida’s humidity, mold can start growing on wet materials within a day or two, so fast drying matters. Most structural drying takes about three to five days, depending on materials and how long they were wet.',
    faqs: [['How long does water damage drying take?', 'Usually about three to five days, but it depends on what got wet and for how long. We take moisture readings until the materials are dry, not just until they feel dry.'], ['Does insurance cover water damage?', 'Sudden, accidental water damage, such as a burst pipe, is often covered by homeowners policies; long-term leaks and flooding often are not. Only your insurer can confirm. We document everything for your claim.']],
    related: ['mold-remediation', 'water-removal', 'sewage-cleanup', 'odor-removal']
  },
  'mold-remediation': {
    situations: ['Visible mold on walls, ceilings, cabinets, or closets', 'Musty odors after a leak or water damage', 'Mold around AC units, air handlers, and windows', 'Mold found during a home sale or inspection'],
    process: [['Inspection', 'We look at the affected areas and find the moisture source.'], ['Containment', 'The work area is sealed off so spores don’t spread to the rest of the property.'], ['Removal', 'Moldy materials that can’t be cleaned are removed and bagged.'], ['Cleaning', 'Remaining surfaces are cleaned and treated, and the air in the work area is filtered.'], ['Final check', 'We review the results with you; independent clearance testing can be arranged when needed.']],
    limits: ['Mold will come back if the moisture source isn’t fixed. Plumbing, roofing, and AC repairs are done by licensed trades.', 'Rebuilding after removal is done by a contractor.', 'We don’t provide medical advice about mold exposure.'],
    expect: 'Small, contained jobs can be finished in a day; larger jobs with containment and material removal take several days. We explain the scope and timeline before work begins.',
    faqs: [['Can I just bleach the mold?', 'Bleach can lighten mold on hard surfaces, but it doesn’t fix mold inside porous materials like drywall, and it doesn’t fix the moisture that caused it. Disturbing larger areas of mold can also spread spores.'], ['Do I need mold testing?', 'Not always. When mold is visible, the priority is removal and fixing the moisture. Testing is useful in some cases, such as hidden mold or clearance after remediation, and is done by an independent assessor.']],
    related: ['water-damage-cleanup', 'water-damage-mold-removal', 'mold-damage-restoration', 'odor-removal']
  },
  'fire-damage-cleanup': {
    situations: ['Kitchen fires and small house fires', 'Smoke and soot spread through a home or business', 'Commercial and warehouse fires', 'Fire-damaged contents and debris that need to be removed'],
    process: [['Assessment', 'We assess the damage once the fire department releases the property.'], ['Debris removal', 'Burned materials and contents that can’t be saved are removed.'], ['Soot and smoke cleanup', 'Walls, ceilings, and surfaces are cleaned of soot and smoke residue.'], ['Deodorizing', 'Smoke odor is treated at the source.'], ['Documentation', 'Photos and a written scope support your insurance claim.']],
    limits: ['Structural, electrical, and roofing repairs are done by licensed contractors; we can coordinate with yours.', 'Some smoke-damaged items can’t be fully restored; we’ll tell you honestly what can be saved.', 'Water used to put out the fire may also need drying; we handle that as part of the job when needed.'],
    expect: 'Soot is acidic and can stain and damage surfaces over time, so cleanup should start as soon as the property is released and your insurer has been notified.',
    faqs: [['How soon can cleanup start after a fire?', 'As soon as the fire department releases the property and it’s safe to enter. Call your insurer first to open a claim.'], ['Can smoke odor be removed?', 'In many cases, yes, by cleaning soot from surfaces and treating odor at the source. Heavily damaged porous items may need to be removed.']],
    related: ['smoke-damage-cleanup', 'water-damage-cleanup', 'odor-removal', 'junk-debris-removal']
  },
  'biohazard-cleanup': {
    situations: ['Blood or bodily fluids after an injury, accident, or medical event', 'An unattended death or decomposition', 'A crime or trauma scene after authorities release it', 'Contamination from human or animal waste', 'Sharps, needles, or other potentially infectious materials left in a property'],
    process: [['Call or send a request', 'Tell us what happened in general terms and where the property is.'], ['Assessment', 'We assess the affected area, by phone first and then on site.'], ['Written scope and estimate', 'You get a clear scope and price before any work begins.'], ['Cleanup and decontamination', 'Affected materials are removed and surfaces are cleaned and disinfected.'], ['Final walkthrough', 'We review the work with you and provide documentation for your records or insurer.']],
    limits: ['We do not enter a scene until law enforcement or the medical examiner has released it.', 'Porous materials that absorbed fluids, such as carpet pad or drywall, often need to be removed rather than cleaned.', 'Structural repairs after removal are handled by your contractor; we can coordinate with them.'],
    expect: 'Most residential biohazard jobs are completed in one visit, but larger or longer-undiscovered situations can take several days. We explain the expected timeline during the assessment and keep you updated.',
    faqs: [['Is biohazard cleanup different from regular cleaning?', 'Yes. Biohazard cleanup involves materials that can carry bloodborne pathogens and other infectious agents, so it requires trained technicians, protective equipment, EPA-registered disinfectants, and proper packaging of contaminated waste. Household cleaning products and methods are not designed for it.'], ['Can I start cleaning before you arrive?', 'Please don\'t. Contact with blood or bodily fluids carries real health risks. Leave the area closed off and let a trained team handle it.'], ['Will you tell neighbors what happened?', 'No. We arrive in unmarked vehicles, keep details confidential, and only discuss the job with the people you authorize.']],
    related: ['blood-cleanup', 'unattended-death-cleanup', 'crime-scene-cleanup', 'odor-removal']
  },
  'crime-scene-cleanup': {
    situations: ['A home or business after a violent crime, once police release it', 'A vehicle involved in a crime', 'Fingerprint powder and other investigation residue left behind', 'Property managers or landlords who need a unit made safe again'],
    process: [['Release confirmed', 'We confirm the scene has been released by the investigating agency.'], ['Assessment and estimate', 'We review the affected areas and give you a written scope before work begins.'], ['Remediation', 'Biohazards are removed, affected materials are packaged for proper disposal, and surfaces are disinfected.'], ['Residue cleanup', 'Investigation residue such as fingerprint powder is cleaned from surfaces.'], ['Walkthrough and documentation', 'We review the space with you and provide documentation for insurance.']],
    limits: ['We cannot begin until the property is released by the investigating agency.', 'We do not provide investigative, legal, or forensic services.'],
    expect: 'Families are never expected to see the affected area. We can work with a designated contact, a property manager, or an attorney if that is easier for you.',
    faqs: [['Who is responsible for cleaning up after a crime?', 'Once the scene is released, cleanup is generally the responsibility of the property owner. Many people don\'t know that until it happens — we can explain your options by phone.'], ['Does homeowners insurance cover crime scene cleanup?', 'Sometimes. It depends on your policy and the circumstances. We document the work so you can discuss it with your insurer, and Florida\'s crime victim compensation program may help some victims with certain costs.'], ['Do I need to be present?', 'Not necessarily. Many clients authorize us to work while they stay elsewhere.'],
      ['When can crime scene cleanup start?', 'Cleanup can begin once law enforcement or the medical examiner releases the property. Our phone line is answered 24/7, so you can call before the release to plan access and get the next steps.']],
    related: ['blood-cleanup', 'trauma-cleanup', 'biohazard-cleanup', 'vehicle-cleanup']
  },
  'trauma-cleanup': {
    situations: ['Serious injuries at home or at work', 'Medical emergencies that left blood or bodily fluids behind', 'Accidents inside a vehicle', 'Self-harm incidents'],
    process: [['Call us', 'We talk through what happened and what you need, without pressure.'], ['Assessment', 'We identify every affected surface and material.'], ['Estimate', 'You approve a written scope and price first.'], ['Cleanup', 'Contaminated materials are removed and the area is disinfected.'], ['Final review', 'We walk through the space with you or your designated contact.']],
    limits: ['If someone is hurt or in danger, call 911 first. We handle cleanup after the emergency is over.'],
    expect: 'Trauma cleanup is usually completed quickly once the area is assessed. Our priority is making the space safe and doing it discreetly.',
    faqs: [['How quickly can you come out?', 'We\'re available 24/7. When you call, we\'ll give you a realistic arrival estimate for your location.'], ['Do you clean vehicles after an accident?', 'Yes — see our vehicle biohazard cleanup service for cars, trucks, and fleet vehicles.']],
    related: ['blood-cleanup', 'accident-cleanup', 'vehicle-cleanup', 'biohazard-cleanup']
  },
  'unattended-death-cleanup': {
    situations: ['A loved one who passed away at home and was not found right away', 'A tenant death discovered by a landlord or property manager', 'Estate properties that need to be made safe before they can be cleared or sold'],
    process: [['Release confirmed', 'We confirm the medical examiner or authorities have released the property.'], ['Assessment', 'We determine how far contamination has spread, including flooring and subfloor.'], ['Written scope and estimate', 'You approve the plan and price before work begins.'], ['Removal and decontamination', 'Affected materials are removed and the area is cleaned and disinfected.'], ['Odor treatment and walkthrough', 'We treat remaining odor and review the results with you.']],
    limits: ['Personal belongings in the affected area are handled with care; items that cannot be safely cleaned will be discussed with you before disposal.', 'Odor removal can take more than one treatment when an extended time has passed.', 'Repairs after material removal are typically handled by a contractor.'],
    expect: 'South Florida heat and humidity can make these situations progress quickly, so it helps to call as soon as the property is released. We work with families, executors, and property managers, including people managing a property from out of state.',
    faqs: [['Who pays for unattended death cleanup?', 'Typically the property owner or estate. Some homeowners policies may cover part of the cost depending on the policy; we document the work so you can discuss it with your insurer.'], ['Can you help if I live out of state?', 'Yes. We can coordinate access, send photos and documentation, and keep you updated by phone or email.'], ['Can personal items be saved?', 'Often, yes, if they were not affected. We set aside belongings and discuss anything we recommend disposing of before it leaves the property.']],
    related: ['decomposition-cleanup', 'odor-removal', 'estate-cleanout', 'biohazard-cleanup']
  },
  'blood-cleanup': {
    situations: ['Injuries at home, at work, or in a vehicle', 'Medical events such as a fall or hemorrhage', 'Blood found on carpet, upholstery, mattresses, or hard surfaces'],
    process: [['Call or request help', 'Tell us roughly where the blood is and on what materials.'], ['Assessment', 'We check visible areas and materials underneath, like carpet pad.'], ['Estimate', 'You approve a written scope first.'], ['Cleanup', 'Contaminated materials are removed or cleaned and surfaces are disinfected.'], ['Disposal', 'Contaminated waste is packaged and handled according to applicable rules.']],
    limits: ['Blood that has soaked into porous materials usually requires removing that material.'],
    expect: 'Small, contained jobs are often finished in a few hours. We\'ll tell you what to expect after the assessment.',
    faqs: [['Is it safe to clean up blood myself?', 'Blood can carry bloodborne pathogens such as hepatitis B, hepatitis C, and HIV. We recommend keeping the area closed off and having trained professionals handle it.'], ['Can you clean blood from a car?', 'Yes — see our vehicle biohazard cleanup service.'],
      ['How long does blood cleanup take?', 'Many blood cleanups are finished within a few hours to one day. Larger areas, blood that has soaked into carpet, padding, or drywall, and materials that must be removed can take longer. We explain the expected timeline with your written estimate.']],
    related: ['biohazard-cleanup', 'trauma-cleanup', 'vehicle-cleanup', 'crime-scene-cleanup']
  },
  'suicide-cleanup': {
    situations: ['A loss at home, in a vehicle, or at a business', 'Families who want someone else to handle the cleanup entirely'],
    process: [['A private conversation', 'We listen, answer questions, and never rush you.'], ['Assessment and estimate', 'A designated contact can approve the scope if the family prefers.'], ['Cleanup', 'The area is fully cleaned and disinfected, quietly and respectfully.'], ['Walkthrough', 'We confirm the work is complete with you or your designated contact.']],
    limits: ['We do not discuss the job with anyone you have not authorized.'],
    expect: 'You do not need to be present or see the affected area. We can coordinate with a family member, friend, attorney, or property manager.',
    faqs: [['Will you be discreet?', 'Yes. Unmarked vehicles, plain clothing on arrival, and complete confidentiality.'], ['Where can I find support after a loss?', 'If you or someone you know is struggling, you can call or text 988 to reach the 988 Suicide & Crisis Lifeline any time.']],
    related: ['biohazard-cleanup', 'unattended-death-cleanup', 'odor-removal', 'vehicle-cleanup']
  },
  'decomposition-cleanup': {
    situations: ['Human decomposition after an unattended death', 'Animal decomposition inside walls, attics, crawl spaces, or living areas'],
    process: [['Assessment', 'We locate the source and determine what materials were affected.'], ['Estimate', 'You approve a written scope.'], ['Removal', 'Affected materials are removed and packaged for proper disposal.'], ['Decontamination', 'The area is cleaned and disinfected.'], ['Odor treatment', 'We treat remaining odor and confirm results with you.']],
    limits: ['Odor can take more than one treatment to resolve.', 'Removal of drywall, flooring, or subfloor may be needed; repairs are handled by a contractor.'],
    expect: 'Timelines depend on how long the situation went undiscovered and what materials were affected. We explain this clearly before work begins.',
    faqs: [['Why does the smell come back after cleaning?', 'Odor-causing material can soak into subfloor, drywall, and other porous materials. Treating only the surface rarely solves it, which is why we focus on finding and removing the source.']],
    related: ['unattended-death-cleanup', 'odor-removal', 'animal-waste-removal', 'biohazard-cleanup']
  },
  'hoarding-cleanup': {
    situations: ['A family member\'s home that has become unsafe or unlivable', 'Properties facing code enforcement, eviction, or sale', 'Homes with accumulated waste, animal contamination, or pest activity', 'Estate properties that need to be cleared'],
    process: [['Conversation', 'We talk with you (and the resident, when appropriate) about goals and anything that must be saved.'], ['Walkthrough and estimate', 'We assess the property and give a written scope, often room by room.'], ['Sorting and removal', 'Items are sorted to keep, donate, or dispose of, following your instructions.'], ['Cleaning and sanitizing', 'Once cleared, the home is cleaned, sanitized, and deodorized.'], ['Final walkthrough', 'We review the results and any remaining concerns with you.']],
    limits: ['We do not throw away personal items without the client\'s direction.', 'Structural, electrical, or plumbing repairs discovered during the clean-out need a licensed contractor.', 'Mental health support is outside our scope; we are glad to work alongside case managers and counselors.'],
    expect: 'Hoarding clean-outs can take anywhere from one day to several weeks depending on the size of the home and how much needs to be sorted. We work at a pace the resident can handle and keep the process respectful.',
    faqs: [['Do you judge or rush the homeowner?', 'No. We work patiently, and the resident or family decides what stays.'], ['Can you work with a case manager or family remotely?', 'Yes. We regularly coordinate with family members, case managers, landlords, and attorneys.'], ['Can you deal with animal waste or pests in the home?', 'We handle animal waste and contaminated materials. For active pest infestations we recommend a licensed pest control company, and we can coordinate timing.'],
      ['What happens at a hoarding cleanup assessment?', 'We start with a private phone conversation, then walk through the home or review photos. Together we agree on what is being kept, what we should look for, and any safety concerns, and you get a written scope and estimate before work begins.']],
    related: ['estate-cleanout', 'odor-removal', 'urine-and-feces-cleanup', 'gross-filth-cleanup']
  },
  'odor-removal': {
    situations: ['Odor after a death or decomposition', 'Smoke and nicotine odor', 'Pet urine and waste odor', 'Lingering odor after a hoarding clean-out or sewage problem', 'Odor in a vehicle'],
    process: [['Find the source', 'We identify what is causing the odor and where it has spread.'], ['Remove or clean the source', 'Contaminated materials are cleaned or removed.'], ['Treat the space', 'We use professional deodorization methods suited to the situation.'], ['Check results', 'We confirm results with you and recommend next steps if any odor remains.']],
    limits: ['Masking products are not a fix. If the source remains, the odor usually returns.', 'Some severe odors need more than one treatment, and some materials cannot be saved.', 'We do not promise complete odor elimination in every case; we will tell you honestly what to expect.'],
    expect: 'Most odor jobs need a source-removal step followed by treatment. We\'ll explain which steps your situation needs and why.',
    faqs: [['Can you get rid of odor without removing materials?', 'Sometimes. It depends on what caused the odor and what it soaked into. We will tell you after the assessment.'], ['Do you treat odor in cars?', 'Yes, we treat vehicle odors as part of our vehicle services.']],
    related: ['decomposition-cleanup', 'nicotine-odor-removal', 'urine-and-feces-cleanup', 'vehicle-cleanup']
  },
  'rodent-waste-removal': {
    situations: ['Droppings and nesting in attics, garages, cabinets, or crawl spaces', 'Contaminated insulation or stored items', 'Odor from rodent urine or a dead animal'],
    process: [['Assessment', 'We find affected areas and materials.'], ['Containment', 'Work areas are contained to limit the spread of dust and particles.'], ['Removal', 'Droppings, nesting, and contaminated materials are removed.'], ['Disinfection', 'Surfaces are disinfected and deodorized.']],
    limits: ['We are not a pest control company. Have a licensed exterminator address entry points and active activity; we can coordinate timing so cleanup happens after exclusion.'],
    expect: 'Sweeping or vacuuming rodent droppings can stir up particles. Avoid disturbing the area and let us handle the cleanup.',
    faqs: [['Is rodent waste dangerous?', 'Rodent droppings and urine can carry diseases, including hantavirus and salmonella. The CDC advises against sweeping or vacuuming droppings because it can put particles in the air.'], ['Do you replace insulation?', 'We can remove contaminated insulation. Replacement is typically done by an insulation contractor.'],
      ['How do I arrange rodent contamination cleanup?', 'Have a pest control company remove the rodents and seal entry points first, so the area does not get recontaminated. Then call us for an assessment and a written estimate for the cleanup.']],
    related: ['attic-crawlspace-decontamination', 'animal-waste-removal', 'odor-removal', 'infectious-disease-cleanup']
  },
  'infectious-disease-cleanup': {
    situations: ['Homes after an illness when the family wants a thorough disinfection', 'Offices, gyms, and facilities after a reported illness', 'Shared spaces such as common areas in condos and rentals'],
    process: [['Scope', 'We agree on the rooms, surfaces, and schedule.'], ['Cleaning', 'Surfaces are cleaned first, because disinfectants work best on clean surfaces.'], ['Disinfection', 'We apply EPA-registered disinfectants following label directions.'], ['Documentation', 'You receive a record of the areas treated.']],
    limits: ['Disinfection reduces risk but cannot guarantee a space is free of all pathogens.', 'We follow product label directions and public health guidance; we do not provide medical advice.'],
    expect: 'Commercial work can often be scheduled after hours to minimize disruption.',
    faqs: [['Do you use hospital-grade products?', 'We use EPA-registered disinfectants appropriate for the situation and apply them according to label directions.']],
    related: ['biohazard-cleanup', 'commercial-biohazard-cleanup', 'deep-cleaning', 'rodent-waste-removal']
  },
  'vehicle-cleanup': {
    situations: ['Blood or bodily fluids in a vehicle after an accident, injury, or medical event', 'An unattended death inside a vehicle', 'Vomit, urine, or waste contamination', 'Fleet, rideshare, and emergency vehicles'],
    process: [['Assessment', 'We check seats, carpets, headliner, and hidden areas under seats.'], ['Estimate', 'You approve the scope first.'], ['Removal and cleaning', 'Contaminated materials are cleaned or removed.'], ['Disinfection and odor treatment', 'The interior is disinfected and deodorized.']],
    limits: ['Some seats, carpets, or components may need replacement by an auto upholstery shop if contamination is severe.', 'We clean the vehicle; we do not perform mechanical or body repairs.'],
    expect: 'For everyday interior detailing that does not involve biohazards, see our scheduled vehicle interior deep cleaning service.',
    faqs: [['Can you come to the vehicle?', 'In many cases, yes. Tell us where the vehicle is when you call.'], ['Is vehicle biohazard cleanup covered by auto insurance?', 'Sometimes, depending on your policy and what happened. We document the work for your insurer.'],
      ['What is the difference between vehicle biohazard cleanup and an interior deep clean?', 'Vehicle biohazard cleanup is for blood, bodily fluids, or a death in a vehicle and follows biohazard safety and disposal practices. For everyday dirt, pet hair, odors, and allergens, see our separate vehicle interior deep cleaning service.']],
    related: ['vehicle-interior-deep-cleaning', 'trauma-cleanup', 'blood-cleanup', 'odor-removal']
  },
  'carpet-extraction-cleaning': {
    situations: ['Heavily soiled carpets and rugs in homes or offices', 'Upholstery that needs a deeper clean than vacuuming', 'Carpets after a pet, sewage-free water, or odor issue'],
    process: [['Inspection', 'We check fiber type, stains, and condition.'], ['Pre-treatment', 'Stains and traffic areas are pre-treated.'], ['Hot-water extraction', 'Professional equipment rinses and extracts soil from the fibers.'], ['Drying', 'We speed up drying and let you know when it is safe to walk on.']],
    limits: ['Some stains and damage are permanent; we will tell you before we start.', 'Carpet contaminated by blood, sewage, or decomposition is a biohazard job, not a routine carpet cleaning.'],
    expect: 'Most carpets are dry within several hours depending on airflow and humidity.',
    faqs: [['Is this the same as biohazard carpet cleanup?', 'No. Routine extraction is for normal soil and stains. If carpet was contaminated with blood or other bodily fluids, it is handled as biohazard cleanup and often needs to be removed.'],
      ['What can be cleaned with hot-water extraction?', 'Carpets, area rugs, and upholstery in homes, rentals, and businesses. We will tell you during the estimate if a material is not suited to extraction.']],
    related: ['deep-cleaning', 'odor-removal', 'rental-deep-cleaning', 'vehicle-cleanup']
  },
  'biohazard-waste-disposal': {
    situations: ['Contaminated materials generated during a cleanup', 'Sharps and needles found on a property', 'Businesses that need a one-time removal of biohazardous materials'],
    process: [['Identify materials', 'We determine what is regulated waste and what is ordinary debris.'], ['Package', 'Materials are packaged and labeled according to applicable rules.'], ['Transport and disposal', 'Waste is routed through compliant disposal channels.'], ['Records', 'Documentation is provided for your records where applicable.']],
    limits: ['Regulated medical waste must be handled under Florida Department of Health rules; ask us how your waste will be transported and documented.'],
    expect: 'Biohazardous waste should never go out with household trash.',
    faqs: [['Can I put biohazard waste in my regular trash?', 'No. Materials contaminated with blood or other potentially infectious materials need proper packaging and disposal.']],
    related: ['biohazard-cleanup', 'medical-waste-cleanup', 'homeless-camp-cleanup', 'crime-scene-cleanup']
  }
};

// Scheduled, non-biohazard vehicle service. Owner-confirmed scope (Dec 2026): commercial-grade steam, hot-water
// extraction, pet hair and odor treatment, leather cleaning and conditioning; mobile service or drop-off.
// No prices are published (estimate-based). Do not add vehicle types (boats, RVs) or claims the owner hasn't confirmed.
const VEHICLE_INTERIOR = {
  title: 'Vehicle Interior Deep Cleaning',
  h1: 'Car Interior Deep Cleaning & Detailing in South Florida',
  seoTitle: 'Car Interior Deep Cleaning & Detailing | Peak Bio Clean',
  metaDescription: 'Car interior deep cleaning with commercial-grade steam and hot-water extraction. Pet hair, odor, allergen and leather care. Mobile or drop-off in South Florida.',
  sub: 'Commercial-grade steam and hot-water extraction for car, truck, and SUV interiors, with pet hair, odor, and allergen treatment.',
  lead: 'A deeper clean than a standard detail. We steam-clean and hot-water extract your seats, carpets, mats, and every surface, then treat pet hair, odors, and allergens. Mobile service at your home or work, or drop-off, across Broward, Miami-Dade, and Palm Beach.',
  intros: [
    'Most car washes and quick details vacuum the floor and wipe the dash. A deep interior clean goes after what lives below the surface: the dust, pollen, pet dander, spilled drinks, and odors that work their way into seat foam, carpet padding, vents, and seams.',
    'Peak Bio Clean is a specialty cleaning company, so we approach a vehicle interior the way we approach any space that needs to be truly clean, with commercial-grade steam, hot-water extraction, and attention to the spots people miss. It is a good fit for allergy sufferers, pet owners, families with car seats, rideshare drivers, and anyone preparing a vehicle for sale.',
    'This is a scheduled service for everyday dirt, stains, and odors. If a vehicle has blood, bodily fluids, or other biohazards inside, see vehicle biohazard cleanup instead so the job is handled with the right precautions.'
  ],
  features: [
    ['steam', 'Commercial-grade steam cleaning', 'High-temperature steam lifts grime from vents, cup holders, consoles, door pockets, seat seams, and other hard-to-reach areas.'],
    ['water', 'Hot-water extraction', 'Seats, carpets, and floor mats are shampooed and extracted to pull out soil, spills, and residue, not just surface dirt.'],
    ['paw', 'Pet hair removal', 'Embedded pet hair is worked out of carpet and upholstery fibers, including the cargo area.'],
    ['wind', 'Odor treatment', 'We find and treat the source of common odors from pets, smoke, food, spills, and mildew instead of covering them up.'],
    ['leaf', 'Allergen reduction', 'Steam and extraction help remove dust, pollen, and dander trapped in fabric, carpet, and vents.'],
    ['seat', 'Leather cleaning & conditioning', 'Leather seats are cleaned and conditioned to remove body oils and grime and help keep the leather supple.']
  ],
  incl: [
    'Thorough vacuuming of seats, carpets, floor mats, and cargo area',
    'Commercial-grade steam cleaning of vents, consoles, cup holders, door panels, and seams',
    'Hot-water extraction (shampoo) of fabric seats, carpets, and floor mats',
    'Pet hair removal from upholstery and carpet',
    'Odor treatment at the source',
    'Leather seat cleaning and conditioning',
    'Spot treatment of stains',
    'Interior glass and hard surfaces wiped down'
  ],
  situations: [
    'Allergies or asthma and you want dust, pollen, and dander out of the cabin',
    'Pet hair and pet odors in the seats and cargo area',
    'Smoke, food, or mildew smells that keep coming back',
    'Kids, car seats, and spilled drinks and snacks',
    'Rideshare, delivery, and work vehicles that see heavy use',
    'Preparing to sell a car or turn in a lease',
    'You bought a used car and want it truly clean'
  ],
  compare: [
    ['Vacuum and wipe-down', true, true],
    ['Steam cleaning of vents, consoles, and seams', 'Sometimes, as an add-on', true],
    ['Hot-water extraction of seats and carpets', 'Often an add-on', true],
    ['Embedded pet hair removal', 'Light only', true],
    ['Odor treated at the source', 'Usually air freshener', true],
    ['Allergen-focused cleaning', false, true],
    ['Leather cleaning and conditioning', 'Varies', true]
  ],
  process: [
    ['Request a quote', 'Tell us the vehicle, its condition, and whether you want mobile service or drop-off. Photos help us quote faster.'],
    ['Quote and schedule', 'We confirm exactly what is included and the price before booking.'],
    ['Deep clean', 'Vacuum, steam, extraction, pet hair, odor, and leather care, based on what your vehicle needs.'],
    ['Walkthrough', 'We review the results with you and let you know when the seats and carpets are dry.']
  ],
  limits: [
    'Some stains and odors cannot be fully removed, especially if they are old or have damaged the material. We tell you what to expect before we start.',
    'This service does not include exterior washing, paint correction, or mechanical work.',
    'Biohazard contamination (blood, bodily fluids) is handled under vehicle biohazard cleanup.'
  ],
  faqs: [
    ['How much does car interior deep cleaning cost?', 'It depends on the vehicle size, how dirty it is, and how much pet hair, staining, or odor is involved. We give you a clear quote before any work begins, and sending a few photos usually gets you a quote faster.'],
    ['Do you come to me, or do I drop the vehicle off?', 'Either. We offer mobile interior cleaning at your home or workplace in South Florida, or you can drop the vehicle off.'],
    ['How is this different from a regular car detail?', 'A standard detail usually focuses on vacuuming and wiping surfaces. A deep interior clean adds commercial-grade steam, hot-water extraction of seats and carpets, source-level odor treatment, and thorough pet hair removal.'],
    ['Can you get the smoke smell out of my car?', 'Smoke odor often improves significantly with extraction of the fabric, steam cleaning of hard surfaces and vents, and odor treatment. Very old or heavy smoke odor may not be fully removable, and we will tell you what to expect up front.'],
    ['Does steam cleaning help with allergies?', 'Steam and hot-water extraction help remove dust, pollen, and pet dander that build up in fabric, carpet, and vents, which many allergy sufferers notice. It is a cleaning service, not a medical treatment.'],
    ['How long does it take, and how long do the seats take to dry?', 'Most interior deep cleans take a few hours depending on the vehicle and its condition. Seats and carpets are usually dry within several hours depending on humidity and airflow; we let you know when the vehicle is ready.'],
    ['Do you clean leather seats?', 'Yes. Leather seats are cleaned and then conditioned.'],
    ['Can you remove pet hair completely?', 'We remove pet hair thoroughly from upholstery, carpet, and the cargo area. Hair that is woven deep into some fabrics can be stubborn, but most vehicles come out dramatically better.'],
    ['Is this the same as vehicle biohazard cleanup?', 'No. Interior deep cleaning is for normal dirt, stains, pet hair, and odors. Blood, bodily fluids, or decomposition in a vehicle is a biohazard job and is handled as vehicle biohazard cleanup.'],
    ['Which areas do you serve?', 'Broward, Miami-Dade, and Palm Beach counties, including Fort Lauderdale, Miami, West Palm Beach, Boca Raton, Hollywood, Pembroke Pines, Coral Springs, and nearby cities.']
  ],
  keywords: ['car interior detailing', 'interior car cleaning', 'car upholstery cleaning', 'car seat shampoo', 'steam cleaning car interior', 'mobile interior detailing', 'pet hair removal', 'car odor removal', 'leather seat cleaning'],
  related: ['carpet-extraction-cleaning', 'odor-removal', 'vehicle-cleanup']
};

module.exports = { GROUPS, SHORT, CARD, DETAIL, VEHICLE_INTERIOR, CONFIRMED_PROPERTY };
