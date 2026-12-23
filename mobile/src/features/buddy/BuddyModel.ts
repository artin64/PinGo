import * as THREE from 'three';

import type { BuddyRig } from './buddy.types';

const COLORS = {
  navy: '#142B55',
  deepBlue: '#0C1B37',
  shellHighlight: '#294775',
  cyan: '#32DDF0',
  cyanLight: '#A6F8FF',
  cyanDeep: '#087E9E',
  white: '#F8FBFF',
  beak: '#FFC432',
  beakShadow: '#E87514',
  ink: '#07152C',
  gold: '#FFCC3E',
};

function physical(
  color: string,
  options: { roughness?: number; metalness?: number; clearcoat?: number; emissive?: string; emissiveIntensity?: number } = {},
) {
  return new THREE.MeshPhysicalMaterial({
    color,
    roughness: options.roughness ?? 0.28,
    metalness: options.metalness ?? 0.035,
    clearcoat: options.clearcoat ?? 0.65,
    clearcoatRoughness: 0.2,
    emissive: options.emissive ?? '#000000',
    emissiveIntensity: options.emissiveIntensity ?? 0,
  });
}

function addBall(
  parent: THREE.Object3D,
  material: THREE.Material,
  geometry: THREE.BufferGeometry,
  position: [number, number, number],
  scale: [number, number, number],
  name?: string,
) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = name ?? 'PingoBuddySurface';
  mesh.position.set(...position);
  mesh.scale.set(...scale);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function addCurve(parent: THREE.Object3D, points: [number, number, number][], radius: number, material: THREE.Material) {
  const curve = new THREE.CatmullRomCurve3(points.map(([x, y, z]) => new THREE.Vector3(x, y, z)));
  const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 20, radius, 8, false), material);
  mesh.name = 'PingoBuddySmile';
  parent.add(mesh);
  return mesh;
}

function makeFaceGeometry() {
  // The two high cheek arcs and the low centre form Buddy's penguin mask.
  const shape = new THREE.Shape();
  shape.moveTo(0, -0.535);
  shape.bezierCurveTo(0.26, -0.555, 0.56, -0.43, 0.59, -0.13);
  shape.bezierCurveTo(0.64, 0.18, 0.53, 0.43, 0.36, 0.47);
  shape.bezierCurveTo(0.22, 0.5, 0.12, 0.39, 0.025, 0.16);
  shape.bezierCurveTo(-0.07, 0.39, -0.2, 0.5, -0.36, 0.47);
  shape.bezierCurveTo(-0.54, 0.43, -0.64, 0.17, -0.59, -0.13);
  shape.bezierCurveTo(-0.56, -0.43, -0.26, -0.555, 0, -0.535);
  const geometry = new THREE.ShapeGeometry(shape, 32);
  const positions = geometry.getAttribute('position');
  for (let index = 0; index < positions.count; index += 1) {
    const x = positions.getX(index);
    const y = positions.getY(index);
    const depth = Math.sqrt(Math.max(0.04, 1 - (x / 0.77) ** 2 - (y / 0.74) ** 2));
    positions.setZ(index, depth * 0.585 + 0.012);
  }
  positions.needsUpdate = true;
  geometry.computeVertexNormals();
  return geometry;
}

function makeChestP() {
  const shape = new THREE.Shape();
  shape.moveTo(-0.052, -0.13);
  shape.lineTo(-0.052, 0.13);
  shape.lineTo(0.057, 0.13);
  shape.quadraticCurveTo(0.142, 0.13, 0.142, 0.06);
  shape.lineTo(0.142, 0.015);
  shape.quadraticCurveTo(0.142, -0.06, 0.06, -0.06);
  shape.lineTo(0.02, -0.06);
  shape.lineTo(0.02, -0.13);
  shape.closePath();

  const hole = new THREE.Path();
  hole.moveTo(0.02, 0.045);
  hole.lineTo(0.06, 0.045);
  hole.quadraticCurveTo(0.09, 0.045, 0.09, 0.02);
  hole.lineTo(0.09, 0.012);
  hole.quadraticCurveTo(0.09, -0.005, 0.06, -0.005);
  hole.lineTo(0.02, -0.005);
  hole.closePath();
  shape.holes.push(hole);

  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: 0.012,
    bevelEnabled: true,
    bevelSegments: 2,
    steps: 1,
    bevelSize: 0.004,
    bevelThickness: 0.004,
  });
  geometry.computeVertexNormals();
  return geometry;
}

