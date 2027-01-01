import * as THREE from 'three';
import type { ProceduralTextureSet } from './proceduralTextures';
import { notifyHistoryCardCanvasUpdated, registerHistoryCardCanvas } from './historyCardCanvasStore';

export interface UfoSceneRig {
  ufoGroup: THREE.Group;
  rimBeacons: THREE.InstancedMesh;
  emitterRingOuter: THREE.Mesh;
  emitterRingInner: THREE.Mesh;
  beamMaterial: THREE.ShaderMaterial;
  innerBeamMaterial: THREE.ShaderMaterial;
  steps: { group: THREE.Group; baseY: number; phase: number }[];
  beamParticles: THREE.Points;
  beamParticleData: {
    positions: Float32Array;
    speeds: Float32Array;
    angles: Float32Array;
    radii: Float32Array;
    count: number;
  };
  starfield: THREE.InstancedMesh;
  asteroids: THREE.InstancedMesh;
  isInstagramHovered: (raycaster: THREE.Raycaster) => boolean;
  update: (
    elapsed: number,
    scrollProgress: number,
    historyIndex?: number,
    isMobileView?: boolean
  ) => void;
  dispose: () => void;
}

export function buildTechnoraSpaceWorld(
  scene: THREE.Scene,
  textures: ProceduralTextureSet,
  isSoftwareGl: boolean
): UfoSceneRig {
  const disposables: { dispose: () => void }[] = [];
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  // Pixelated black & #5c388f texture for the UFO saucer hull
  const hullPxCanvas = document.createElement('canvas');
  hullPxCanvas.width = 64;
  hullPxCanvas.height = 64;
  const hctx = hullPxCanvas.getContext('2d');
  const hullEmissiveCanvas = document.createElement('canvas');
  hullEmissiveCanvas.width = 64;
  hullEmissiveCanvas.height = 64;
  const hectx = hullEmissiveCanvas.getContext('2d');

  if (hctx && hectx) {
    hctx.fillStyle = '#05020a';
    hctx.fillRect(0, 0, 64, 64);
    hectx.fillStyle = '#000000';
    hectx.fillRect(0, 0, 64, 64);

    // Crisp 4x4 pixel blocks in #5c388f scattered across the black hull
    for (let y = 0; y < 64; y += 4) {
      for (let x = 0; x < 64; x += 4) {
        const hash = ((x * 37 + y * 17) ^ (x * y)) & 15;
        if (hash < 5) {
          hctx.fillStyle = '#5c388f';
          hctx.fillRect(x, y, 4, 4);
          if (hash < 3) {
            hectx.fillStyle = '#5c388f';
            hectx.fillRect(x, y, 4, 4);
          }
        }
      }
    }
  }

  const hullPixelAlbedo = track(new THREE.CanvasTexture(hullPxCanvas));
  hullPixelAlbedo.colorSpace = THREE.SRGBColorSpace;
  hullPixelAlbedo.wrapS = THREE.RepeatWrapping;
  hullPixelAlbedo.wrapT = THREE.RepeatWrapping;
  hullPixelAlbedo.repeat.set(16, 4);
  hullPixelAlbedo.magFilter = THREE.NearestFilter;
  hullPixelAlbedo.minFilter = THREE.NearestFilter;

  const hullPixelEmissive = track(new THREE.CanvasTexture(hullEmissiveCanvas));
  hullPixelEmissive.colorSpace = THREE.SRGBColorSpace;
  hullPixelEmissive.wrapS = THREE.RepeatWrapping;
  hullPixelEmissive.wrapT = THREE.RepeatWrapping;
  hullPixelEmissive.repeat.set(16, 4);
  hullPixelEmissive.magFilter = THREE.NearestFilter;
  hullPixelEmissive.minFilter = THREE.NearestFilter;

  // Shared PBR Materials (black & #5c388f pixelated blinking UFO hull)
  const hullPrimaryMat = track(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#ffffff'),
      map: hullPixelAlbedo,
      roughnessMap: textures.hullRoughness,
      emissiveMap: hullPixelEmissive,
      emissive: new THREE.Color('#5c388f'),
      emissiveIntensity: 1.4,
      metalness: 0.35,
      roughness: 0.45,
      clearcoat: 0.2,
      clearcoatRoughness: 0.3,
      flatShading: true,
      anisotropy: 0,
    })
  );

  const hullDarkArmorMat = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color('#1a063b'),
      metalness: 0.92,
      roughness: 0.22,
    })
  );

  const hullVioletTrimMat = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color('#5c388f'),
      metalness: 0.55,
      roughness: 0.38,
      emissive: new THREE.Color('#3c206a'),
      emissiveIntensity: 0.35,
      flatShading: true,
    })
  );

  const limeGlowMat = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color('#cbf838'),
      emissive: new THREE.Color('#cbf838'),
      emissiveIntensity: 2.2,
      roughness: 0.18,
      metalness: 0.1,
    })
  );

  const whiteGlowMat = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color('#ffffff'),
      emissive: new THREE.Color('#ffffff'),
      emissiveIntensity: 1.6,
      roughness: 0.2,
      metalness: 0.1,
    })
  );

  const canopyGlassMat = track(
    new THREE.MeshBasicMaterial({
      color: new THREE.Color('#17003a'),
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );

  // Technora pixel-grid texture for the UFO inside circle
  const wellGridCanvas = document.createElement('canvas');
  wellGridCanvas.width = 128;
  wellGridCanvas.height = 128;
  const wgCtx = wellGridCanvas.getContext('2d');
  if (wgCtx) {
    wgCtx.fillStyle = '#3c206a';
    wgCtx.fillRect(0, 0, 128, 128);
    wgCtx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
    wgCtx.lineWidth = 2;
    wgCtx.beginPath();
    wgCtx.moveTo(0, 1);
    wgCtx.lineTo(128, 1);
    wgCtx.moveTo(1, 0);
    wgCtx.lineTo(1, 128);
    wgCtx.stroke();
  }
  const wellGridTex = track(new THREE.CanvasTexture(wellGridCanvas));
  wellGridTex.colorSpace = THREE.SRGBColorSpace;
  wellGridTex.wrapS = THREE.RepeatWrapping;
  wellGridTex.wrapT = THREE.RepeatWrapping;
  wellGridTex.repeat.set(24, 6);

  const interiorWellMat = track(
    new THREE.MeshBasicMaterial({
      map: wellGridTex,
      side: THREE.DoubleSide,
    })
  );

  // =========================================================================
  // 1. HERO UFO MOTHERSHIP GROUP — Centered at (0, 14, -18)
  //    Open central docking well (radius 7.4) allows camera entry from below
  // =========================================================================
  const ufoGroup = new THREE.Group();
  ufoGroup.position.set(0, 14, -18);
  scene.add(ufoGroup);

  // 1A. Primary Sculpted Saucer Shell via LatheGeometry (open core r >= 7.5 to r = 27.5)
  const saucerProfile: THREE.Vector2[] = [
    new THREE.Vector2(7.5, -1.8),
    new THREE.Vector2(10.5, -2.5),
    new THREE.Vector2(17.5, -2.1),
    new THREE.Vector2(24.5, -0.9),
    new THREE.Vector2(27.6, -0.15),
    new THREE.Vector2(27.8, 0.25),
    new THREE.Vector2(24.2, 1.15),
    new THREE.Vector2(17.0, 2.35),
    new THREE.Vector2(12.2, 3.35),
    new THREE.Vector2(10.8, 3.45),
    new THREE.Vector2(10.6, 2.2),
    new THREE.Vector2(7.5, 0.8),
    new THREE.Vector2(7.5, -1.8),
  ];
  const saucerGeo = track(new THREE.LatheGeometry(saucerProfile, 72));
  saucerGeo.computeVertexNormals();
  const saucerMesh = new THREE.Mesh(saucerGeo, hullPrimaryMat);
  saucerMesh.castShadow = !isSoftwareGl;
  saucerMesh.receiveShadow = true;
  ufoGroup.add(saucerMesh);

  // Smooth pixel-grid inner docking-well cylinder lining the inside circle
  const innerWellGeo = track(
    new THREE.CylinderGeometry(7.42, 7.42, 8.8, 72, 1, true)
  );
  const innerWellMesh = new THREE.Mesh(innerWellGeo, interiorWellMat);
  innerWellMesh.position.y = -0.45;
  ufoGroup.add(innerWellMesh);

  // 1G. 4 History of TECHNORA 3D Pixel Poster Cards attached inside the UFO circle (4 -> 3 -> 2 -> 1)
  const historyCards = [
    {
      level: '4.0-bento',
      title: 'TECHNORA 4.0',
      kicker: 'THE NATIONAL STAGE',
      body: 'TECHNORA 4.0 is a national-level technology fest organized by the Departments of BCA, Computer Science, and Artificial Intelligence at SAFI Institute of Advanced Study (SIAS), Vazhayur.',
      highlightTitle: 'EVENT DATES',
      highlightSub: '11 & 12 JANUARY 2027 · SIAS, Vazhayur',
      logoType: '4.0-bento' as const,
    },
    {
      level: '3.0',
      title: 'TECHNORA 3.0',
      kicker: 'KEY HIGHLIGHTS',
      body: 'By its third edition, TECHNORA had grown into one of Malabar’s favorite college tech fests. Its bold crimson look captured the energy in the room—sharp focus, quick thinking, and friendly rivalry. From fast-paced coding sprints and lively tech quizzes to hands-on sessions, TECHNORA 3.0 brought students from across Kozhikode and Malabar closer together and paved the way for our biggest edition yet.',
      highlightTitle: 'IMPACT',
      highlightSub:
        'Three great years of bringing BCA, Computer Science, and AI students together at SIAS, Vazhayur.',
      logoType: '3.0' as const,
    },
    {
      level: '2.0',
      title: 'TECHNORA 2.0',
      kicker: 'KEY HIGHLIGHTS',
      body: 'Riding the excitement of the first year, TECHNORA 2.0 stepped things up with fuller coding arenas, tougher challenges, and a fresh, futuristic look. What really stood out were the interactive sessions where experienced speakers sat down with students to share real-world advice. It helped put SIAS on the map across Kozhikode and Malabar.',
      highlightTitle: 'IMPACT',
      highlightSub:
        'Turned a campus idea into a go-to hangout for young tech talent across the region.',
      logoType: '2.0' as const,
    },
    {
      level: '1.0',
      title: 'TECHNORA 1.0',
      kicker: 'KEY HIGHLIGHTS',
      body: 'TECHNORA 1.0 started small—as a simple department effort to get students excited about coding and technology at SAFI Institute of Advanced Study, Vazhayur. It gave everyone a chance to step out of textbooks, try out their ideas, solve real problems, and meet others who loved building things. That friendly, student-led spirit is still at the heart of TECHNORA today.',
      highlightTitle: 'IMPACT',
      highlightSub:
        'Started the tradition that grew into SIAS’s annual tech festival for BCA, CS, and AI students.',
      logoType: 'none' as const,
    },
  ];

  const historyCardsGroup = new THREE.Group();
  historyCardsGroup.position.y = -0.12;
  ufoGroup.add(historyCardsGroup);

  const cardGeo = track(new THREE.PlaneGeometry(3.65, 4.68));
  const cardBackGeo = track(new THREE.BoxGeometry(3.81, 4.84, 0.08));
  const bentoGeo = track(new THREE.PlaneGeometry(6.8, 4.35));
  const bentoBackGeo = track(new THREE.BoxGeometry(6.96, 4.51, 0.08));
  let bentoFrontMesh: THREE.Mesh | null = null;
  const cardFrameMat = track(
    new THREE.MeshBasicMaterial({
      color: new THREE.Color('#17003a'),
    })
  );

  const pixelMascotRows = [
    '..X.....X..',
    '...X...X...',
    '..XXXXXXX..',
    '.XX.XXX.XX.',
    'XXXXXXXXXXX',
    'X.XXXXXXX.X',
    'X.X.....X.X',
    '...XX.XX...',
  ];

  const drawCornerBracket = (
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    dx: number,
    dy: number,
    color: string
  ) => {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, dx * 34, dy * 6);
    ctx.fillRect(x, y, dx * 6, dy * 34);
    ctx.fillRect(x + dx * 12, y + dy * 12, dx * 6, dy * 6);
    ctx.fillRect(x + dx * 18, y + dy * 18, dx * 6, dy * 6);
  };

  for (let i = 0; i < historyCards.length; i++) {
    const item = historyCards[i];
    const isBento = item.logoType === '4.0-bento';
    const cCanvas = document.createElement('canvas');
    cCanvas.width = isBento ? 1440 : 960;
    cCanvas.height = isBento ? 920 : 1240;
    const cctx = cCanvas.getContext('2d');
    if (cctx) {
      cctx.scale(2, 2);
      const cw = isBento ? 720 : 480;
      const ch = isBento ? 460 : 620;

      // 1. Purple pixel-grid poster background
      const bgGrad = cctx.createLinearGradient(0, 0, 0, ch);
      bgGrad.addColorStop(0, isBento ? '#17003a' : '#4a297a');
      bgGrad.addColorStop(1, isBento ? '#0d0321' : '#3b1e66');
      cctx.fillStyle = bgGrad;
      cctx.fillRect(0, 0, cw, ch);

      // Subtle crisp grid lines
      cctx.strokeStyle = 'rgba(255, 255, 255, 0.07)';
      cctx.lineWidth = 1;
      for (let gx = 0; gx <= cw; gx += 20) {
        cctx.beginPath();
        cctx.moveTo(gx, 0);
        cctx.lineTo(gx, ch);
        cctx.stroke();
      }
      for (let gy = 0; gy <= ch; gy += 20) {
        cctx.beginPath();
        cctx.moveTo(0, gy);
        cctx.lineTo(cw, gy);
        cctx.stroke();
      }

      const primaryFont = getComputedStyle(document.documentElement)
        .getPropertyValue('--font-pixel')
        .trim() || 'monospace';
      const secondaryFont = '"Menlo-Bold", Menlo, Consolas, monospace';

      const drawWrapLeft = (
        text: string,
        lx: number,
        sy: number,
        maxW: number,
        lineH: number,
        bottom: number
      ) => {
        // Choose breaks across the whole paragraph, including existing hyphens.
        const parts = text.match(/[^\s-]+(?:-|\s+|$)/g) ?? [];
        const space = cctx.measureText(' ').width;
        const cost = new Array<number>(parts.length + 1).fill(Infinity);
        const next = new Array<number>(parts.length);
        cost[parts.length] = 0;
        for (let i = parts.length - 1; i >= 0; i--) {
          let line = '';
          next[i] = i + 1;
          for (let j = i; j < parts.length; j++) {
            line += parts[j];
            const content = line.trimEnd();
            const remaining = maxW - cctx.measureText(content).width;
            if (remaining < 0 && j > i) break;
            const gaps = content.split(' ').length - 1;
            const last = j === parts.length - 1;
            const penalty = last
              ? Math.max(0, remaining - maxW * 0.65) ** 2
              : remaining ** 2 / Math.max(1, gaps);
            const score = penalty + cost[j + 1];
            if (score < cost[i]) {
              cost[i] = score;
              next[i] = j + 1;
            }
          }
        }

        const lines: string[] = [];
        for (let i = 0; i < parts.length; i = next[i]) {
          lines.push(parts.slice(i, next[i]).join('').trimEnd());
        }
        const spacing = Math.min(lineH, (bottom - sy) / lines.length);
        let y = sy;
        cctx.textAlign = 'left';
        cctx.textBaseline = 'top';
        for (let li = 0; li < lines.length; li++) {
          const lw = lines[li].split(' ');
          const isLast = li === lines.length - 1;
          if (isLast || lw.length <= 1) {
            cctx.fillText(lw.join(' '), lx, y);
          } else {
            let wordsW = 0;
            for (const word of lw) wordsW += cctx.measureText(word).width;
            // Leave a short line slightly ragged instead of opening large gaps.
            const spaceGap = Math.min(space * 1.65, (maxW - wordsW) / (lw.length - 1));
            let xPos = lx;
            for (const word of lw) {
              cctx.fillText(word, xPos, y);
              xPos += cctx.measureText(word).width + spaceGap;
            }
          }
          y += spacing;
        }
        return y;
      };

      const drawBentoBox = (
        x: number,
        y: number,
        w: number,
        h: number,
        header: string
      ) => {
        const g = cctx.createLinearGradient(x, y, x, y + h);
        g.addColorStop(0, '#3c206a');
        g.addColorStop(1, '#260e4d');
        cctx.fillStyle = g;
        cctx.fillRect(x, y, w, h);
        cctx.strokeStyle = '#5c388f';
        cctx.lineWidth = 2;
        cctx.strokeRect(x, y, w, h);

        if (header) {
          cctx.font = `bold 9.5px ${secondaryFont}`;
          cctx.fillStyle = '#cbf838';
          cctx.textAlign = 'center';
          cctx.textBaseline = 'middle';
          cctx.fillText(header, x + w / 2, y + 18);
        }
      };

      const drawIcon = (
        rows: string[],
        cx: number,
        ty: number,
        ps: number,
        colorFn: (r: number, c: number) => string
      ) => {
        const cols = rows[0]?.length ?? 0;
        const lx = cx - (cols * ps) / 2;
        for (let r = 0; r < rows.length; r++) {
          for (let c = 0; c < rows[r].length; c++) {
            if (rows[r][c] === 'X') {
              cctx.fillStyle = colorFn(r, c);
              cctx.fillRect(lx + c * ps, ty + r * ps, ps, ps);
            }
          }
        }
      };

      if (isBento) {
        // 4-CARD BENTO FRAME FOR TECHNORA 4.0 (3 columns, 4 cards — Technora mascot logo only)
        // Column 1 Top: ABOUT US
        drawBentoBox(12, 12, 218, 210, '');
        cctx.font = `bold 12.5px ${secondaryFont}`;
        cctx.fillStyle = '#ffffff';
        drawWrapLeft(
          'TECHNORA 4.0 is a national-level technology fest organized by the Departments of BCA, Computer Science, and AI at SAFI Institute of Advanced Study (SIAS), Vazhayur.',
          22,
          44,
          198,
          17,
          170
        );
        cctx.font = `bold 11.5px ${primaryFont}`;
        cctx.fillStyle = '#cbf838';
        cctx.textAlign = 'center';
        cctx.fillText('ORGANIZED BY', 121, 178);
        cctx.font = `bold 11px ${secondaryFont}`;
        cctx.fillStyle = '#ffffff';
        cctx.fillText('Depts of BCA, CS & AI · SIAS', 121, 198);

        // Column 1 Bottom: WHAT WE OFFER
        drawBentoBox(12, 234, 218, 214, '');
        cctx.font = `bold 12px ${secondaryFont}`;
        cctx.fillStyle = '#ffffff';
        drawWrapLeft(
          'Bringing students across Kerala together to explore tech, showcase talent & learn via hackathons, gaming, creative events & AI workshops.',
          22,
          266,
          198,
          17,
          394
        );
        cctx.font = `bold 11.5px ${primaryFont}`;
        cctx.fillStyle = '#cbf838';
        cctx.textAlign = 'center';
        cctx.fillText('ACTIVITIES & EVENTS', 121, 402);
        cctx.font = `bold 11px ${secondaryFont}`;
        cctx.fillStyle = '#ffffff';
        cctx.fillText('Hackathons · Gaming · AI & Tech', 121, 422);

        // Column 2 Center Hero: THE NATIONAL STAGE (Technora Logo Only)
        drawBentoBox(242, 12, 236, 436, '');
        drawIcon(pixelMascotRows, 360, 56, 8.5, (r) =>
          r < 2 ? '#cbf838' : '#ffffff'
        );
        cctx.font = `bold 31px ${primaryFont}`;
        cctx.fillStyle = '#ffffff';
        cctx.textAlign = 'center';
        cctx.fillText('TECHNORA 4.0', 360, 152);
        cctx.font = `bold 12px ${secondaryFont}`;
        cctx.fillStyle = '#cbf838';
        cctx.fillText('NATIONAL-LEVEL TECHNOLOGY FEST', 360, 182);

        cctx.font = `bold 13.5px ${secondaryFont}`;
        cctx.fillStyle = '#ffffff';
        drawWrapLeft(
          'TECHNORA 4.0 is a national-level technology fest organized by the Departments of BCA, Computer Science, and AI at SAFI Institute of Advanced Study (SIAS), Vazhayur.',
          258,
          216,
          204,
          20,
          364
        );

        // Compact Event Dates box (centered in column, clear of corner brackets)
        cctx.fillStyle = '#17003a';
        cctx.fillRect(264, 374, 192, 48);
        cctx.strokeStyle = '#7c4dff';
        cctx.lineWidth = 1;
        cctx.strokeRect(264, 374, 192, 48);
        // Outer left & right lime [ ] brackets
        cctx.strokeStyle = '#cbf838';
        cctx.lineWidth = 1.6;
        cctx.beginPath();
        cctx.moveTo(262, 379);
        cctx.lineTo(259, 379);
        cctx.lineTo(259, 417);
        cctx.lineTo(262, 417);
        cctx.moveTo(458, 379);
        cctx.lineTo(461, 379);
        cctx.lineTo(461, 417);
        cctx.lineTo(458, 417);
        cctx.stroke();
        // Compact pixel calendar icon + 11 & 12 JANUARY 2027 only (centered in box)
        const dateLabel = '11 & 12 JANUARY 2027';
        cctx.font = `bold 12px ${primaryFont}`;
        const dateTextW = cctx.measureText(dateLabel).width;
        const calSize = 16;
        const calGap = 8;
        const dateTotalW = calSize + calGap + dateTextW;
        const calX = 360 - dateTotalW / 2;
        const boxCenterY = 398;
        const calTop = boxCenterY - 6.5;

        cctx.fillStyle = '#cbf838';
        cctx.fillRect(calX + 4, calTop - 3.5, 1.8, 3.5);
        cctx.fillRect(calX + 10.2, calTop - 3.5, 1.8, 3.5);
        cctx.strokeStyle = '#cbf838';
        cctx.lineWidth = 1.6;
        cctx.strokeRect(calX, calTop, 16, 15);
        cctx.fillRect(calX, calTop + 3.5, 16, 1.8);
        cctx.fillRect(calX + 3.2, calTop + 7, 2, 2);
        cctx.fillRect(calX + 7, calTop + 7, 2, 2);
        cctx.fillRect(calX + 10.8, calTop + 7, 2, 2);
        cctx.fillRect(calX + 3.2, calTop + 10.5, 2, 2);
        cctx.fillRect(calX + 7, calTop + 10.5, 2, 2);
        // Top-right 4-point sparkle + dot
        cctx.fillRect(442, 381, 1.4, 7.5);
        cctx.fillRect(438.9, 384, 7.5, 1.4);
        cctx.fillRect(447, 388.5, 1.8, 1.8);
        // Date text only (white pixel font)
        cctx.textAlign = 'left';
        cctx.textBaseline = 'middle';
        cctx.fillStyle = '#ffffff';
        cctx.fillText(dateLabel, calX + calSize + calGap, boxCenterY + 1);
        cctx.textBaseline = 'alphabetic';
        cctx.textAlign = 'center';

        // Column 3 Right: MISSION & VISION
        drawBentoBox(490, 12, 218, 436, '');
        cctx.font = `bold 16px ${primaryFont}`;
        cctx.fillStyle = '#cbf838';
        cctx.textAlign = 'center';
        cctx.fillText('OUR MISSION', 599, 52);
        cctx.font = `bold 12.5px ${secondaryFont}`;
        cctx.fillStyle = '#ffffff';
        drawWrapLeft(
          'To provide students with opportunities to learn, compete, collaborate, and develop practical skills through technology and creativity.',
          502,
          74,
          194,
          17.5,
          190
        );

        cctx.font = `bold 16px ${primaryFont}`;
        cctx.fillStyle = '#cbf838';
        cctx.textAlign = 'center';
        cctx.fillText('OUR VISION', 599, 206);
        cctx.font = `bold 12.5px ${secondaryFont}`;
        cctx.fillStyle = '#ffffff';
        drawWrapLeft(
          'To grow TECHNORA into a leading national-level student technology fest, inspiring innovation, encouraging talent, and bringing young minds together.',
          502,
          228,
          194,
          17.5,
          378
        );

        // Clean Instagram logo + technora.fest (no background shade)
        cctx.font = `bold 14px ${secondaryFont}`;
        const igHandle = 'technora.fest';
        const igTextW = cctx.measureText(igHandle).width;
        const igIconSize = 18;
        const igGap = 9;
        const igTotalW = igIconSize + igGap + igTextW;
        const igX = 599 - igTotalW / 2;
        const igCenterY = 397;
        const igY = igCenterY - igIconSize / 2;
        cctx.strokeStyle = '#cbf838';
        cctx.lineWidth = 1.8;
        cctx.beginPath();
        cctx.roundRect(igX, igY, igIconSize, igIconSize, 4);
        cctx.stroke();
        cctx.beginPath();
        cctx.arc(igX + igIconSize / 2, igCenterY, 3.8, 0, Math.PI * 2);
        cctx.stroke();
        cctx.fillStyle = '#cbf838';
        cctx.beginPath();
        cctx.arc(igX + igIconSize - 3.6, igY + 3.6, 1.1, 0, Math.PI * 2);
        cctx.fill();
        cctx.fillStyle = '#ffffff';
        cctx.textAlign = 'left';
        cctx.textBaseline = 'middle';
        cctx.fillText(igHandle, igX + igIconSize + igGap, igCenterY + 1);
        cctx.textBaseline = 'alphabetic';
        cctx.textAlign = 'center';
      } else {
      // Outer thin border for single-poster editions (1.0, 2.0, 3.0)
      cctx.strokeStyle = '#17003a';
      cctx.lineWidth = 6;
      cctx.strokeRect(3, 3, 474, 614);

      // 2. Four corner lime pixel L-brackets
      drawCornerBracket(cctx, 18, 18, 1, 1, '#cbf838');
      drawCornerBracket(cctx, 462, 18, -1, 1, '#cbf838');
      drawCornerBracket(cctx, 18, 602, 1, -1, '#cbf838');
      drawCornerBracket(cctx, 462, 602, -1, -1, '#cbf838');

      // Subtle poster sparkles & pixel dots
      cctx.fillStyle = '#cbf838';
      cctx.fillRect(380, 32, 2, 14);
      cctx.fillRect(374, 38, 14, 2);
      cctx.fillRect(62, 545, 5, 5);
      cctx.fillStyle = 'rgba(255,255,255,0.65)';
      cctx.fillRect(415, 540, 5, 5);
      cctx.fillRect(430, 552, 4, 4);

      // Clean Edition title at top
      cctx.font = `bold 30px ${primaryFont}`;
      cctx.fillStyle = '#ffffff';
      cctx.textAlign = 'center';
      cctx.textBaseline = 'middle';
      cctx.fillText(item.title, 240, 48);

      const hasTopLogo = item.logoType !== 'none';

      // Kicker / Sub-label
      cctx.font = `bold 13px ${secondaryFont}`;
      cctx.fillStyle = '#cbf838';
      cctx.fillText(item.kicker, 240, hasTopLogo ? 182 : 84);

      const drawJustified = (
        text: string,
        leftX: number,
        startY: number,
        maxW: number,
        lineH: number
      ) => {
        const paragraphs = text.split('\n');
        let yPos = startY;
        cctx.textAlign = 'left';
        for (const para of paragraphs) {
          const allWords = para.split(' ');
          const lines: string[][] = [];
          let cur: string[] = [];
          for (let w = 0; w < allWords.length; w++) {
            const candidate = [...cur, allWords[w]].join(' ');
            if (cur.length > 0 && cctx.measureText(candidate).width > maxW) {
              lines.push(cur);
              cur = [allWords[w]];
            } else {
              cur.push(allWords[w]);
            }
          }
          if (cur.length > 0) lines.push(cur);

          for (let l = 0; l < lines.length; l++) {
            const row = lines[l];
            if (l === lines.length - 1 || row.length === 1) {
              cctx.fillText(row.join(' '), leftX, yPos);
            } else {
              let wordsW = 0;
              for (const wd of row) wordsW += cctx.measureText(wd).width;
              const gap = (maxW - wordsW) / (row.length - 1);
              let cx = leftX;
              for (const wd of row) {
                cctx.fillText(wd, cx, yPos);
                cx += cctx.measureText(wd).width + gap;
              }
            }
            yPos += lineH;
          }
          yPos += 6;
        }
      };

      // Body copy (justified, larger readable sizing)
      const isLongBody = item.body.length > 320;
      cctx.font = `bold ${isLongBody ? 16.5 : 18}px ${secondaryFont}`;
      cctx.fillStyle = '#ffffff';
      cctx.textBaseline = 'top';
      drawJustified(
        item.body,
        30,
        hasTopLogo ? 204 : 110,
        420,
        hasTopLogo ? 24 : 27
      );

      // Framed Impact / Vision / Opportunities block
      cctx.fillStyle = '#17003a';
      cctx.fillRect(36, 460, 408, 126);
      cctx.strokeStyle = 'rgba(203, 248, 56, 0.45)';
      cctx.lineWidth = 1.5;
      cctx.strokeRect(36, 460, 408, 126);

      cctx.font = `bold 18px ${primaryFont}`;
      cctx.fillStyle = '#cbf838';
      cctx.textAlign = 'center';
      cctx.fillText(item.highlightTitle, 240, 472);

      const isLongSub = item.highlightSub.length > 105;
      cctx.font = `bold ${isLongSub ? 14.5 : 16.5}px ${secondaryFont}`;
      cctx.fillStyle = '#ffffff';
      drawJustified(item.highlightSub, 48, 496, 384, isLongSub ? 19.5 : 22);
      }
    }

    const cTex = track(new THREE.CanvasTexture(cCanvas));
    cTex.colorSpace = THREE.SRGBColorSpace;
    cTex.magFilter = THREE.LinearFilter;
    cTex.minFilter = THREE.LinearMipmapLinearFilter;

    if (item.logoType === '3.0' && cctx) {
      const logoImg = new Image();
      logoImg.onload = () => {
        const lw = 200;
        const lh = 97;
        cctx.drawImage(logoImg, 240 - lw / 2, 72, lw, lh);
        cTex.needsUpdate = true;
        notifyHistoryCardCanvasUpdated();
      };
      logoImg.src = '/images/technora-3-logo.png';
    } else if (item.logoType === '2.0' && cctx) {
      const logoImg = new Image();
      logoImg.onload = () => {
        const lw = 140;
        const lh = 98;
        cctx.drawImage(logoImg, 240 - lw / 2, 72, lw, lh);
        cTex.needsUpdate = true;
        notifyHistoryCardCanvasUpdated();
      };
      logoImg.src = '/images/technora-2-logo.png';
    }
    registerHistoryCardCanvas(i, cCanvas);
    const cMat = track(new THREE.MeshBasicMaterial({ map: cTex }));

    const cardHolder = new THREE.Group();
    const angle = -Math.PI / 2 + i * ((Math.PI * 2) / historyCards.length);
    const radius = 5.6;
    cardHolder.position.set(Math.cos(angle) * radius, 0, Math.sin(angle) * radius);
    cardHolder.lookAt(0, 0, 0);

    const backing = new THREE.Mesh(
      isBento ? bentoBackGeo : cardBackGeo,
      cardFrameMat
    );
    backing.position.z = -0.05;
    const face = new THREE.Mesh(isBento ? bentoGeo : cardGeo, cMat);
    if (isBento) {
      bentoFrontMesh = face;
    }
    cardHolder.add(backing, face);
    historyCardsGroup.add(cardHolder);
  }



  // 1B. Outer Smooth Rim Bumper Ring
  const outerRimGeo = track(new THREE.TorusGeometry(27.5, 0.55, 24, 128));
  outerRimGeo.rotateX(Math.PI / 2);
  const outerRimMesh = new THREE.Mesh(outerRimGeo, hullVioletTrimMat);
  ufoGroup.add(outerRimMesh);

  // 1C. Upper Observation Canopy Dome
  const domeGeo = track(
    new THREE.SphereGeometry(11.6, 48, 24, 0, Math.PI * 2, 0, Math.PI * 0.44)
  );
  const domeMesh = new THREE.Mesh(domeGeo, canopyGlassMat);
  domeMesh.position.y = 2.6;
  domeMesh.scale.set(1, 0.72, 1);
  domeMesh.renderOrder = 6;
  ufoGroup.add(domeMesh);

  // 1D. 12 Radial Structural Armor Fins (ExtrudeGeometry with bevels)
  const finShape = new THREE.Shape();
  finShape.moveTo(8.2, 1.4);
  finShape.lineTo(26.5, 0.35);
  finShape.lineTo(27.2, -0.35);
  finShape.lineTo(10.2, -2.0);
  finShape.lineTo(8.2, -1.1);
  finShape.closePath();

  const finGeo = track(
    new THREE.ExtrudeGeometry(finShape, {
      depth: 0.42,
      bevelEnabled: true,
      bevelThickness: 0.12,
      bevelSize: 0.1,
      bevelSegments: 2,
    })
  );
  finGeo.translate(0, 0, -0.21);

  const finsGroup = new THREE.Group();
  for (let i = 0; i < 12; i++) {
    const fin = new THREE.Mesh(finGeo, hullDarkArmorMat);
    fin.rotation.y = (i / 12) * Math.PI * 2;
    finsGroup.add(fin);
  }
  ufoGroup.add(finsGroup);

  // 1E. 24 Surrounding 3D Technora Pixel Mascot Logos along the circular UFO rim
  const mascotPixels: [number, number][] = [];
  for (let row = 0; row < pixelMascotRows.length; row++) {
    for (let col = 0; col < pixelMascotRows[row].length; col++) {
      if (pixelMascotRows[row][col] === 'X') {
        mascotPixels.push([col - 5, 3.5 - row]);
      }
    }
  }
  const emblemCount = 24;
  const totalRimPixels = emblemCount * mascotPixels.length;
  const pxUnit = 0.15;
  const beaconGeo = track(new THREE.BoxGeometry(pxUnit, pxUnit, 0.24));
  const rimBeacons = new THREE.InstancedMesh(
    beaconGeo,
    limeGlowMat,
    totalRimPixels
  );
  const beaconDummy = new THREE.Object3D();
  let instanceIdx = 0;
  for (let i = 0; i < emblemCount; i++) {
    const angle = (i / emblemCount) * Math.PI * 2;
    const r = 28.08;
    const cx = Math.cos(angle) * r;
    const cz = Math.sin(angle) * r;
    const tangentX = -Math.sin(angle);
    const tangentZ = Math.cos(angle);
    for (let p = 0; p < mascotPixels.length; p++) {
      const [lx, ly] = mascotPixels[p];
      beaconDummy.position.set(
        cx + tangentX * lx * pxUnit,
        0.08 + ly * pxUnit,
        cz + tangentZ * lx * pxUnit
      );
      beaconDummy.rotation.set(0, -angle + Math.PI / 2, 0);
      beaconDummy.scale.setScalar(1);
      beaconDummy.updateMatrix();
      rimBeacons.setMatrixAt(instanceIdx++, beaconDummy.matrix);
    }
  }
  rimBeacons.instanceMatrix.needsUpdate = true;
  rimBeacons.computeBoundingSphere();
  ufoGroup.add(rimBeacons);

  // The mobile entry shares the rim's voxel mascot and the well's local coordinates.
  const entry = new THREE.Group();
  ufoGroup.add(entry);
  const mascot = track(new THREE.InstancedMesh(beaconGeo, limeGlowMat, mascotPixels.length));
  const pixelMatrix = new THREE.Matrix4();
  mascotPixels.forEach(([x, y], index) => {
    mascot.setMatrixAt(index, pixelMatrix.makeTranslation(x * pxUnit, y * pxUnit, 0));
  });
  entry.add(mascot);

  const bandGeo = track(new THREE.CylinderGeometry(7.36, 7.36, 0.88, 96, 1, true));
  // Reverse U so the text reads correctly from inside the cylinder.
  const uv = bandGeo.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setX(i, 1 - uv.getX(i));
  const makeBand = (y: number, ink: string, background: string) => {
    const tile = document.createElement('canvas');
    tile.width = 512;
    tile.height = 96;
    const ctx = tile.getContext('2d')!;
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, 512, 96);
    ctx.fillStyle = ink;
    ctx.fillRect(0, 4, 512, 3);
    ctx.fillRect(0, 89, 512, 3);
    ctx.fillRect(20, 39, 18, 18);
    ctx.font = 'bold 60px ' + getComputedStyle(document.documentElement).getPropertyValue('--font-pixel');
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('TECHNORA 4.0', 285, 49, 422);
    const map = track(new THREE.CanvasTexture(tile));
    map.colorSpace = THREE.SRGBColorSpace;
    map.wrapS = THREE.RepeatWrapping;
    map.repeat.x = 10;
    const material = track(new THREE.MeshBasicMaterial({ map, side: THREE.BackSide }));
    const band = new THREE.Mesh(bandGeo, material);
    band.position.y = y;
    entry.add(band);
    return band;
  };
  const upperBand = makeBand(2.43, '#17003a', '#cbf838');
  const lowerBand = makeBand(-2.67, '#cbf838', '#17003a');
  // Share the two textures and alternate directions on adjacent rows.
  const topBand = lowerBand.clone();
  const bottomBand = upperBand.clone();
  entry.add(topBand, bottomBand);

  // 1F. Underside Concentric Tractor Emitter Rings (framing the 7.5-radius docking well)
  const emitterOuterGeo = track(new THREE.TorusGeometry(9.6, 0.28, 16, 72));
  emitterOuterGeo.rotateX(Math.PI / 2);
  const emitterRingOuter = new THREE.Mesh(emitterOuterGeo, limeGlowMat);
  emitterRingOuter.position.y = -2.3;
  ufoGroup.add(emitterRingOuter);

  const emitterInnerGeo = track(new THREE.TorusGeometry(11.4, 0.22, 16, 64));
  emitterInnerGeo.rotateX(Math.PI / 2);
  const emitterRingInner = new THREE.Mesh(emitterInnerGeo, whiteGlowMat);
  emitterRingInner.position.y = -2.45;
  ufoGroup.add(emitterRingInner);

  // Upper collar ring
  const upperCollarGeo = track(new THREE.TorusGeometry(11.6, 0.24, 16, 64));
  upperCollarGeo.rotateX(Math.PI / 2);
  const upperCollar = new THREE.Mesh(upperCollarGeo, hullVioletTrimMat);
  upperCollar.position.y = 3.25;
  ufoGroup.add(upperCollar);

  // =========================================================================
  // 2. VOLUMETRIC TRACTOR BEAM & LIGHT RAYS (ShaderMaterial)
  // =========================================================================
  const beamVertexShader = `
    varying vec2 vUv;
    varying vec3 vNormal;
    varying vec3 vWorldPos;
    void main() {
      vUv = uv;
      vNormal = normalize(normalMatrix * normal);
      vec4 worldPos = modelMatrix * vec4(position, 1.0);
      vWorldPos = worldPos.xyz;
      gl_Position = projectionMatrix * viewMatrix * worldPos;
    }
  `;

  const beamFragmentShader = `
    uniform float uTime;
    uniform float uOpacityScale;
    uniform vec3 uColorCore;
    uniform vec3 uColorEdge;
    varying vec2 vUv;
    varying vec3 vNormal;
    varying vec3 vWorldPos;

    void main() {
      vec3 viewDir = normalize(cameraPosition - vWorldPos);
      float fresnel = pow(abs(dot(normalize(vNormal), viewDir)), 1.35);

      // Vertical light ray striations
      float anglePattern = sin(vUv.x * 62.8318 + uTime * 0.6) * 0.5 + 0.5;
      float fineRays = sin(vUv.x * 150.796 - uTime * 1.1) * 0.5 + 0.5;
      float rays = mix(anglePattern, fineRays, 0.45);

      // Upward-traveling plasma pulse rings
      float pulse = sin(vUv.y * 28.0 - uTime * 3.4) * 0.5 + 0.5;
      float verticalFade = smoothstep(0.0, 0.22, vUv.y) * smoothstep(1.0, 0.85, vUv.y);

      vec3 col = mix(uColorEdge, uColorCore, rays * 0.65 + pulse * 0.35);
      float alpha = fresnel * verticalFade * (0.14 + rays * 0.22 + pulse * 0.14) * uOpacityScale;

      gl_FragColor = vec4(col, alpha);
    }
  `;

  const beamGeo = track(new THREE.CylinderGeometry(7.2, 19.5, 34, 64, 1, true));
  const beamMaterial = track(
    new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uOpacityScale: { value: 1.0 },
        uColorCore: { value: new THREE.Color('#cbf838') },
        uColorEdge: { value: new THREE.Color('#5c388f') },
      },
      vertexShader: beamVertexShader,
      fragmentShader: beamFragmentShader,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    })
  );
  const beamMesh = new THREE.Mesh(beamGeo, beamMaterial);
  beamMesh.position.set(0, -18.5, 0); // local to ufoGroup (y=14 -> reaches y=-21.5)
  beamMesh.renderOrder = 3;
  ufoGroup.add(beamMesh);

  // Inner denser core shaft
  const innerBeamGeo = track(new THREE.CylinderGeometry(3.4, 9.2, 34, 48, 1, true));
  const innerBeamMaterial = track(
    new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uOpacityScale: { value: 0.85 },
        uColorCore: { value: new THREE.Color('#ffffff') },
        uColorEdge: { value: new THREE.Color('#cbf838') },
      },
      vertexShader: beamVertexShader,
      fragmentShader: beamFragmentShader,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    })
  );
  const innerBeamMesh = new THREE.Mesh(innerBeamGeo, innerBeamMaterial);
  innerBeamMesh.position.set(0, -18.5, 0);
  innerBeamMesh.renderOrder = 4;
  ufoGroup.add(innerBeamMesh);

  // =========================================================================
  // 3. ASCENDING LUMINOUS LIGHT-STEPS (14 Floating Energy Steps Into the UFO)
  // =========================================================================
  const steps: { group: THREE.Group; baseY: number; phase: number }[] = [];
  const stepPlateGeo = track(new THREE.BoxGeometry(5.6, 0.26, 2.2));
  const stepRimGeo = track(new THREE.BoxGeometry(5.76, 0.1, 2.34));

  const stepCount = 14;
  for (let i = 0; i < stepCount; i++) {
    const t = i / (stepCount - 1);
    const stepGroup = new THREE.Group();
    const y = THREE.MathUtils.lerp(-10.5, 11.4, t);
    const z = THREE.MathUtils.lerp(13.5, -17.5, t);
    const scaleWidth = THREE.MathUtils.lerp(1.25, 0.72, t);

    stepGroup.position.set(0, y, z);
    stepGroup.scale.set(scaleWidth, 1, 1);

    const plate = new THREE.Mesh(stepPlateGeo, hullDarkArmorMat);
    const rim = new THREE.Mesh(stepRimGeo, limeGlowMat);
    rim.position.y = -0.02;

    stepGroup.add(plate);
    stepGroup.add(rim);
    scene.add(stepGroup);

    steps.push({ group: stepGroup, baseY: y, phase: i * 0.45 });
  }

  // =========================================================================
  // 4. RISING BEAM ENERGY PARTICLES (Points)
  // =========================================================================
  const particleCount = 420;
  const positions = new Float32Array(particleCount * 3);
  const speeds = new Float32Array(particleCount);
  const angles = new Float32Array(particleCount);
  const radii = new Float32Array(particleCount);

  for (let i = 0; i < particleCount; i++) {
    const h = Math.random() * 36 - 20; // world y from -20 to +16
    const angle = Math.random() * Math.PI * 2;
    const radiusFactor = 0.25 + Math.random() * 0.75;
    const maxR = THREE.MathUtils.lerp(16, 5.5, (h + 20) / 36);
    const r = maxR * radiusFactor;

    positions[i * 3] = Math.cos(angle) * r;
    positions[i * 3 + 1] = h;
    positions[i * 3 + 2] = -18 + Math.sin(angle) * r;

    speeds[i] = 2.2 + Math.random() * 4.5;
    angles[i] = angle;
    radii[i] = radiusFactor;
  }

  const beamPartGeo = track(new THREE.BufferGeometry());
  beamPartGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const beamPartMat = track(
    new THREE.PointsMaterial({
      size: 0.72,
      map: textures.particleGlow,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      color: new THREE.Color('#cbf838'),
    })
  );
  const beamParticles = new THREE.Points(beamPartGeo, beamPartMat);
  beamParticles.frustumCulled = false;
  scene.add(beamParticles);

  // =========================================================================
  // 6. DEEP SPACE DEPTH — INSTANCED STARFIELD & FLOATING MONOLITH SHARDS
  // =========================================================================
  const starCount = 2600;
  const starGeo = track(new THREE.SphereGeometry(0.055, 6, 6));
  const starMat = track(
    new THREE.MeshBasicMaterial({
      color: new THREE.Color('#ffffff'),
    })
  );
  const starfield = new THREE.InstancedMesh(starGeo, starMat, starCount);
  const starDummy = new THREE.Object3D();
  const starPalette = [
    new THREE.Color('#ffffff'),
    new THREE.Color('#e2e8f0'),
    new THREE.Color('#a78bfa'),
    new THREE.Color('#cbf838'),
  ];

  for (let i = 0; i < starCount; i++) {
    const spreadX = (Math.random() - 0.5) * 260;
    const spreadY = (Math.random() - 0.5) * 180 + 12;
    const spreadZ = THREE.MathUtils.lerp(55, -240, Math.random());
    // Keep stars outside immediate central flight tunnel (r > 12 inside z < -15)
    const distFromTunnel = Math.hypot(spreadX, spreadY - 14);
    const finalX = distFromTunnel < 14 ? spreadX + (spreadX >= 0 ? 16 : -16) : spreadX;

    starDummy.position.set(finalX, spreadY, spreadZ);
    starDummy.scale.setScalar(0.35 + Math.random() * 0.65);
    starDummy.updateMatrix();
    starfield.setMatrixAt(i, starDummy.matrix);
    starfield.setColorAt(i, starPalette[i % starPalette.length]);
  }
  starfield.instanceMatrix.needsUpdate = true;
  if (starfield.instanceColor) starfield.instanceColor.needsUpdate = true;
  starfield.computeBoundingSphere();
  scene.add(starfield);

  // Floating Cosmic Polyhedra Shards for Space Depth Parallax (InstancedMesh)
  const shardCount = 48;
  const shardGeo = track(new THREE.IcosahedronGeometry(1.1, 0));
  const shardMat = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color('#cbf838'),
      emissive: new THREE.Color('#cbf838'),
      emissiveIntensity: 0.14,
      roughness: 0.22,
      metalness: 0.65,
      flatShading: true,
    })
  );
  const asteroids = new THREE.InstancedMesh(shardGeo, shardMat, shardCount);
  const shardTransforms: {
    px: number;
    py: number;
    pz: number;
    rx: number;
    ry: number;
    sx: number;
    sy: number;
    sz: number;
    spinX: number;
    spinY: number;
    bobPhase: number;
  }[] = [];

  for (let i = 0; i < shardCount; i++) {
    const angle = (i / shardCount) * Math.PI * 2 + Math.random() * 0.5;
    const radial = 28 + Math.random() * 48;
    const zPos = THREE.MathUtils.lerp(22, -135, Math.random());
    const px = Math.cos(angle) * radial;
    const py = 10 + Math.sin(angle) * radial * 0.55;
    const rx = Math.random() * Math.PI;
    const ry = Math.random() * Math.PI;
    const sx = 0.7 + Math.random() * 1.4;
    const sy = 0.6 + Math.random() * 1.2;
    const sz = 0.8 + Math.random() * 1.6;
    shardTransforms.push({
      px,
      py,
      pz: zPos,
      rx,
      ry,
      sx,
      sy,
      sz,
      spinX: (Math.random() - 0.5) * 0.75,
      spinY: (Math.random() - 0.5) * 0.9,
      bobPhase: Math.random() * Math.PI * 2,
    });
    starDummy.position.set(px, py, zPos);
    starDummy.rotation.set(rx, ry, 0);
    starDummy.scale.set(sx, sy, sz);
    starDummy.updateMatrix();
    asteroids.setMatrixAt(i, starDummy.matrix);
  }
  asteroids.instanceMatrix.needsUpdate = true;
  asteroids.computeBoundingSphere();
  scene.add(asteroids);

  // =========================================================================
  // 7. PER-FRAME ANIMATION UPDATE (Zero GC allocations)
  // =========================================================================
  let currentHistoryYaw = 0;
  let activeHistoryIndex = 0;
  let activeScrollProgress = 0;
  const update = (
    elapsed: number,
    scrollProgress: number,
    historyIndex = 0,
    isMobileView = false
  ) => {
    activeHistoryIndex = historyIndex;
    activeScrollProgress = scrollProgress;
    const insideChamber = THREE.MathUtils.smoothstep(scrollProgress, 0.52, 0.72);
    // Gentle UFO mothership hover (settles completely static inside the chamber), hull blinking & History carousel
    ufoGroup.position.y = 14 + Math.sin(elapsed * 0.85) * 0.38 * (1 - insideChamber);
    saucerMesh.rotation.y = elapsed * 0.08;
    const blinkPhase = Math.floor(elapsed * 5) % 4;
    hullPrimaryMat.emissiveIntensity =
      blinkPhase === 0 ? 2.2 : blinkPhase === 1 ? 0.35 : blinkPhase === 2 ? 1.8 : 0.25;
    const wellExpand = isMobileView
      ? THREE.MathUtils.smoothstep(scrollProgress, 0.69, 0.76)
      : THREE.MathUtils.smoothstep(scrollProgress, 0.58, 0.68);
    const wellScaleY = 1 + wellExpand * (isMobileView ? 0.65 : 2.4);
    innerWellMesh.scale.y = wellScaleY;
    wellGridTex.repeat.y = 6 * wellScaleY;
    historyCardsGroup.visible = !isMobileView;
    entry.visible = isMobileView;
    if (isMobileView) {
      const outerOffset = 3.55 + wellExpand * 0.95;
      topBand.position.y = -0.12 + outerOffset;
      bottomBand.position.y = -0.12 - outerOffset;
      topBand.rotation.y = elapsed * 0.23 + Math.PI / 10;
      upperBand.rotation.y = -elapsed * 0.17;
      lowerBand.rotation.y = elapsed * 0.17;
      bottomBand.rotation.y = -elapsed * 0.23 + Math.PI / 10;

      // Sweep across the chamber, banking into each turn and drifting in depth.
      const flight = elapsed * 1.65 + 0.35 * Math.sin(elapsed * 0.91);
      mascot.position.set(
        Math.sin(flight) * 1.12,
        Math.sin(elapsed * 2.35) * 0.88 - 0.12,
        -5.4 + Math.sin(elapsed * 1.28) * 0.38
      );
      mascot.scale.setScalar(0.8);
      mascot.rotation.y = Math.cos(flight) * 0.46;
      mascot.rotation.z = -Math.cos(flight) * 0.22;
    }

    const targetHistoryYaw = historyIndex * ((Math.PI * 2) / historyCards.length);
    let yawDiff = (targetHistoryYaw - currentHistoryYaw) % (Math.PI * 2);
    if (yawDiff > Math.PI) yawDiff -= Math.PI * 2;
    if (yawDiff <= -Math.PI) yawDiff += Math.PI * 2;
    currentHistoryYaw += yawDiff * 0.12;
    historyCardsGroup.rotation.y = currentHistoryYaw;
    rimBeacons.rotation.y = elapsed * 0.22;
    emitterRingOuter.rotation.z = elapsed * 0.4;
    emitterRingInner.rotation.z = -elapsed * 0.6;

    // Volumetric beam shader uniforms (surge brightly during scroll abduction, fade to 0 inside chamber)
    const abductSurge =
      Math.sin(THREE.MathUtils.clamp(scrollProgress / 0.3, 0, 1) * Math.PI) * 0.55;
    beamMaterial.uniforms.uTime.value = elapsed + abductSurge * 1.4;
    innerBeamMaterial.uniforms.uTime.value = elapsed * 1.15 + abductSurge * 1.8;
    // Fade beam completely out once camera settles inside corridor
    const beamFade = 1.0 - THREE.MathUtils.smoothstep(scrollProgress, 0.45, 0.7);
    beamMaterial.uniforms.uOpacityScale.value =
      beamFade * (1.0 + abductSurge);
    innerBeamMaterial.uniforms.uOpacityScale.value =
      beamFade * (1.0 + abductSurge);

    // Hide exterior armor fins, emitter rings, beam motes, crystals & starfield once camera enters UFO chamber
    finsGroup.visible = scrollProgress < 0.58;
    emitterRingOuter.visible = scrollProgress < 0.58;
    emitterRingInner.visible = scrollProgress < 0.58;
    beamParticles.visible = scrollProgress < 0.62;
    asteroids.visible = scrollProgress < 0.62;
    starfield.visible = scrollProgress < 0.62;

    // Floating light-steps subtle levitation (hidden once camera enters UFO chamber)
    const showSteps = scrollProgress < 0.72;
    const stepDrop = isMobileView ? 5 * THREE.MathUtils.smoothstep(scrollProgress, 0.57, 0.69) : 0;
    for (let i = 0; i < steps.length; i++) {
      const s = steps[i];
      s.group.visible = showSteps;
      if (showSteps) {
        s.group.position.y = s.baseY - stepDrop + Math.sin(elapsed * 1.8 + s.phase) * 0.14;
      }
    }

    // Rising energy motes inside the tractor beam (accelerate during abduction)
    const moteBoost = 1 + abductSurge * 2.8;
    const posAttr = beamPartGeo.attributes.position as THREE.BufferAttribute;
    const arr = posAttr.array as Float32Array;
    for (let i = 0; i < particleCount; i++) {
      let y = arr[i * 3 + 1] + speeds[i] * 0.016 * moteBoost;
      if (y > 16.5) y = -20.5;
      const tNorm = (y + 20.5) / 37;
      const maxR = THREE.MathUtils.lerp(16.5, 5.2, tNorm);
      const r = maxR * radii[i];
      const ang = angles[i] + elapsed * 0.35;

      arr[i * 3] = Math.cos(ang) * r;
      arr[i * 3 + 1] = y;
      arr[i * 3 + 2] = -18 + Math.sin(ang) * r;
    }
    posAttr.needsUpdate = true;

    // Continuous 3D tumble & float on crystal shards
    for (let i = 0; i < shardTransforms.length; i++) {
      const sh = shardTransforms[i];
      starDummy.position.set(
        sh.px,
        sh.py + Math.sin(elapsed * 0.9 + sh.bobPhase) * 0.65,
        sh.pz
      );
      starDummy.rotation.set(
        sh.rx + elapsed * sh.spinX,
        sh.ry + elapsed * sh.spinY,
        0
      );
      starDummy.scale.set(sh.sx, sh.sy, sh.sz);
      starDummy.updateMatrix();
      asteroids.setMatrixAt(i, starDummy.matrix);
    }
    asteroids.instanceMatrix.needsUpdate = true;

    // Starfield subtle 3D rotation for living cosmos
    starfield.rotation.z = elapsed * 0.014;
    starfield.rotation.y = Math.sin(elapsed * 0.08) * 0.04;
  };

  const isInstagramHovered = (raycaster: THREE.Raycaster): boolean => {
    if (!bentoFrontMesh || activeHistoryIndex % 4 !== 0) return false;
    if (activeScrollProgress < 0.24 || activeScrollProgress > 0.56) return false;
    const hits = raycaster.intersectObject(bentoFrontMesh, false);
    if (hits.length === 0 || !hits[0].uv) return false;
    const { x, y } = hits[0].uv;
    return x >= 0.7 && x <= 0.96 && y >= 0.08 && y <= 0.21;
  };

  const dispose = () => {
    for (const d of disposables) {
      d.dispose();
    }
  };

  return {
    ufoGroup,
    rimBeacons,
    emitterRingOuter,
    emitterRingInner,
    beamMaterial,
    innerBeamMaterial,
    steps,
    beamParticles,
    beamParticleData: { positions, speeds, angles, radii, count: particleCount },
    starfield,
    asteroids,
    isInstagramHovered,
    update,
    dispose,
  };
}
