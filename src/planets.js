// Longitude and latitude are in degrees, east and north positive.
export const planets = [
  {
    name: 'Mercury', title: 'The swift planet', kind: 'Terrestrial',
    intro: 'The smallest planet races around the Sun in just 88 days. Its cratered surface swings between scorching heat and bitter cold.',
    diameter: 4879, rotation: '58d 15h', moons: 0, orbit: '88 days', distance: '57.9M km', gravity: 3.7,
    lon: 135, lat: 8, tilt: -12, color: '#d8c6ab',
    story: 'Stand in the right spot on Mercury and you could watch the Sun rise, dip back below the horizon, then rise again. Near its closest approach to the Sun, Mercury moves along its orbit faster than it turns on its axis.',
    places: [
      ['Caloris Basin', 162, 30, 'An impact carved this basin about 1,550 km across. The collision may have sent shock waves through the planet, jumbling the terrain on the opposite side.'],
      ['Beagle Rupes', 100, -2, 'A cliff stretching over 600 km records the slow contraction of Mercury. As the interior cooled and shrank, one piece of crust was pushed over another.']
    ]
  },
  {
    name: 'Venus', title: 'The veiled planet', kind: 'Terrestrial',
    intro: 'Beneath a veil of golden clouds, a thick atmosphere traps enough heat to melt lead on the surface.',
    diameter: 12104, rotation: '243d', moons: 0, orbit: '225 days', distance: '108.2M km', gravity: 8.87,
    lon: 154, lat: -6, tilt: -16, color: '#ffbc63',
    story: 'Venus turns so slowly that it takes longer to spin once than to orbit the Sun. It also spins backward compared with Earth. If you could see through its clouds, the Sun would rise in the west.',
    places: [
      ['Maat Mons', 165, 0, 'Hidden below the clouds is a large shield volcano. Radar images from the Magellan spacecraft show a vent that changed shape in 1991, evidence of recent volcanic activity.'],
      ['Aphrodite Terra', 104, -11, 'A continent-sized highland stretches along the equator below the clouds. Overlapping bands of ridges and troughs preserve a record of crustal deformation.']
    ]
  },
  {
    name: 'Earth', title: 'The blue planet', kind: 'Terrestrial',
    intro: 'Our ocean world is the only place we know where life exists. Liquid water covers more than two thirds of its surface.',
    diameter: 12742, rotation: '23h 56m', moons: 1, orbit: '365.25 days', distance: '149.6M km', gravity: 9.81,
    lon: 32, lat: 12, tilt: 18, color: '#68b8ff',
    story: 'Earth’s vast oceans carry heat from the equator toward the poles, shaping climates thousands of kilometers away. Much of the oxygen we breathe comes from tiny organisms drifting in these sunlit waters.',
    places: [
      ['Sahara Desert', 10, 23, 'The largest hot desert on Earth was once dotted with lakes. Slow shifts in Earth’s orientation periodically change how much rain reaches North Africa.'],
      ['Madagascar', 47, -19, 'Millions of years of isolation have made this island a living experiment in evolution. Its wild lemurs are found nowhere else on Earth.']
    ]
  },
  {
    name: 'Mars', title: 'The red planet', kind: 'Terrestrial',
    intro: 'A cold, dusty world of towering volcanoes, deep canyons, and ancient riverbeds that hint at a watery past.',
    diameter: 6779, rotation: '24h 37m', moons: 2, orbit: '687 days', distance: '227.9M km', gravity: 3.71,
    lon: -96, lat: -6, tilt: 13, color: '#ff7849',
    story: 'Iron minerals in Martian dust oxidize, giving the planet its rusty color. At sunset, that same dust scatters light in a way that leaves a soft blue glow around the Sun. The sky is often pinkish during the day.',
    places: [
      ['Olympus Mons', -133, 18.65, 'The largest volcano in the solar system rises about 22 km above the surrounding plains. Its slopes are so gentle that from the summit, the edge would be beyond the horizon.'],
      ['Valles Marineris', -66, -13, 'This vast system of canyons stretches over 4,000 km, nearly the width of the continental United States. In places its floor lies 7 km below the rim.']
    ]
  },
  {
    name: 'Jupiter', title: 'The king of planets', kind: 'Gas giant',
    intro: 'The largest planet in our solar system spins in under ten hours, whipping its clouds into bands of turbulent storms.',
    diameter: 139820, rotation: '9h 56m', moons: 115, orbit: '11.86 years', distance: '778.5M km', gravity: 24.79,
    lon: -34, lat: -5, tilt: -11, color: '#f4aa73',
    story: 'Jupiter has no solid surface to stand on. Beneath the clouds, pressure grows until hydrogen behaves like a liquid metal. Currents in this conducting layer generate the strongest planetary magnetic field in our solar system.',
    places: [
      ['Great Red Spot', -48, -22, 'A storm wider than Earth has swirled here for at least 150 years. Its winds run counterclockwise around a calmer center, and its size and color change over time.'],
      ['North Equatorial Belt', -5, 14, 'Dark belts mark regions where air tends to sink, exposing deeper cloud layers. Jet streams at their edges race past the neighboring bright zones.']
    ]
  },
  {
    name: 'Saturn', title: 'The ringed planet', kind: 'Gas giant',
    intro: 'A pale gold giant encircled by billions of pieces of ice, from tiny grains to chunks as big as mountains.',
    diameter: 116460, rotation: '10h 42m', moons: 293, orbit: '29.45 years', distance: '1.43B km', gravity: 10.44,
    lon: 0, lat: 19, tilt: -22, color: '#f2c889',
    story: 'Saturn’s main rings stretch hundreds of thousands of kilometers from edge to edge, yet much of the system is only about ten meters thick. Each icy fragment follows its own orbit, with the inner particles moving fastest.',
    places: [
      ['Polar hexagon', -10, 78, 'A jet stream shaped like a six-sided polygon surrounds the north pole. First seen by Voyager, the pattern persisted through the decades until Cassini arrived.'],
      ['Equatorial zone', 27, 7, 'Winds near Saturn’s equator can reach 1,800 km/h. The planet’s rapid spin also makes it bulge noticeably around the middle.']
    ]
  },
  {
    name: 'Uranus', title: 'The sideways planet', kind: 'Ice giant',
    intro: 'This pale blue ice giant spins almost on its side, giving each pole more than forty years of continuous sunlight.',
    diameter: 50724, rotation: '17h 14m', moons: 29, orbit: '84 years', distance: '2.87B km', gravity: 8.69,
    lon: 0, lat: 19, tilt: -78, color: '#83e4eb',
    story: 'Methane high in the atmosphere absorbs red sunlight, leaving a blue-green haze. Farther down, scientists expect a hot, dense mixture of water, ammonia, and methane surrounding a small rocky core.',
    places: [
      ['Polar cap', 0, 70, 'A bright region of haze grows around the sunlit pole during spring and summer. Its changing brightness may be tied to seasonal shifts in atmospheric circulation.'],
      ['Equator', 22, 0, 'At the equator, winds blow against the planet’s spin. Closer to the poles the circulation reverses, sending clouds racing in the direction of rotation.']
    ]
  },
  {
    name: 'Neptune', title: 'The windy planet', kind: 'Ice giant',
    intro: 'Far beyond the warmth of the Sun, supersonic winds drive enormous storms through a deep blue atmosphere.',
    diameter: 49244, rotation: '16h 6m', moons: 16, orbit: '164.8 years', distance: '4.50B km', gravity: 11.15,
    lon: 30, lat: -10, tilt: -21, color: '#6695ff',
    story: 'Neptune was the first planet found through mathematical prediction. Astronomers noticed that Uranus strayed from its expected orbit. In 1846, a telescope pointed near the predicted position revealed a new world.',
    places: [
      ['Great Dark Spot', 13, -22, 'Voyager 2 saw this Earth-sized vortex in 1989. By the time Hubble looked in 1994 it had vanished. New dark storms have since formed and faded.'],
      ['Cloud bands', 60, -44, 'Bright clouds of methane ice form as air rises and cools at high altitude. Tracking them reveals winds that can exceed 2,000 km/h.']
    ]
  }
]