function makeStarGeometry() {
  const shape = new THREE.Shape();
  const outer = 0.105;
  const inner = 0.05;
  for (let point = 0; point < 10; point += 1) {
    const radius = point % 2 === 0 ? outer : inner;
    const angle = -Math.PI / 2 + point * Math.PI / 5;
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;
    if (point === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  return new THREE.ExtrudeGeometry(shape, { depth: 0.018, bevelEnabled: true, bevelSegments: 2, bevelSize: 0.004, bevelThickness: 0.004 });
}

export function createBuddyRig(scene: THREE.Scene): BuddyRig {
  const sphere = new THREE.SphereGeometry(1, 48, 32);
  const navy = physical(COLORS.navy, { roughness: 0.24, metalness: 0.06, clearcoat: 0.9 });
  const deepBlue = physical(COLORS.deepBlue, { roughness: 0.28, clearcoat: 0.5 });
  const shellHighlight = physical(COLORS.shellHighlight, { roughness: 0.26, metalness: 0.08, clearcoat: 0.8 });
  const white = physical(COLORS.white, { roughness: 0.31, clearcoat: 0.42 });
  const cyan = physical(COLORS.cyan, { roughness: 0.2, metalness: 0.05, clearcoat: 0.95, emissive: COLORS.cyan, emissiveIntensity: 0.28 });
  const cyanLight = physical(COLORS.cyanLight, { roughness: 0.18, clearcoat: 0.9, emissive: COLORS.cyan, emissiveIntensity: 0.22 });
  const cyanDeep = physical(COLORS.cyanDeep, { roughness: 0.28, metalness: 0.05, clearcoat: 0.65 });
  const beakMaterial = physical(COLORS.beak, { roughness: 0.32, clearcoat: 0.42 });
  const beakShadowMaterial = physical(COLORS.beakShadow, { roughness: 0.37, clearcoat: 0.28 });
  const darkMaterial = physical(COLORS.ink, { roughness: 0.2, clearcoat: 0.55 });
  const highlightMaterial = new THREE.MeshBasicMaterial({ color: '#FFFFFF' });
  const starMaterial = physical(COLORS.gold, { roughness: 0.2, metalness: 0.08, clearcoat: 0.9, emissive: '#D88113', emissiveIntensity: 0.12 });

  const root = new THREE.Group();
  root.name = 'PingoBuddyRoot';
  scene.add(root);

  const body = new THREE.Group();
  body.name = 'PingoBuddyBodyRig';
  body.position.y = -0.48;
  root.add(body);
  addBall(body, navy, sphere, [0, 0, 0], [0.64, 0.65, 0.48], 'PingoBuddyNavyBody');
  addBall(body, white, sphere, [0, -0.115, 0.35], [0.45, 0.455, 0.166], 'PingoBuddyWhiteBelly');

  const badgeBacking = new THREE.Mesh(new THREE.CylinderGeometry(0.152, 0.152, 0.052, 40), deepBlue);
  badgeBacking.name = 'PingoBuddyPBadgeBacking';
  badgeBacking.rotation.x = Math.PI / 2;
  badgeBacking.position.set(0, -0.205, 0.5);
  badgeBacking.castShadow = true;
  body.add(badgeBacking);
  const badgeRing = new THREE.Mesh(new THREE.TorusGeometry(0.144, 0.014, 10, 40), cyan);
  badgeRing.name = 'PingoBuddyPBadgeCyanRing';
  badgeRing.position.set(0, -0.205, 0.535);
  body.add(badgeRing);
  const badgeP = new THREE.Mesh(makeChestP(), white);
  badgeP.name = 'PingoBuddyWhiteP';
  badgeP.position.set(-0.078, -0.205, 0.553);
  badgeP.scale.set(0.76, 0.76, 0.9);
  badgeP.castShadow = true;
  body.add(badgeP);

  let leftWing!: THREE.Group;
  let rightWing!: THREE.Group;
  let leftThumb!: THREE.Group;
  let rightThumb!: THREE.Group;
  for (const side of [-1, 1] as const) {
    const wing = new THREE.Group();
    wing.name = side < 0 ? 'PingoBuddyLeftWingRig' : 'PingoBuddyRightWingRig';
    wing.position.set(side * 0.47, -0.08, 0.24);
    wing.rotation.z = side < 0 ? 0.22 : -0.22;
    const forearm = addBall(wing, navy, sphere, [side * 0.025, -0.12, 0], [0.18, 0.27, 0.16], side < 0 ? 'PingoBuddyLeftForearm' : 'PingoBuddyRightForearm');
    forearm.rotation.z = side * -0.12;
    const hand = addBall(wing, shellHighlight, sphere, [side * 0.045, -0.31, 0.075], [0.18, 0.19, 0.145], side < 0 ? 'PingoBuddyLeftHand' : 'PingoBuddyRightHand');
    hand.rotation.z = side * -0.08;
    const thumb = new THREE.Group();
    thumb.name = side < 0 ? 'PingoBuddyLeftThumb' : 'PingoBuddyRightThumb';
    thumb.position.set(-side * 0.105, -0.34, 0.16);
    thumb.rotation.z = side * 0.42;
    addBall(thumb, navy, sphere, [0, 0, 0], [0.07, 0.13, 0.07], 'PingoBuddyThumbPad');
    addBall(thumb, shellHighlight, sphere, [0.005, 0.028, 0.047], [0.028, 0.052, 0.018], 'PingoBuddyThumbHighlight');
    wing.add(thumb);
    root.add(wing);
    if (side < 0) { leftWing = wing; leftThumb = thumb; }
    else { rightWing = wing; rightThumb = thumb; }
  }

  const footMaterial = physical('#FFB324', { roughness: 0.3, metalness: 0.015, clearcoat: 0.52 });
  const footSoleMaterial = physical('#E77F18', { roughness: 0.39, clearcoat: 0.25 });
  for (const side of [-1, 1] as const) {
    const foot = addBall(root, footMaterial, sphere, [side * 0.245, -1.075, 0.2], [0.255, 0.135, 0.285], side < 0 ? 'PingoBuddyLeftOrangeFoot' : 'PingoBuddyRightOrangeFoot');
    foot.rotation.z = side * -0.1;
    addBall(root, footSoleMaterial, sphere, [side * 0.245, -1.146, 0.185], [0.205, 0.038, 0.225], side < 0 ? 'PingoBuddyLeftFootSole' : 'PingoBuddyRightFootSole');
  }

  const head = new THREE.Group();
  head.name = 'PingoBuddyHeadRig';
  head.position.set(0, 0.255, 0);
  root.add(head);
  addBall(head, navy, sphere, [0, 0.01, 0], [0.77, 0.745, 0.585], 'PingoBuddyNavyHead');
  const face = new THREE.Mesh(makeFaceGeometry(), white);
  face.name = 'PingoBuddyPenguinFaceMask';
  face.castShadow = true;
  face.receiveShadow = true;
  head.add(face);

  let leftEye!: THREE.Group;
  let rightEye!: THREE.Group;
  let leftPupil!: THREE.Mesh;
  let rightPupil!: THREE.Mesh;
  let leftBrow!: THREE.Group;
  let rightBrow!: THREE.Group;
  const starEyes: THREE.Mesh[] = [];
  const tearDrops: THREE.Mesh[] = [];
  for (const side of [-1, 1] as const) {
    const eye = new THREE.Group();
    eye.name = side < 0 ? 'PingoBuddyLeftEyeRig' : 'PingoBuddyRightEyeRig';
    eye.position.set(side * 0.267, 0.125, 0.56);
    addBall(eye, white, sphere, [0, 0, 0], [0.17, 0.215, 0.073], side < 0 ? 'PingoBuddyLeftEyeWhite' : 'PingoBuddyRightEyeWhite');
    const pupil = addBall(eye, darkMaterial, sphere, [side * 0.008, -0.012, 0.063], [0.079, 0.116, 0.052], side < 0 ? 'PingoBuddyLeftGlossyPupil' : 'PingoBuddyRightGlossyPupil');
    pupil.userData.basePosition = pupil.position.clone();
    addBall(eye, highlightMaterial, sphere, [-0.026, 0.043, 0.108], [0.027, 0.036, 0.016], 'PingoBuddyEyeCatchlight');
    addBall(eye, highlightMaterial, sphere, [0.037, -0.045, 0.105], [0.012, 0.015, 0.008], 'PingoBuddySmallEyeCatchlight');
    const star = new THREE.Mesh(makeStarGeometry(), starMaterial);
    star.name = side < 0 ? 'PingoBuddyLeftStarEye' : 'PingoBuddyRightStarEye';
    star.position.set(0, 0, 0.115);
    star.visible = false;
    eye.add(star);
    head.add(eye);
    if (side < 0) { leftEye = eye; leftPupil = pupil; }
    else { rightEye = eye; rightPupil = pupil; }
    starEyes.push(star);

    const brow = new THREE.Group();
    brow.name = side < 0 ? 'PingoBuddyLeftBrow' : 'PingoBuddyRightBrow';
    brow.position.set(side * 0.28, 0.365, 0.54);
    const browMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.026, 0.12, 5, 12), darkMaterial);
    browMesh.name = 'PingoBuddyExpressiveBrow';
    browMesh.rotation.z = Math.PI / 2;
    browMesh.position.x = side * -0.004;
    brow.add(browMesh);
    head.add(brow);
    if (side < 0) leftBrow = brow;
    else rightBrow = brow;

    const tear = addBall(head, cyanLight, sphere, [side * 0.405, -0.11, 0.54], [0.035, 0.058, 0.018], side < 0 ? 'PingoBuddyLeftTear' : 'PingoBuddyRightTear');
    tear.visible = false;
    tearDrops.push(tear);
  }

  const beak = new THREE.Group();
  beak.name = 'PingoBuddyBeakRig';
  beak.position.set(0, -0.105, 0.655);
  addBall(beak, beakShadowMaterial, sphere, [0, -0.045, -0.012], [0.12, 0.068, 0.095], 'PingoBuddyLowerBeak');
  const upperBeak = addBall(beak, beakMaterial, sphere, [0, 0.015, 0.015], [0.15, 0.068, 0.095], 'PingoBuddyRoundedYellowBeak');
  upperBeak.scale.x *= 1.02;
  head.add(beak);

  const smile = addCurve(head, [[-0.085, -0.29, 0.62], [-0.045, -0.318, 0.655], [0, -0.324, 0.66], [0.045, -0.318, 0.655], [0.085, -0.29, 0.62]], 0.014, darkMaterial);
  const frown = addCurve(head, [[-0.085, -0.315, 0.62], [-0.045, -0.285, 0.655], [0, -0.278, 0.66], [0.045, -0.285, 0.655], [0.085, -0.315, 0.62]], 0.014, darkMaterial);
  const openMouth = addBall(head, darkMaterial, sphere, [0, -0.3, 0.645], [0.088, 0.092, 0.04], 'PingoBuddyOpenMouth');
  smile.visible = true;
  frown.visible = false;
  openMouth.visible = false;
  openMouth.userData.baseScale = openMouth.scale.clone();
  const tongue = addBall(head, physical('#EF674B', { roughness: 0.4, clearcoat: 0.28 }), sphere, [0, -0.33, 0.678], [0.047, 0.024, 0.012], 'PingoBuddyTongue');
  tongue.visible = false;
  tongue.userData.baseScale = tongue.scale.clone();

  for (const side of [-1, 1] as const) {
    const cup = addBall(head, deepBlue, sphere, [side * 0.72, 0.045, 0.015], [0.22, 0.32, 0.205], side < 0 ? 'PingoBuddyLeftHeadphoneShell' : 'PingoBuddyRightHeadphoneShell');
    cup.rotation.z = side * 0.1;
    const outerRing = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.04, 12, 40), cyan);
    outerRing.name = side < 0 ? 'PingoBuddyLeftCyanHeadphoneRing' : 'PingoBuddyRightCyanHeadphoneRing';
    outerRing.position.set(side * 0.755, 0.045, 0.176);
    outerRing.scale.set(0.98, 1.1, 1);
    head.add(outerRing);
    const innerRing = new THREE.Mesh(new THREE.TorusGeometry(0.116, 0.012, 8, 32), cyanLight);
    innerRing.name = side < 0 ? 'PingoBuddyLeftInnerHeadphoneRing' : 'PingoBuddyRightInnerHeadphoneRing';
    innerRing.position.set(side * 0.755, 0.045, 0.182);
    innerRing.scale.set(0.98, 1.1, 1);
    head.add(innerRing);
    addBall(head, cyanDeep, sphere, [side * 0.755, 0.045, 0.184], [0.085, 0.108, 0.025], side < 0 ? 'PingoBuddyLeftHeadphoneCentre' : 'PingoBuddyRightHeadphoneCentre');
  }

  const antenna = new THREE.Group();
  antenna.name = 'PingoBuddyAntennaRig';
  antenna.position.set(0.18, 0.655, -0.01);
  antenna.rotation.z = -0.28;
  const antennaStem = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.035, 0.24, 16), deepBlue);
  antennaStem.name = 'PingoBuddyAntennaStem';
  antennaStem.position.y = 0.115;
  antenna.add(antennaStem);
  const antennaOrb = addBall(antenna, cyan, sphere, [0.005, 0.27, 0], [0.106, 0.106, 0.106], 'PingoBuddyLuminousAntennaTip');
  antennaOrb.material = physical(COLORS.cyan, { roughness: 0.16, metalness: 0.06, clearcoat: 1, emissive: COLORS.cyan, emissiveIntensity: 0.42 });
  addBall(antenna, highlightMaterial, sphere, [-0.028, 0.303, 0.067], [0.026, 0.026, 0.014], 'PingoBuddyAntennaCatchlight');
  head.add(antenna);

  const shadowMaterial = new THREE.MeshBasicMaterial({ color: '#0B2346', transparent: true, opacity: 0.14, depthWrite: false });
  const groundShadow = new THREE.Mesh(new THREE.CircleGeometry(0.68, 48), shadowMaterial);
  groundShadow.name = 'PingoBuddySoftGroundShadow';
  groundShadow.scale.set(1.36, 0.22, 1);
  groundShadow.userData.baseScale = groundShadow.scale.clone();
  groundShadow.position.set(0, -1.18, -0.42);
  scene.add(groundShadow);

  return {
    root,
    body,
    head,
    antenna,
    leftEye,
    rightEye,
    leftPupil,
    rightPupil,
    leftBrow,
    rightBrow,
    leftWing,
    rightWing,
    leftThumb,
    rightThumb,
    starEyes,
    tearDrops,
    smile,
    frown,
    openMouth,
    beak,
    tongue,
    groundShadow,
  };
}

export function disposeBuddyRig(scene: THREE.Scene, rig: BuddyRig) {
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  const collect = (node: THREE.Object3D) => {
    if (!(node instanceof THREE.Mesh)) return;
    geometries.add(node.geometry);
    const nodeMaterials = Array.isArray(node.material) ? node.material : [node.material];
    nodeMaterials.forEach((material) => materials.add(material));
  };
  rig.root.traverse(collect);
  rig.groundShadow.traverse(collect);
  geometries.forEach((geometry) => geometry.dispose());
  materials.forEach((material) => material.dispose());
  scene.remove(rig.root, rig.groundShadow);
}
