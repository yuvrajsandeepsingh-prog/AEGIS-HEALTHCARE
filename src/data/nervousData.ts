// Canonical Nervous System Structures
// Derived from BodyParts3D (The Database Center for Life Science) under CC BY 4.0 / CC BY-SA 2.1 JP
import { AnatomicalStructure } from '../types/anatomy';

export const NERVOUS_STRUCTURES: AnatomicalStructure[] = [
  // --- CENTRAL NERVOUS SYSTEM ---
  {
    id: 'brain',
    name: 'Brain & Cerebral Hemispheres',
    latinName: 'Encephalon (FMA50801)',
    system: 'nervous',
    region: 'head_neck',
    viewAspect: 'both',
    description: 'Central computer of the nervous system comprising cerebrum, cerebellum, and brainstem housed inside the cranial cavity.',
    anatomicalRole: 'Integrates sensory perceptions, initiates voluntary motor directives, and controls cognitive/autonomic functions.',
    position: [0.0, 1.86, 0.0]
  },
  {
    id: 'spinal-cord',
    name: 'Spinal Cord (Medulla Spinalis)',
    latinName: 'Medulla spinalis (FMA7186)',
    system: 'nervous',
    region: 'back',
    viewAspect: 'posterior',
    description: 'Cylindrical bundle of nerve tissue extending from medulla oblongata through vertebral canal down to conus medullaris at L1-L2.',
    anatomicalRole: 'Conveys ascending sensory afferents to brain and descending motor efferents to peripheral musculature.',
    position: [0, 0.95, -0.05]
  },
  {
    id: 'medulla-oblongata',
    name: 'Medulla Oblongata & Brainstem',
    latinName: 'Medulla oblongata (FMA62004)',
    system: 'nervous',
    region: 'head_neck',
    viewAspect: 'both',
    description: 'Most caudal segment of brainstem connecting pons to spinal cord, housing cardiorespiratory and vasomotor control centers.',
    anatomicalRole: 'Autonomic regulation of heart rate, arterial pressure, respiratory rhythm, and protective reflexes.',
    position: [0, 1.70, -0.02]
  },
  {
    id: 'cauda-equina',
    name: 'Cauda Equina',
    latinName: 'Cauda equina (FMA62646)',
    system: 'nervous',
    region: 'back',
    viewAspect: 'posterior',
    description: 'Horse-tail collection of intradural lumbosacral spinal nerve roots descending within lumbar thecal sac below conus medullaris.',
    anatomicalRole: 'Innervates pelvic floor, bladder/bowel sphincters, and lower extremities.',
    position: [0, 0.35, -0.04]
  },

  // --- CERVICAL & BRACHIAL PLEXUS (HEAD, NECK & UPPER EXTREMITIES) ---
  {
    id: 'cervical-plexus',
    name: 'Cervical Plexus & Phrenic Nerve',
    latinName: 'Plexus cervicalis',
    system: 'nervous',
    region: 'head_neck',
    viewAspect: 'both',
    description: 'Nerve network formed by C1-C4 ventral rami supplying cervical musculature, diaphragm (phrenic N.), and cutaneous scalp/neck.',
    anatomicalRole: 'Diaphragmatic respiratory motor drive (C3,4,5 keep the diaphragm alive) and cervical cutaneous sensation.',
    position: [0, 1.58, 0.02]
  },
  {
    id: 'brachial-plexus',
    name: 'Brachial Plexus (Roots, Trunks & Cords)',
    latinName: 'Plexus brachialis (FMA5901)',
    system: 'nervous',
    region: 'chest',
    viewAspect: 'anterior',
    description: 'Somatic nerve network formed by anterior rami of C5-T1 spinal nerves crossing posterior triangle of neck into axilla.',
    anatomicalRole: 'Complete sensory and motor innervation to pectoral girdle, shoulder, arm, forearm, and hand.',
    position: [0.12, 1.38, 0.02]
  },
  {
    id: 'radial-nerve',
    name: 'Radial Nerve (C5-T1)',
    latinName: 'Nervus radialis',
    system: 'nervous',
    region: 'upper_extremities',
    viewAspect: 'both',
    description: 'Major peripheral nerve emerging from posterior cord of brachial plexus, spiraling around humeral radial groove into forearm extensors.',
    anatomicalRole: 'Innervates triceps brachii, wrist extensors (wrist drop prevention), and dorsal anatomical snuffbox sensation.',
    position: [0.38, 0.95, -0.02]
  },
  {
    id: 'median-nerve',
    name: 'Median Nerve (C6-T1)',
    latinName: 'Nervus medianus',
    system: 'nervous',
    region: 'upper_extremities',
    viewAspect: 'anterior',
    description: 'Arises from lateral and medial cords of brachial plexus, descending anterior arm through carpal tunnel into palmar thumb/fingers.',
    anatomicalRole: 'Forearm flexors, thenar muscles (thumb opposition), and palmar digital sensation (palmar digits 1-3.5).',
    position: [0.42, 0.82, 0.01]
  },
  {
    id: 'ulnar-nerve',
    name: 'Ulnar Nerve (C8-T1)',
    latinName: 'Nervus ulnaris',
    system: 'nervous',
    region: 'upper_extremities',
    viewAspect: 'both',
    description: 'Originates from medial cord of brachial plexus, passing behind medial epicondyle ("funny bone") into medial forearm and Guyon canal.',
    anatomicalRole: 'Intrinsic hand interossei (finger adduction/abduction), hypothenar eminence, and medial 1.5 digits sensation.',
    position: [0.46, 0.78, -0.01]
  },

  // --- THORACIC & AUTONOMIC NERVES (TORSO) ---
  {
    id: 'intercostal-nerves',
    name: 'Intercostal Nerves (T1-T12)',
    latinName: 'Nervi intercostales',
    system: 'nervous',
    region: 'chest',
    viewAspect: 'both',
    description: 'Ventral rami of thoracic spinal nerves coursing along subcostal grooves beneath intercostal artery and vein.',
    anatomicalRole: 'Innervates intercostal muscles (respiratory chest wall expansion) and dermatomal trunk sensation.',
    position: [0.10, 1.10, 0.02]
  },
  {
    id: 'vagus-nerve',
    name: 'Vagus Nerve (Cranial Nerve X) & Sympathetic Trunk',
    latinName: 'Nervus vagus (CN X) & Truncus sympathicus',
    system: 'nervous',
    region: 'chest',
    viewAspect: 'anterior',
    description: 'Longest cranial nerve descending through carotid sheath alongside sympathetic chain trunk down to abdominal viscera.',
    anatomicalRole: 'Parasympathetic control of heart rate, bronchial constriction, gastrointestinal peristalsis, and visceral afferents.',
    position: [0.03, 1.25, 0.04]
  },

  // --- LUMBOSACRAL PLEXUS & LOWER EXTREMITIES ---
  {
    id: 'lumbar-plexus',
    name: 'Lumbar Plexus (L1-L4)',
    latinName: 'Plexus lumbalis',
    system: 'nervous',
    region: 'back',
    viewAspect: 'posterior',
    description: 'Anterior rami network located within psoas major muscle giving rise to femoral, obturator, and lateral femoral cutaneous nerves.',
    anatomicalRole: 'Motor and sensory supply to lower abdominal wall, anterior thigh, and medial leg.',
    position: [0.05, 0.55, -0.03]
  },
  {
    id: 'femoral-nerve',
    name: 'Femoral Nerve (L2-L4)',
    latinName: 'Nervus femoralis',
    system: 'nervous',
    region: 'lower_extremities',
    viewAspect: 'anterior',
    description: 'Largest branch of lumbar plexus passing beneath inguinal ligament lateral to femoral artery into femoral triangle.',
    anatomicalRole: 'Quadriceps femoris motor power (knee extension), iliopsoas hip flexion, and saphenous medial leg sensation.',
    position: [0.14, 0.15, 0.03]
  },
  {
    id: 'sciatic-nerve',
    name: 'Sciatic Nerve (L4-S3)',
    latinName: 'Nervus ischiadicus',
    system: 'nervous',
    region: 'lower_extremities',
    viewAspect: 'posterior',
    description: 'Largest and longest peripheral nerve in human body, exiting greater sciatic foramen beneath piriformis down posterior thigh.',
    anatomicalRole: 'Hamstring knee flexion, adductor magnus, and all muscle motor/sensory supply below knee joint via tibial and peroneal branches.',
    position: [0.16, -0.25, -0.03]
  },
  {
    id: 'common-peroneal-nerve',
    name: 'Common Peroneal (Fibular) Nerve',
    latinName: 'Nervus fibularis communis',
    system: 'nervous',
    region: 'lower_extremities',
    viewAspect: 'both',
    description: 'Lateral terminal branch of sciatic nerve winding around neck of fibula into deep and superficial peroneal nerves.',
    anatomicalRole: 'Anterior leg foot dorsiflexion (foot drop prevention), eversion, and dorsal foot skin sensation.',
    position: [0.17, -0.75, 0.02]
  },
  {
    id: 'tibial-nerve',
    name: 'Tibial Nerve (L4-S3)',
    latinName: 'Nervus tibialis',
    system: 'nervous',
    region: 'lower_extremities',
    viewAspect: 'posterior',
    description: 'Medial terminal branch of sciatic nerve descending deep posterior calf behind medial malleolus into plantar foot.',
    anatomicalRole: 'Gastrocnemius/soleus plantarflexion, deep flexors, Achilles reflex arc, and plantar foot sensation.',
    position: [0.15, -1.15, -0.02]
  },

  // --- SPINAL NERVE ROOTS ---
  {
    id: 'nerve-c1',
    name: 'C1 Spinal Nerve (Suboccipital)',
    latinName: 'Nervus cervicalis 1',
    system: 'nervous',
    region: 'head_neck',
    viewAspect: 'posterior',
    description: 'Emerges above atlas vertebra to innervate suboccipital triangle musculature.',
    anatomicalRole: 'Suboccipital head extension and rotation motor control.',
    position: [0, 1.68, -0.04]
  },
  {
    id: 'nerve-c5',
    name: 'C5 Spinal Nerve Root',
    latinName: 'Nervus cervicalis 5',
    system: 'nervous',
    region: 'head_neck',
    viewAspect: 'both',
    description: 'Emerges between C4-C5 vertebrae to contribute to phrenic nerve and upper trunk of brachial plexus.',
    anatomicalRole: 'Innervates deltoid (shoulder abduction) and biceps brachii; standard biceps reflex.',
    position: [0.03, 1.50, -0.03]
  },
  {
    id: 'nerve-c6',
    name: 'C6 Spinal Nerve Root',
    latinName: 'Nervus cervicalis 6',
    system: 'nervous',
    region: 'head_neck',
    viewAspect: 'both',
    description: 'Key cervical root contributing to musculocutaneous and radial nerves.',
    anatomicalRole: 'Innervates wrist extensors and thumb dermatome; standard brachioradialis reflex.',
    position: [0.03, 1.45, -0.03]
  },
  {
    id: 'nerve-c7',
    name: 'C7 Spinal Nerve Root',
    latinName: 'Nervus cervicalis 7',
    system: 'nervous',
    region: 'head_neck',
    viewAspect: 'both',
    description: 'Central cervical root traversing C6-C7 neuroforamen into middle trunk of brachial plexus.',
    anatomicalRole: 'Triceps elbow extension and index/middle finger sensory dermatome; standard triceps reflex.',
    position: [0.03, 1.40, -0.03]
  },
  {
    id: 'nerve-c8',
    name: 'C8 Spinal Nerve Root',
    latinName: 'Nervus cervicalis 8',
    system: 'nervous',
    region: 'head_neck',
    viewAspect: 'both',
    description: 'Emerges between C7 and T1 into lower trunk of brachial plexus.',
    anatomicalRole: 'Finger flexors (grip strength) and medial hand/little finger sensation.',
    position: [0.03, 1.35, -0.03]
  },
  {
    id: 'nerve-t1',
    name: 'T1 Spinal Nerve Root',
    latinName: 'Nervus thoracicus 1',
    system: 'nervous',
    region: 'chest',
    viewAspect: 'both',
    description: 'First thoracic nerve contributing to lower trunk of brachial plexus and first intercostal nerve.',
    anatomicalRole: 'Intrinsic hand muscles (interossei) and sympathetic outflow to head.',
    position: [0.04, 1.30, -0.03]
  },
  {
    id: 'nerve-l3',
    name: 'L3 Spinal Nerve Root',
    latinName: 'Nervus lumbalis 3',
    system: 'nervous',
    region: 'back',
    viewAspect: 'both',
    description: 'Forms lumbar plexus giving rise to femoral and obturator nerves.',
    anatomicalRole: 'Quadriceps femoris motor strength, knee extension, and anterior thigh sensation.',
    position: [0.04, 0.65, -0.03]
  },
  {
    id: 'nerve-l4',
    name: 'L4 Spinal Nerve Root',
    latinName: 'Nervus lumbalis 4',
    system: 'nervous',
    region: 'back',
    viewAspect: 'both',
    description: 'Major lumbar contributor to femoral nerve and lumbosacral trunk.',
    anatomicalRole: 'Tibialis anterior motor power (foot dorsiflexion) and patellar tendon reflex arc.',
    position: [0.04, 0.58, -0.03]
  },
  {
    id: 'nerve-l5',
    name: 'L5 Spinal Nerve Root',
    latinName: 'Nervus lumbalis 5',
    system: 'nervous',
    region: 'back',
    viewAspect: 'both',
    description: 'Descends across pelvic brim into sacral plexus.',
    anatomicalRole: 'Extensor hallucis longus (great toe dorsiflexion), hip abductors, and lateral leg sensation.',
    position: [0.04, 0.50, -0.03]
  }
];
