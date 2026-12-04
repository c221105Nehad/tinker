import type { Guide } from '../types'

export const chairGuide: Guide = {
  id: 'chair-001',
  title: 'Assembly: Oak Dining Chair',
  summary: 'Put together a solid oak dining chair from four legs, a seat, and a backrest.',
  category: 'furniture',
  difficulty: 'easy',
  timeEstimate: '20–30 min',
  modelPath: '/models/chair/chair.glb',
  parts: [
    'seat',
    'backrest',
    'leg_front_left',
    'leg_front_right',
    'leg_back_left',
    'leg_back_right',
  ],
  tools: ['Allen key (included)', 'Phillips screwdriver'],
  overview: { position: [1.6, 1.2, 2], target: [0, 0.43, 0] },
  explode: {
    seat: [0, 0.25, 0],
    backrest: [0, 0.5, -0.25],
    leg_front_left: [0.2, 0, 0.2],
    leg_front_right: [-0.2, 0, 0.2],
    leg_back_left: [0.2, 0, -0.2],
    leg_back_right: [-0.2, 0, -0.2],
  },
  steps: [
    {
      id: 1,
      title: 'Unpack and identify parts',
      description:
        'Lay out all parts on a soft surface. Confirm you have 4 legs, 1 seat, 1 backrest, and 12 screws.',
      tools: [],
      highlight: [
        'seat',
        'backrest',
        'leg_front_left',
        'leg_front_right',
        'leg_back_left',
        'leg_back_right',
      ],
      fallbackImage: '/images/steps/chair-01.svg',
    },
    {
      id: 2,
      title: 'Attach front legs to seat',
      description:
        'Align each front leg with the mounting holes. Insert two screws per leg and tighten by hand.',
      tools: ['Phillips screwdriver'],
      highlight: ['leg_front_left', 'leg_front_right', 'seat'],
      cameraPosition: [1.5, 1, 2],
      cameraTarget: [0, 0.3, 0],
      fallbackImage: '/images/steps/chair-02.svg',
    },
    {
      id: 3,
      title: 'Attach back legs to seat',
      description:
        'Repeat for the back legs. Do not fully tighten yet — you will need slight play to align the backrest.',
      tools: ['Phillips screwdriver'],
      highlight: ['leg_back_left', 'leg_back_right', 'seat'],
      cameraPosition: [-1.5, 1, -2],
      cameraTarget: [0, 0.3, 0],
      fallbackImage: '/images/steps/chair-03.svg',
    },
    {
      id: 4,
      title: 'Attach backrest',
      description:
        'Slide the backrest into the rear mounting brackets. Insert two screws per side and tighten firmly.',
      tools: ['Phillips screwdriver'],
      highlight: ['backrest', 'seat'],
      cameraPosition: [0, 1.2, 2.5],
      cameraTarget: [0, 0.6, 0],
      fallbackImage: '/images/steps/chair-04.svg',
    },
    {
      id: 5,
      title: 'Tighten all screws',
      description:
        'Go around the chair and tighten every screw firmly. Check for wobble by pressing each corner.',
      tools: ['Phillips screwdriver'],
      highlight: [
        'leg_front_left',
        'leg_front_right',
        'leg_back_left',
        'leg_back_right',
        'backrest',
      ],
      cameraPosition: [2, 1.5, 3],
      cameraTarget: [0, 0.5, 0],
      fallbackImage: '/images/steps/chair-05.svg',
    },
  ],
}