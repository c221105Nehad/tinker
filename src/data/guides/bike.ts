import type { Guide } from '../types'

export const bikeGuide: Guide = {
  id: 'bike-001',
  title: 'Repair: Replace a Bike Front Wheel',
  summary: 'Remove the old front wheel and fit a new one, then check it runs true.',
  category: 'bike',
  difficulty: 'medium',
  timeEstimate: '15–25 min',
  modelPath: '/models/bike/bike.glb',
  parts: [
    'bike_frame',
    'bike_fork',
    'bike_handlebar',
    'bike_front_wheel',
    'bike_rear_wheel',
    'bike_seat',
  ],
  tools: ['15 mm wrench', 'Tire pressure gauge'],
  overview: { position: [2.6, 1.4, 3], target: [0, 0.4, 0] },
  explode: {
    bike_front_wheel: [0.55, 0, 0.2],
    bike_rear_wheel: [-0.55, 0, -0.2],
    bike_fork: [0, 0.2, 0.3],
    bike_handlebar: [0, 0.45, 0.3],
    bike_seat: [0, 0.4, -0.2],
  },
  steps: [
    {
      id: 1,
      title: 'Prepare the bike',
      description:
        'Stand the bike upright on a flat surface, or on a work stand. If you have rim brakes, open the brake release so the tire can pass between the pads.',
      tools: [],
      highlight: [
        'bike_frame',
        'bike_fork',
        'bike_handlebar',
        'bike_front_wheel',
        'bike_rear_wheel',
        'bike_seat',
      ],
      fallbackImage: '/images/steps/bike-01.svg',
    },
    {
      id: 2,
      title: 'Loosen the front axle',
      description:
        'Turn the axle nuts counter-clockwise on both sides of the wheel until they are loose, or open the quick-release lever if your bike has one.',
      tools: ['15 mm wrench'],
      highlight: ['bike_front_wheel', 'bike_fork'],
      cameraPosition: [1.4, 0.6, 1.6],
      cameraTarget: [0, 0.3, 0.58],
      fallbackImage: '/images/steps/bike-02.svg',
    },
    {
      id: 3,
      title: 'Lower the wheel out',
      description:
        'Lift the front of the bike slightly and let the wheel drop out of the fork ends. Keep the bike steady with your other hand.',
      tools: [],
      highlight: ['bike_front_wheel'],
      cameraPosition: [-1.6, 0.7, 1.4],
      cameraTarget: [0, 0.3, 0.58],
      fallbackImage: '/images/steps/bike-03.svg',
    },
    {
      id: 4,
      title: 'Fit the new wheel',
      description:
        'Slide the new wheel up into the fork ends, making sure the axle sits fully in both slots. Tighten both axle nuts evenly.',
      tools: ['15 mm wrench'],
      highlight: ['bike_front_wheel', 'bike_fork'],
      cameraPosition: [1.4, 0.6, 1.6],
      cameraTarget: [0, 0.3, 0.58],
      fallbackImage: '/images/steps/bike-04.svg',
    },
    {
      id: 5,
      title: 'Check alignment and pressure',
      description:
        'Spin the wheel and check it sits centered in the fork and clears the brake pads. Close the brake release, check tire pressure, and make sure the handlebar turns freely.',
      tools: ['Tire pressure gauge'],
      highlight: ['bike_front_wheel', 'bike_fork', 'bike_handlebar'],
      cameraPosition: [0.8, 1.3, 2.4],
      cameraTarget: [0, 0.6, 0.58],
      fallbackImage: '/images/steps/bike-05.svg',
    },
  ],
}