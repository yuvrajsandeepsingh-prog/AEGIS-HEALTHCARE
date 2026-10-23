import { AnatomicalStructure } from '../types/anatomy';

export interface OrganModelSpec {
  id: string;
  name: string;
  fileName: string;
  system: 'organ';
  region: 'head_neck' | 'chest' | 'abdomen';
  description: string;
  meshCount: number;
  highlightSubstructures?: string[];
}

export const ORGAN_MODELS: OrganModelSpec[] = [
  {
    id: 'liver',
    name: 'Liver & Gallbladder',
    fileName: 'liver.glb',
    system: 'organ',
    region: 'abdomen',
    description: 'Hepatic parenchyma, gallbladder reservoir, biliary tract, cystic duct, portal vein and hepatic vascular supply.',
    meshCount: 7,
    highlightSubstructures: ['gallbladder', 'biliary', 'liver', 'portal']
  },
  {
    id: 'gallbladder',
    name: 'Gallbladder & Biliary Tree',
    fileName: 'gallbladder.glb',
    system: 'organ',
    region: 'abdomen',
    description: 'High-detail biliary system: gallbladder reservoir, cystic duct, common hepatic duct, right/left hepatic ducts, and pancreatic confluence.',
    meshCount: 15,
    highlightSubstructures: ['gallbladder', 'cystic-duct', 'common-hepatic-duct', 'pancreatic-duct']
  },
  {
    id: 'pancreas',
    name: 'Pancreas & Biliary Confluence',
    fileName: 'pancreas.glb',
    system: 'organ',
    region: 'abdomen',
    description: 'Elongated retroperitoneal endocrine/exocrine gland, pancreatic duct of Wirsung, duodenal loop and splenic vessels.',
    meshCount: 15,
    highlightSubstructures: ['pancreas', 'pancreatic-duct', 'duodenum']
  },
  {
    id: 'heart',
    name: 'Heart & Great Vessels',
    fileName: 'heart.glb',
    system: 'organ',
    region: 'chest',
    description: 'Four-chambered muscular cardiac pump, myocardium, ascending aorta, pulmonary trunk, superior vena cava, and coronary arteries.',
    meshCount: 11,
    highlightSubstructures: ['left-ventricle', 'right-ventricle', 'ascending-aorta', 'left-coronary']
  },
  {
    id: 'lungs',
    name: 'Lungs & Bronchial Conduits',
    fileName: 'lungs.glb',
    system: 'organ',
    region: 'chest',
    description: 'Paired pulmonary lobes and bronchial segments facilitating systemic gas exchange and oxygenation.',
    meshCount: 20
  },
  {
    id: 'stomach',
    name: 'Stomach & Esophagogastric Junction',
    fileName: 'stomach.glb',
    system: 'organ',
    region: 'abdomen',
    description: 'Muscular J-shaped gastric reservoir, cardia, fundus, body, pylorus, and celiac arterial distribution.',
    meshCount: 9,
    highlightSubstructures: ['stomach', 'esophagus', 'duodenum']
  },
  {
    id: 'kidneys',
    name: 'Kidneys & Ureters',
    fileName: 'kidneys.glb',
    system: 'organ',
    region: 'abdomen',
    description: 'Paired retroperitoneal filtration organs, renal cortex, medullary pyramids, renal arteries, and descending ureters.',
    meshCount: 6,
    highlightSubstructures: ['right-kidney', 'left-kidney', 'right-ureter', 'left-ureter']
  },
  {
    id: 'intestines',
    name: 'Intestines & Colon',
    fileName: 'intestines.glb',
    system: 'organ',
    region: 'abdomen',
    description: 'Complete gastrointestinal transit tract including duodenum, jejunum, ileum, ascending/transverse/descending colon, and appendix.',
    meshCount: 11,
    highlightSubstructures: ['ascending-colon', 'transverse-colon', 'appendix', 'ileum']
  },
  {
    id: 'brain',
    name: 'Brain & Cranial Encephalon',
    fileName: 'brain.glb',
    system: 'organ',
    region: 'head_neck',
    description: 'Cerebral hemispheres (frontal, parietal, temporal, occipital lobes), cerebellum, brainstem (midbrain, pons, medulla), and ventricles.',
    meshCount: 19,
    highlightSubstructures: ['left-frontal', 'right-frontal', 'cerebellum', 'midbrain']
  },
  {
    id: 'spleen',
    name: 'Spleen & Splenic Perfusion',
    fileName: 'spleen.glb',
    system: 'organ',
    region: 'abdomen',
    description: 'Left upper quadrant lymphoid organ, red and white pulp parenchyma, splenic artery, and splenic vein drainage.',
    meshCount: 9,
    highlightSubstructures: ['spleen', 'splenic-artery', 'splenic-vein']
  }
];

