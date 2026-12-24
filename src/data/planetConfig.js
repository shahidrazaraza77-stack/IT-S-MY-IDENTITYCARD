// Scene configuration. Sizes are stylized (not to real scale) so every planet stays visible.

export const SUN = {
  radius: 2.4,
  texture: "/textures/2k_sun.jpg",
};

// The Sun behaves like a clickable "body" too (Welcome page)
export const SUN_BODY = {
  id: "sun",
  name: "Sun",
  category: "Welcome & Introduction",
  size: SUN.radius,
  tilt: 0,
  focusDistance: 15,
};

export const BACKGROUND = {
  milkyWay: "/textures/2k_stars_milky_way.jpg",
};

export const ASTEROID_BELT = { inner: 10.2, outer: 11.8 };

// Elliptical orbit with the Sun at one focus.
export function orbitXZ(a, e, theta) {
  const b = a * Math.sqrt(1 - e * e);
  return [a * (Math.cos(theta) - e), b * Math.sin(theta)];
}

export const PLANETS = [
  {
    id: "mercury", name: "Mercury", category: "Technical Skills",
    color: "#aaa9ad", size: 0.28, distance: 4.2, ecc: 0.12,
    orbitSpeed: 0.5, spinSpeed: 0.1, tilt: 0.03, startAngle: 0.5,
    texture: "/textures/2k_mercury.jpg",
  },
  {
    id: "venus", name: "Venus", category: "Education",
    color: "#d9a066", size: 0.45, distance: 5.6, ecc: 0.03,
    orbitSpeed: 0.38, spinSpeed: -0.04, tilt: 0.05, startAngle: 2.2,
    texture: "/textures/2k_venus_atmosphere.jpg",
    atmosphere: "#e8b873",
  },
  {
    id: "earth", name: "Earth", category: "Projects",
    color: "#1687ff", size: 0.5, distance: 7.2, ecc: 0.04,
    orbitSpeed: 0.3, spinSpeed: 0.5, tilt: 0.41, startAngle: 4.0,
    texture: "/textures/2k_earth_daymap.jpg",
    cloudTexture: "/textures/2k_earth_clouds.jpg",
    atmosphere: "#4aa3ff",
  },
  {
    id: "mars", name: "Mars", category: "Internship",
    color: "#d65a36", size: 0.38, distance: 8.8, ecc: 0.09,
    orbitSpeed: 0.24, spinSpeed: 0.48, tilt: 0.44, startAngle: 5.5,
    texture: "/textures/2k_mars.jpg",
  },
  {
    id: "jupiter", name: "Jupiter", category: "Certifications & Achievements",
    color: "#d6ad85", size: 1.1, distance: 13.8, ecc: 0.05,
    orbitSpeed: 0.14, spinSpeed: 1.0, tilt: 0.05, startAngle: 1.0,
    texture: "/textures/2k_jupiter.jpg",
  },
  {
    id: "saturn", name: "Saturn", category: "Technology Universe",
    color: "#e4ce9a", size: 0.95, distance: 18, ecc: 0.06,
    orbitSpeed: 0.1, spinSpeed: 0.9, tilt: 0.47, startAngle: 3.3,
    texture: "/textures/2k_saturn.jpg",
    rings: true,
    ringTexture: "/textures/2k_saturn_ring_alpha.png",
  },
  {
    id: "uranus", name: "Uranus", category: "Professional Profile",
    color: "#78d5df", size: 0.65, distance: 21.5, ecc: 0.05,
    orbitSpeed: 0.07, spinSpeed: -0.6, tilt: 1.7, startAngle: 5.0,
    texture: "/textures/2k_uranus.jpg",
    atmosphere: "#8fe3ee",
  },
  {
    id: "neptune", name: "Neptune", category: "Contact",
    color: "#3156df", size: 0.62, distance: 24.5, ecc: 0.03,
    orbitSpeed: 0.055, spinSpeed: 0.65, tilt: 0.49, startAngle: 2.7,
    texture: "/textures/2k_neptune.jpg",
    atmosphere: "#4a6bff",
  },
];

// Sun first, then the eight planets (used by navigation, tour and camera)
export const BODIES = [SUN_BODY, ...PLANETS];