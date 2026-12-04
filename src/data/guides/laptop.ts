import type { Guide } from '../types'

export const laptopGuide: Guide = {
  id: 'laptop-001',
  title: 'Repair: Replace a Laptop SSD',
  summary: 'Open the bottom panel, disconnect the battery, and swap the SSD safely.',
  category: 'electronics',
  difficulty: 'medium',
  timeEstimate: '25–40 min',
  modelPath: '/models/laptop/laptop.glb',
  parts: [
    'laptop_lid',
    'laptop_base',
    'laptop_battery',
    'laptop_ssd',
    'laptop_fan',
    'laptop_bottom_cover',
  ],
  tools: ['Phillips #0 screwdriver', 'Plastic pry tool', 'Anti-static wrist strap'],
  overview: { position: [1.3, 1, 1.5], target: [0, 0.05, 0] },
  explode: {
    laptop_bottom_cover: [0, 0.45, 0],
    laptop_battery: [0, 0.22, 0.25],
    laptop_ssd: [-0.25, 0.22, -0.1],
    laptop_fan: [0.25, 0.22, -0.15],
  },
  steps: [
    {
      id: 1,
      title: 'Power off and prepare',
      description:
        'Shut the laptop down completely, unplug the charger, and flip it upside down on a soft, clean surface. Put on your anti-static strap.',
      tools: ['Anti-static wrist strap'],
      highlight: [
        'laptop_lid',
        'laptop_base',
        'laptop_battery',
        'laptop_ssd',
        'laptop_fan',
        'laptop_bottom_cover',
      ],
      fallbackImage: '/images/steps/laptop-01.svg',
    },
    {
      id: 2,
      title: 'Remove the bottom cover',
      description:
        'Unscrew every screw on the bottom panel, keeping them in order. Work a plastic pry tool around the edge to release the clips, then lift the cover off.',
      tools: ['Phillips #0 screwdriver', 'Plastic pry tool'],
      highlight: ['laptop_bottom_cover'],
      cameraPosition: [0.9, 1.2, 0.9],
      cameraTarget: [0, 0.1, 0],
      fallbackImage: '/images/steps/laptop-02.svg',
    },
    {
      id: 3,
      title: 'Disconnect the battery',
      description:
        'Before touching anything else, unplug the battery connector from the motherboard. This cuts power to every component you will handle.',
      tools: ['Plastic pry tool'],
      highlight: ['laptop_battery'],
      cameraPosition: [0, 1.1, 1.2],
      cameraTarget: [0, 0.08, 0.2],
      fallbackImage: '/images/steps/laptop-03.svg',
    },
    {
      id: 4,
      title: 'Swap the SSD',
      description:
        'Remove the retaining screw, then slide the old SSD out at a slight angle. Insert the new drive at the same angle, press it down, and secure it with the screw.',
      tools: ['Phillips #0 screwdriver'],
      highlight: ['laptop_ssd'],
      cameraPosition: [-0.9, 0.9, 0.6],
      cameraTarget: [-0.3, 0.08, -0.1],
      fallbackImage: '/images/steps/laptop-04.svg',
    },
    {
      id: 5,
      title: 'Reconnect and close up',
      description:
        'Plug the battery connector back in, check that nothing is loose, then press the bottom cover into place and refit all screws.',
      tools: ['Phillips #0 screwdriver'],
      highlight: ['laptop_battery', 'laptop_bottom_cover'],
      cameraPosition: [1.1, 1, 1.3],
      cameraTarget: [0, 0.08, 0],
      fallbackImage: '/images/steps/laptop-05.svg',
    },
  ],
}