export const ORGAN_STRUCTURES: AnatomicalStructure[] = [
  // --- LIVER & GALLBLADDER ---
  {
    id: 'gallbladder',
    name: 'Gallbladder',
    latinName: 'Vesica biliaris (FMA7202)',
    system: 'organ',
    region: 'abdomen',
    viewAspect: 'anterior',
    description: 'Pear-shaped sac nestled beneath the right lobe of the liver that stores, concentrates, and expels bile into the duodenum.',
    anatomicalRole: 'Bile concentration and release during postprandial lipid digestion.',
    position: [0, 0, 0]
  },
  {
    id: 'biliary',
    name: 'Biliary Ducts & Common Bile Duct',
    latinName: 'Ductus choledochus & Ductus hepaticus',
    system: 'organ',
    region: 'abdomen',
    viewAspect: 'anterior',
    description: 'Conduit network carrying bile from hepatic parenchymal canaliculi down to the sphincter of Oddi and duodenum.',
    anatomicalRole: 'Bile conduit and pancreatico-biliary drainage.',
    position: [0, 0, 0]
  },
  {
    id: 'liver',
    name: 'Liver (Hepatic Lobes)',
    latinName: 'Hepar (FMA7197)',
    system: 'organ',
    region: 'abdomen',
    viewAspect: 'anterior',
    description: 'Largest internal organ in the right upper quadrant, performing gluconeogenesis, plasma protein synthesis, and metabolic clearance.',
    anatomicalRole: 'Metabolic clearance, glycogen synthesis, bile production, detoxification.',
    position: [0, 0, 0]
  },
  {
    id: 'portal',
    name: 'Hepatic Portal Vein',
    latinName: 'Vena portae hepatis',
    system: 'organ',
    region: 'abdomen',
    viewAspect: 'anterior',
    description: 'Large vascular trunk formed by the superior mesenteric and splenic veins bringing nutrient-rich blood from gut to liver.',
    anatomicalRole: 'First-pass nutrient delivery and enterohepatic circulation.',
    position: [0, 0, 0]
  },
  {
    id: 'cystic',
    name: 'Cystic Duct',
    latinName: 'Ductus cysticus',
    system: 'organ',
    region: 'abdomen',
    viewAspect: 'anterior',
    description: 'Short duct joining the gallbladder neck with the common hepatic duct, displaying spiraling valves of Heister.',
    anatomicalRole: 'Bidirectional biliary passage between gallbladder and common bile duct.',
    position: [0, 0, 0]
  },

  // --- PANCREAS ---
  {
    id: 'pancreas',
    name: 'Pancreas',
    latinName: 'Pancreas (FMA7198)',
    system: 'organ',
    region: 'abdomen',
    viewAspect: 'anterior',
    description: 'Dual exocrine and endocrine gland nestled in the C-loop of the duodenum, producing digestive proenzymes and insulin/glucagon.',
    anatomicalRole: 'Digestive enzyme release (lipase, amylase, proteases) and systemic glycemic homeostasis.',
    position: [0, 0, 0]
  },
  {
    id: 'pancreatic-duct',
    name: 'Main Pancreatic Duct (Wirsung)',
    latinName: 'Ductus pancreaticus major',
    system: 'organ',
    region: 'abdomen',
    viewAspect: 'anterior',
    description: 'Central collecting tube coursing through the length of the pancreas to empty pancreatic juice into the ampulla of Vater.',
    anatomicalRole: 'Conveys exocrine pancreatic secretion to the digestive tract.',
    position: [0, 0, 0]
  },

  // --- HEART ---
  {
    id: 'heart',
    name: 'Heart (Cardiac Myocardium)',
    latinName: 'Cor (FMA7088)',
    system: 'organ',
    region: 'chest',
    viewAspect: 'anterior',
    description: 'Four-chambered muscular organ located in the middle mediastinum that pumps blood through pulmonary and systemic vascular networks.',
    anatomicalRole: 'Hemodynamic circulation, cardiac output, systemic organ perfusion.',
    position: [0, 0, 0]
  },
  {
    id: 'left-ventricle',
    name: 'Left Ventricle',
    latinName: 'Ventriculus sinister cordis',
    system: 'organ',
    region: 'chest',
    viewAspect: 'anterior',
    description: 'Thick muscular chamber pumping oxygen-rich arterial blood through the aortic valve into the systemic arterial tree.',
    anatomicalRole: 'Systemic systolic stroke volume generation.',
    position: [0, 0, 0]
  },
  {
    id: 'right-ventricle',
    name: 'Right Ventricle',
    latinName: 'Ventriculus dexter cordis',
    system: 'organ',
    region: 'chest',
    viewAspect: 'anterior',
    description: 'Anterior chamber receiving deoxygenated blood from right atrium and ejecting it through pulmonary valve into the lungs.',
    anatomicalRole: 'Pulmonary circulatory perfusion.',
    position: [0, 0, 0]
  },
  {
    id: 'ascending-aorta',
    name: 'Aorta & Aortic Arch',
    latinName: 'Aorta ascendens & Arcus aortae',
    system: 'organ',
    region: 'chest',
    viewAspect: 'anterior',
    description: 'Primary great systemic artery distributing high-pressure oxygenated blood from the left ventricle to the entire body.',
    anatomicalRole: 'Main arterial conduit and systemic pressure damping (Windkessel effect).',
    position: [0, 0, 0]
  },

  // --- LUNGS ---
  {
    id: 'lungs',
    name: 'Lungs & Bronchial Tree',
    latinName: 'Pulmones (FMA7195)',
    system: 'organ',
    region: 'chest',
    viewAspect: 'anterior',
    description: 'Pair of primary spongy respiratory organs situated in thoracic cavities flanking the mediastinum.',
    anatomicalRole: 'Alveolar gas exchange, systemic blood oxygenation, carbon dioxide clearance.',
    position: [0, 0, 0]
  },

  // --- STOMACH ---
  {
    id: 'stomach',
    name: 'Stomach',
    latinName: 'Gaster (FMA7148)',
    system: 'organ',
    region: 'abdomen',
    viewAspect: 'anterior',
    description: 'J-shaped muscular organ in the upper left quadrant that breaks down food through gastric acid, pepsin, and mechanical peristalsis.',
    anatomicalRole: 'Digestive acid secretion, enzymatic protein breakdown, chyme delivery to duodenum.',
    position: [0, 0, 0]
  },

  // --- KIDNEYS ---
  {
    id: 'kidneys',
    name: 'Kidneys (Renal System)',
    latinName: 'Renes (FMA7204)',
    system: 'organ',
    region: 'abdomen',
    viewAspect: 'posterior',
    description: 'Pair of retroperitoneal bean-shaped organs in the posterior abdominal wall filtering blood and regulating fluid-electrolyte balance.',
    anatomicalRole: 'Urine formation, electrolyte clearance, blood pressure regulation via renin-angiotensin-aldosterone axis.',
    position: [0, 0, 0]
  },
  {
    id: 'right-kidney',
    name: 'Right Kidney',
    latinName: 'Ren dexter',
    system: 'organ',
    region: 'abdomen',
    viewAspect: 'posterior',
    description: 'Right retroperitoneal kidney situated slightly lower than left due to the liver.',
    anatomicalRole: 'Right renal filtration and urine formation.',
    position: [0, 0, 0]
  },
  {
    id: 'left-kidney',
    name: 'Left Kidney',
    latinName: 'Ren sinister',
    system: 'organ',
    region: 'abdomen',
    viewAspect: 'posterior',
    description: 'Left retroperitoneal kidney situated adjacent to spleen and descending colon.',
    anatomicalRole: 'Left renal filtration and urine formation.',
    position: [0, 0, 0]
  },

  // --- INTESTINES ---
  {
    id: 'intestines',
    name: 'Intestines & Colon',
    latinName: 'Intestinum & Colon (FMA7199)',
    system: 'organ',
    region: 'abdomen',
    viewAspect: 'anterior',
    description: 'Gastrointestinal tract comprising small intestine (nutrient absorption) and colon (fluid reabsorption, stool formation).',
    anatomicalRole: 'Nutrient absorption, water reabsorption, peristaltic bowel transit.',
    position: [0, 0, 0]
  },
  {
    id: 'ascending-colon',
    name: 'Ascending Colon',
    latinName: 'Colon ascendens',
    system: 'organ',
    region: 'abdomen',
    viewAspect: 'anterior',
    description: 'Retroperitoneal portion of large intestine ascending along right flank from cecum to hepatic flexure.',
    anatomicalRole: 'Water absorption and electrolyte balance.',
    position: [0, 0, 0]
  },
  {
    id: 'transverse-colon',
    name: 'Transverse Colon',
    latinName: 'Colon transversum',
    system: 'organ',
    region: 'abdomen',
    viewAspect: 'anterior',
    description: 'Most mobile portion of colon suspended across abdominal cavity beneath the stomach.',
    anatomicalRole: 'Colonic peristalsis and fecal concentration.',
    position: [0, 0, 0]
  },

  // --- BRAIN ---
  {
    id: 'brain',
    name: 'Brain & Cerebrum',
    latinName: 'Encephalon (FMA50801)',
    system: 'organ',
    region: 'head_neck',
    viewAspect: 'both',
    description: 'Central nervous system organ controlling cognitive function, sensory processing, and autonomic nervous regulation.',
    anatomicalRole: 'Neurological regulation, cognitive function, sensory-motor processing.',
    position: [0, 0, 0]
  },

  // --- SPLEEN ---
  {
    id: 'spleen',
    name: 'Spleen',
    latinName: 'Splen (FMA7196)',
    system: 'organ',
    region: 'abdomen',
    viewAspect: 'both',
    description: 'Secondary lymphoid organ in left hypochondrium filtering old erythrocytes and mounting immune responses.',
    anatomicalRole: 'Erythrocyte filtration, blood reservoir, antibody synthesis.',
    position: [0, 0, 0]
  }
];
