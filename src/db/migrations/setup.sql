-- Create a default city
INSERT INTO cities (uuid, name, timezone, geo_bounds, is_active, createdAt, updatedAt)
VALUES (
  '550e8400-e29b-41d4-a716-446655440000',
  'SF Bay Area',
  -7,
  ST_GeomFromText('POLYGON((36.83878929792242 -122.3014702512481, 36.86374056302001 -121.0976332301676, 38.72726367504679 -121.8978525475448, 38.67840167211693 -123.4805939055482, 36.83878929792242 -122.3014702512481))', 4326),
  true,
  NOW(),
  NOW()
);

INSERT INTO cities (uuid, name, timezone, geo_bounds, is_active, createdAt, updatedAt)
VALUES (
  UUID(),
  'Los Angeles',
  -7,
  ST_GeomFromText('POLYGON((33.21853090978814 -117.8292452310961, 33.8031270469679 -116.3157024659602, 34.79605896209449 -118.1233435617704, 34.40211274051177 -119.681549798725, 33.21853090978814 -117.8292452310961))', 4326),
  true,
  NOW(),
  NOW()
);

INSERT INTO cities (uuid, name, timezone, geo_bounds, is_active, createdAt, updatedAt)
VALUES (
  UUID(),
  'Phoenix / Scottsdale',
  -7,
  ST_GeomFromText('POLYGON((33.78426630616448 -112.4319076063582, 33.21143231779034 -112.46103612073, 33.20148747049254 -111.499195688102, 33.66320495978847 -111.5049154737291, 33.78426630616448 -112.4319076063582))', 4326),
  true,
  NOW(),
  NOW()
);
			


INSERT INTO `events-service`.`categories` (`label`, `emoji`)
VALUES ('concert', ':ticket:'),
('entertainment', ':black_joker:'),
('fitness', ':weight_lifter:'),
('food', ':hamburger:'),
('networking', ':briefcase:'),
('nightlife', ':clinking_glasses:'),
('social', ':call_me_hand:'),
('bars', ':beers:'),
('rooftop', ':night_with_stars:'),
('motorsport', ':racing_motorcycle:'),
('automotive', ':car:'),
('watersports', ':speedboat:'),
('hiking', ':snow_capped_mountain:'),
('winter sports', ':skier:'),
('pets', ':feet:'),
('festivities', ':tada:'),
('cards', ':spades:'),
('finance', ':moneybag:'),
('tech', ':male-technologist:'),
('creator', ':camera_with_flash:'),
('dinners', ':knife_fork_plate:'),
('governmental', ':classical_building:')