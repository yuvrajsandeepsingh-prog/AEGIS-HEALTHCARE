// Canonical Nervous System Structures
// Derived from BodyParts3D (The Database Center for Life Science) under CC BY 4.0 / CC BY-SA 2.1 JP
import { AnatomicalStructure } from '../types/anatomy';

export const NERVOUS_STRUCTURES: AnatomicalStructure[] = [
  {
    id: 'spinal-cord',
    name: 'Spinal Cord (Medulla Spinalis)',
    latinName: 'Medulla spinalis (FMA7186)',
    system: 'nervous',
    region: 'back',
    viewAspect: 'posterior',
    description: 'Cylindrical bundle of nerve tissue extending from medulla oblongata through vertebral canal down to conus medullaris at L1-L2.',
    anatomicalRole: 'Conveys ascending sensory afferents to brain and descending motor efferents to peripheral musculature.',
    position: [0, 0, 0]
  },
  {
    id: 'medulla-oblongata',
    name: 'Medulla Oblongata',
    latinName: 'Medulla oblongata (FMA62004)',
    system: 'nervous',
    region: 'head_neck',
    viewAspect: 'both',
    description: 'Most caudal segment of brainstem connecting pons to spinal cord, housing cardiorespiratory and vasomotor control centers.',
    anatomicalRole: 'Autonomic regulation of heart rate, arterial pressure, respiratory rhythm, and protective reflexes (swallowing, coughing).',
    position: [0, 0, 0]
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
    position: [0, 0, 0]
  },
  {
    id: 'cauda-equina',
    name: 'Cauda Equina',
    latinName: 'Cauda equina (FMA62646)',
    system: 'nervous',
    region: 'back',
    viewAspect: 'posterior',
    description: 'Horse-tail collection of intradural lumbosacral spinal nerve roots descending within lumbar thecal sac below conus medullaris.',
    anatomicalRole: 'Innervates pelvic pelvic floor, bladder/bowel sphincters, and lower extremities.',
    position: [0, 0, 0]
  },
  {
    id: 'nerve-c1',
    name: 'C1 Spinal Nerve (Suboccipital)',
    latinName: 'Nervus cervicalis 1',
    system: 'nervous',
    region: 'head_neck',
    viewAspect: 'posterior',
    description: 'Emerges above atlas vertebra to innervate suboccipital triangle musculature.',
    anatomicalRole: 'Suboccipital head extension and rotation motor control.',
    position: [0, 0, 0]
  },
  {
    id: 'nerve-c5',
    name: 'C5 Spinal Nerve Root',
    latinName: 'Nervus cervicalis 5',
    system: 'nervous',
    region: 'head_neck',
    viewAspect: 'both',
    description: 'Emerges between C4-C5 vertebrae to contribute to phrenic nerve and upper trunk of brachial plexus.',
    anatomicalRole: 'Innervates deltoid (shoulder abduction) and biceps brachii (elbow flexion); standard biceps reflex.',
    position: [0, 0, 0]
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
    position: [0, 0, 0]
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
    position: [0, 0, 0]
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
    position: [0, 0, 0]
  },
  {
    id: 'nerve-t1',
    name: 'T1 Spinal Nerve Root',
    latinName: 'Nervus thoracicus 1',
    system: 'nervous',
    region: 'chest',
    viewAspect: 'both',
    description: 'First thoracic nerve contributing to lower trunk of brachial plexus and first intercostal nerve.',
    anatomicalRole: 'Intrinsic hand muscles (interossei) and sympathetic outflow to head (Horner syndrome axis).',
    position: [0, 0, 0]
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
    position: [0, 0, 0]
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
    position: [0, 0, 0]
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
    position: [0, 0, 0]
  }
];
