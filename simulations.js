/**
 * AstroAcademy - Physics & Math Simulations Engine
 * Core simulation routines for undergraduate astronomy (Year 4 level)
 */

const SPEED_OF_LIGHT = 299792.458; // km/s
const HUBBLE_CONSTANT = 70.0;     // km/s/Mpc

// --- HELPER FUNCTION: Convert Degrees to Radians & vice versa ---
const degToRad = deg => (deg * Math.PI) / 180;
const radToDeg = rad => (rad * 180) / Math.PI;

// ==========================================
// 1. CELESTIAL COORDINATE SIMULATOR
// ==========================================
class CelestialCoordinateSim {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');
    
    // Sliders
    this.latSlider = document.getElementById('obs-lat');
    this.decSlider = document.getElementById('star-dec');
    this.haSlider = document.getElementById('star-ha');
    
    // UI displays
    this.azVal = document.getElementById('val-az');
    this.altVal = document.getElementById('val-alt');
    
    this.animationId = null;
    this.init();
  }

  init() {
    const update = () => {
      this.draw();
      this.animationId = requestAnimationFrame(update);
    };
    update();
  }

  // Altitude & Azimuth conversion
  // Input: Dec (delta), HA (H), Lat (phi) in radians
  calculateAltAz(dec, ha, lat) {
    const sinAlt = Math.sin(dec) * Math.sin(lat) + Math.cos(dec) * Math.cos(lat) * Math.cos(ha);
    const alt = Math.asin(sinAlt);
    
    let cosAz = (Math.sin(dec) - Math.sin(alt) * Math.sin(lat)) / (Math.cos(alt) * Math.cos(lat));
    // Clamp cosAz to [-1, 1] due to floating-point imprecision
    cosAz = Math.max(-1, Math.min(1, cosAz));
    
    let az = Math.acos(cosAz);
    
    // If HA is between 0 and 180 degrees (0 to pi), star is in the West, Azimuth should be 360 - Az
    // In our system, HA goes 0 to 360 degrees (0 to 2pi)
    if (Math.sin(ha) > 0) {
      az = 2 * Math.PI - az;
    }
    
    return { alt, az };
  }

  draw() {
    const width = this.canvas.width = this.canvas.parentElement.clientWidth;
    const height = this.canvas.height = this.canvas.parentElement.clientHeight || 380;
    const ctx = this.ctx;
    
    ctx.clearRect(0, 0, width, height);
    
    const lat = degToRad(parseFloat(this.latSlider.value));
    const dec = degToRad(parseFloat(this.decSlider.value));
    const ha = degToRad(parseFloat(this.haSlider.value));
    
    const { alt, az } = this.calculateAltAz(dec, ha, lat);
    
    // Update numerical values in HTML
    if (this.azVal) this.azVal.innerText = radToDeg(az).toFixed(1) + '°';
    if (this.altVal) this.altVal.innerText = radToDeg(alt).toFixed(1) + '°';
    
    // Draw 3D orthographic celestial sphere projection
    const cx = width / 2;
    const cy = height / 2 + 10;
    const r = Math.min(width, height) * 0.38;
    
    // Draw celestial sphere outer boundary
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, 2 * Math.PI);
    ctx.strokeStyle = 'rgba(0, 242, 254, 0.2)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    
    // Horizon plane ellipse (as seen at an angle)
    ctx.beginPath();
    ctx.ellipse(cx, cy, r, r * 0.35, 0, 0, 2 * Math.PI);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.03)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.stroke();
    
    // Zenith Line
    ctx.beginPath();
    ctx.moveTo(cx, cy - r);
    ctx.lineTo(cx, cy + r);
    ctx.strokeStyle = 'rgba(255, 88, 88, 0.3)';
    ctx.setLineDash([4, 4]);
    ctx.stroke();
    ctx.setLineDash([]);
    
    // Label Zenith (Z)
    ctx.fillStyle = '#ff5858';
    ctx.font = 'bold 12px Outfit';
    ctx.fillText('Zenith (จุดเหนือศีรษะ)', cx - 50, cy - r - 8);
    
    // Horizon Labels
    ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
    ctx.fillText('N (เหนือ)', cx - r - 25, cy + 4);
    ctx.fillText('S (ใต้)', cx + r + 5, cy + 4);
    ctx.fillText('E (ตะวันออก)', cx - 15, cy + r * 0.35 + 15);
    ctx.fillText('W (ตะวันตก)', cx - 15, cy - r * 0.35 - 8);
    
    // Observer at center
    ctx.beginPath();
    ctx.arc(cx, cy, 4, 0, 2 * Math.PI);
    ctx.fillStyle = '#00ff87';
    ctx.fill();
    ctx.fillText('ผู้สังเกต (Observer)', cx - 45, cy - 8);

    // Calculate coordinates for the star
    // In horizontal coordinates relative to observer:
    // x_horiz goes East, y_horiz goes North, z_horiz goes Zenith
    // Let's project Alt-Az onto our 2D view.
    // For visual representation, we can project the azimuth along the horizon ellipse, then rise vertically by altitude.
    const horizon_x = -Math.cos(az) * r; // North-South projection
    const horizon_y = Math.sin(az) * r * 0.35; // East-West projection
    
    // Elevation vector direction
    const star_z = Math.sin(alt) * r;
    const star_proj_radius = Math.cos(alt);
    
    const star_x = cx + horizon_x * star_proj_radius;
    const star_y = cy + horizon_y * star_proj_radius - star_z;
    
    // Draw star trajectory path (diurnal circle)
    ctx.beginPath();
    ctx.strokeStyle = 'rgba(167, 112, 239, 0.2)';
    ctx.setLineDash([2, 4]);
    for (let h_angle = 0; h_angle <= 360; h_angle += 5) {
      const h_rad = degToRad(h_angle);
      const coord = this.calculateAltAz(dec, h_rad, lat);
      const h_x = -Math.cos(coord.az) * r;
      const h_y = Math.sin(coord.az) * r * 0.35;
      const p_rad = Math.cos(coord.alt);
      const s_x = cx + h_x * p_rad;
      const s_y = cy + h_y * p_rad - Math.sin(coord.alt) * r;
      if (h_angle === 0) ctx.moveTo(s_x, s_y);
      else ctx.lineTo(s_x, s_y);
    }
    ctx.stroke();
    ctx.setLineDash([]);
    
    // Draw lines connecting star to horizon and observer
    // Line from observer to star
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(star_x, star_y);
    ctx.strokeStyle = 'rgba(0, 242, 254, 0.5)';
    ctx.stroke();
    
    // Line from observer to star's projection on horizon
    const proj_x = cx + horizon_x;
    const proj_y = cy + horizon_y;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(proj_x, proj_y);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
    ctx.stroke();
    
    // Vertical line from projection to star
    ctx.beginPath();
    ctx.moveTo(proj_x, proj_y);
    ctx.lineTo(star_x, star_y);
    ctx.strokeStyle = 'rgba(248, 181, 0, 0.4)';
    ctx.setLineDash([2, 2]);
    ctx.stroke();
    ctx.setLineDash([]);
    
    // Draw Star
    ctx.beginPath();
    ctx.arc(star_x, star_y, 7, 0, 2 * Math.PI);
    ctx.fillStyle = '#00f2fe';
    ctx.shadowBlur = 15;
    ctx.shadowColor = '#00f2fe';
    ctx.fill();
    ctx.shadowBlur = 0; // Reset
    
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 12px Outfit';
    ctx.fillText('Star (ดาวฤกษ์)', star_x + 12, star_y + 4);
    
    // Write angles on canvas
    ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
    ctx.font = '11px Fira Code';
    ctx.fillText(`Azimuth (มุมทิศ) = ${radToDeg(az).toFixed(1)}°`, 15, height - 35);
    ctx.fillText(`Altitude (มุมเงย) = ${radToDeg(alt).toFixed(1)}°`, 15, height - 15);
  }
}

// ==========================================
// 2. ORBITAL MECHANICS & KEPLER SOLVER
// ==========================================
class OrbitSim {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');
    
    this.aSlider = document.getElementById('orb-a');
    this.eSlider = document.getElementById('orb-e');
    this.timeScaleSlider = document.getElementById('orb-speed');
    this.playBtn = document.getElementById('orb-play');
    
    this.valPeriod = document.getElementById('val-period');
    
    this.t = 0; // Orbit time parameter
    this.isPlaying = true;
    
    this.init();
  }

  init() {
    if (this.playBtn) {
      this.playBtn.addEventListener('click', () => {
        this.isPlaying = !this.isPlaying;
        this.playBtn.innerHTML = this.isPlaying 
          ? '<i class="fas fa-pause"></i> หยุดชั่วคราว' 
          : '<i class="fas fa-play"></i> เล่นจำลอง';
      });
    }

    const update = () => {
      this.draw();
      if (this.isPlaying) {
        const speed = parseFloat(this.timeScaleSlider.value);
        this.t += speed * 0.01;
      }
      requestAnimationFrame(update);
    };
    update();
  }

  // Solver for Kepler's Equation M = E - e*sin(E) using Newton-Raphson method
  solveKepler(M, e) {
    let E = M; // initial guess
    const tolerance = 1e-6;
    const maxIterations = 100;
    
    for (let i = 0; i < maxIterations; i++) {
      const delta = (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
      E -= delta;
      if (Math.abs(delta) < tolerance) break;
    }
    return E;
  }

  draw() {
    const width = this.canvas.width = this.canvas.parentElement.clientWidth;
    const height = this.canvas.height = this.canvas.parentElement.clientHeight || 380;
    const ctx = this.ctx;
    
    ctx.clearRect(0, 0, width, height);
    
    const a = parseFloat(this.aSlider.value);
    const e = parseFloat(this.eSlider.value);
    
    // Kepler's 3rd Law: T^2 = a^3  => T = a^1.5
    const period = Math.pow(a, 1.5);
    if (this.valPeriod) this.valPeriod.innerText = period.toFixed(2) + ' ปีโลก';
    
    const cx = width / 2;
    const cy = height / 2;
    // Scale factor to fit inside canvas
    // Let max a = 3.0 AU be 120px
    const scale = 110; 
    
    // Calculate Kepler elements
    // Mean motion n = 2*pi / T
    const n = (2 * Math.PI) / period;
    // Mean anomaly M = n * t
    const M = n * this.t;
    // Solve for Eccentric Anomaly E
    const E = this.solveKepler(M, e);
    
    // True coordinates in orbital plane
    // Sun is at focus (c = a*e, 0)
    // Planet coordinates relative to center of ellipse:
    // x = a*cos(E), y = a*sqrt(1 - e^2)*sin(E)
    // To place Sun at (cx, cy), we offset the center of ellipse by -a*e
    const c = a * e;
    const planetX = cx + (a * Math.cos(E) - c) * scale;
    const planetY = cy + (a * Math.sqrt(1 - e * e) * Math.sin(E)) * scale;
    
    // Draw Kepler's 2nd Law - Area Sectors (Equal areas in equal times)
    // Draw sectors at fixed mean anomalies to show visual balance
    ctx.fillStyle = 'rgba(0, 242, 254, 0.05)';
    ctx.strokeStyle = 'rgba(0, 242, 254, 0.15)';
    const numSectors = 8;
    for (let i = 0; i < numSectors; i++) {
      const sectM1 = (i * 2 * Math.PI) / numSectors;
      // Define a small sector duration (constant time delta)
      const deltaM = 0.25; 
      const sectM2 = sectM1 + deltaM;
      
      const sectE1 = this.solveKepler(sectM1, e);
      const sectE2 = this.solveKepler(sectM2, e);
      
      const x1 = cx + (a * Math.cos(sectE1) - c) * scale;
      const y1 = cy + (a * Math.sqrt(1 - e * e) * Math.sin(sectE1)) * scale;
      const x2 = cx + (a * Math.cos(sectE2) - c) * scale;
      const y2 = cy + (a * Math.sqrt(1 - e * e) * Math.sin(sectE2)) * scale;
      
      ctx.beginPath();
      ctx.moveTo(cx, cy); // Sun is the vertex
      ctx.lineTo(x1, y1);
      
      // Draw curve along ellipse boundary
      for (let tempM = sectM1; tempM <= sectM2; tempM += 0.02) {
        const tempE = this.solveKepler(tempM, e);
        const tx = cx + (a * Math.cos(tempE) - c) * scale;
        const ty = cy + (a * Math.sqrt(1 - e * e) * Math.sin(tempE)) * scale;
        ctx.lineTo(tx, ty);
      }
      
      ctx.lineTo(x2, y2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    
    // Draw Orbit Ellipse
    ctx.beginPath();
    ctx.ellipse(cx - c * scale, cy, a * scale, a * Math.sqrt(1 - e * e) * scale, 0, 0, 2 * Math.PI);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    
    // Draw Major & Minor Axis lines
    ctx.beginPath();
    ctx.moveTo(cx - (a + c) * scale, cy);
    ctx.lineTo(cx + (a - c) * scale, cy);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.stroke();
    
    // Draw Sun at focus (0,0 relative to focus)
    ctx.beginPath();
    ctx.arc(cx, cy, 14, 0, 2 * Math.PI);
    ctx.fillStyle = '#f8b500';
    ctx.shadowBlur = 20;
    ctx.shadowColor = '#f8b500';
    ctx.fill();
    ctx.shadowBlur = 0; // Reset
    
    // Label Sun
    ctx.fillStyle = '#ffb500';
    ctx.font = 'bold 11px Outfit';
    ctx.fillText('ดวงอาทิตย์ (Sun)', cx - 40, cy - 20);
    
    // Draw Planet
    ctx.beginPath();
    ctx.arc(planetX, planetY, 7, 0, 2 * Math.PI);
    ctx.fillStyle = '#00ff87';
    ctx.shadowBlur = 12;
    ctx.shadowColor = '#00ff87';
    ctx.fill();
    ctx.shadowBlur = 0;
    
    // Draw vector line from Sun to Planet
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(planetX, planetY);
    ctx.strokeStyle = 'rgba(0, 255, 135, 0.3)';
    ctx.lineWidth = 1;
    ctx.stroke();
    
    // Label Planet
    ctx.fillStyle = '#fff';
    ctx.font = '11px Outfit';
    ctx.fillText('ดาวเคราะห์', planetX + 12, planetY + 4);
    
    // Calculate instantaneous speed
    // v = sqrt(G*M * (2/r - 1/a))  => scale velocity roughly for show
    const dx = (planetX - cx) / scale;
    const dy = (planetY - cy) / scale;
    const r_dist = Math.sqrt(dx * dx + dy * dy);
    const instSpeed = Math.sqrt(2 / r_dist - 1 / a) * 29.78; // relative to Earth speed in km/s
    
    // Info display
    ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
    ctx.font = '11px Fira Code';
    ctx.fillText(`Distance r = ${r_dist.toFixed(3)} AU`, 15, height - 35);
    ctx.fillText(`Orbit Velocity v ≈ ${instSpeed.toFixed(2)} km/s`, 15, height - 15);
  }
}

// ==========================================
// 3. STELLAR EVOLUTION & H-R DIAGRAM
// ==========================================
class HRDiagramSim {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');
    
    this.massSlider = document.getElementById('stellar-mass');
    this.valLife = document.getElementById('val-lifetime');
    this.valFate = document.getElementById('val-fate');
    
    this.init();
  }

  init() {
    this.massSlider.addEventListener('input', () => this.draw());
    this.draw();
  }

  // Calculate evolutionary track points on H-R diagram based on initial Mass
  // Returns points in coordinates: x (log Temp: 4.6 to 3.3), y (log Lum: -5 to 6)
  getEvolutionPath(mass) {
    // Standard coordinates on canvas:
    // log Temp ranges from 4.6 (40,000 K) on left to 3.3 (2,000 K) on right
    // log Lum ranges from -5 (bottom) to 6 (top)
    
    const path = [];
    
    if (mass < 0.5) {
      // Very low mass: Stay on MS forever, slowly fade to white/brown dwarf
      const t_ms = 4.43 - 0.7 * Math.log10(mass);
      const l_ms = -3.5 + 4.0 * Math.log10(mass);
      path.push({ logT: t_ms, logL: l_ms, label: 'Main Sequence (ลำดับหลัก)' });
      path.push({ logT: t_ms - 0.1, logL: l_ms - 1.0, label: 'Helium White Dwarf (ดาวแคระขาวฮีเลียม)' });
    } 
    else if (mass < 8.0) {
      // Intermediate mass (like Sun)
      // 1. ZAMS
      const t_ms = 3.76 + 0.5 * Math.log10(mass);
      const l_ms = 0.0 + 3.8 * Math.log10(mass);
      path.push({ logT: t_ms, logL: l_ms, label: 'Main Sequence' });
      
      // 2. Red Giant Branch
      path.push({ logT: 3.55, logL: l_ms + 1.5, label: 'Red Giant (ดาวยักษ์แดง)' });
      
      // 3. Horizontal Branch / Helium Flash
      path.push({ logT: 3.68, logL: l_ms + 1.2, label: 'Helium Core Burning (เผาผลาญฮีเลียม)' });
      
      // 4. Asymptotic Giant Branch (AGB)
      path.push({ logT: 3.50, logL: l_ms + 2.5, label: 'AGB Giant (ดาวยักษ์ใหญ่ยิบย่อย)' });
      
      // 5. Planetary Nebula -> White Dwarf
      path.push({ logT: 4.80, logL: l_ms + 2.0, label: 'Planetary Nebula (เนบิวลาดาวเคราะห์)' });
      path.push({ logT: 4.20, logL: -2.5, label: 'White Dwarf (ดาวแคระขาว)' });
    } 
    else if (mass < 20.0) {
      // High mass
      // ZAMS
      const t_ms = 4.1 + 0.3 * Math.log10(mass);
      const l_ms = 3.0 + 3.0 * Math.log10(mass);
      path.push({ logT: t_ms, logL: l_ms, label: 'Massive MS' });
      
      // Blue Loop / Red Supergiant
      path.push({ logT: 3.8, logL: l_ms + 0.5, label: 'Yellow Supergiant' });
      path.push({ logT: 3.5, logL: l_ms + 0.8, label: 'Red Supergiant (ดาวยักษ์ใหญ่แดง)' });
      
      // Supernova
      path.push({ logT: 4.5, logL: 6.5, label: 'Supernova Explosion' });
      path.push({ logT: 3.9, logL: -3.5, label: 'Neutron Star (ดาวนิวตรอน)' });
    } 
    else {
      // Very high mass
      const t_ms = 4.5;
      const l_ms = 5.2 + 0.8 * Math.log10(mass);
      path.push({ logT: t_ms, logL: l_ms, label: 'O-Type MS' });
      path.push({ logT: 4.1, logL: l_ms + 0.5, label: 'Luminous Blue Variable' });
      path.push({ logT: 3.6, logL: l_ms + 0.8, label: 'Red Supergiant' });
      path.push({ logT: 4.8, logL: 7.2, label: 'Wolf-Rayet Star' });
      path.push({ logT: 4.6, logL: 7.5, label: 'Core Collapse Supernova' });
      path.push({ logT: 3.7, logL: -4.5, label: 'Black Hole (หลุมดำ)' });
    }
    
    return path;
  }

  draw() {
    const width = this.canvas.width = this.canvas.parentElement.clientWidth;
    const height = this.canvas.height = this.canvas.parentElement.clientHeight || 380;
    const ctx = this.ctx;
    
    ctx.clearRect(0, 0, width, height);
    
    const mass = parseFloat(this.massSlider.value);
    
    // Standard lifetime estimation: T_ms ≈ 10 billion years * (M/M_sun)^-2.5
    // For large masses, it reaches a limit of ~few million years
    let lifetime = 10000 * Math.pow(mass, -2.5); // In Million Years (Myr)
    if (lifetime < 2.0) lifetime = 2.0; // Minimum MS lifetime limit
    
    if (this.valLife) {
      this.valLife.innerText = lifetime > 1000 
        ? (lifetime / 1000).toFixed(2) + ' พันล้านปี (Gyr)' 
        : lifetime.toFixed(1) + ' ล้านปี (Myr)';
    }
    
    // Determine fate text
    let fateText = '';
    if (mass < 8.0) {
      fateText = 'ดาวแคระขาวคาร์บอน-ออกซิเจน (CO White Dwarf) และเนบิวลาดาวเคราะห์';
    } else if (mass < 20.0) {
      fateText = 'การระเบดซูเปอร์โนวาชนิดยุบตัวที่แกน (Core-collapse Supernova) และเกิด ดาวนิวตรอน (Neutron Star)';
    } else {
      fateText = 'การระเบิดซูเปอร์โนวารุนแรง และเกิด หลุมดำดาวฤกษ์ (Stellar Black Hole)';
    }
    if (this.valFate) this.valFate.innerText = fateText;
    
    // Diagram Layout Mapping functions
    // Log T maps from 4.6 (left = 50px) to 3.3 (right = width - 50px)
    const getX = logT => {
      const minL = 3.2;
      const maxL = 4.7;
      const pct = (logT - minL) / (maxL - minL);
      return width - 50 - pct * (width - 100);
    };
    // Log L maps from -5 (bottom = height - 50px) to 6 (top = 40px)
    const getY = logL => {
      const minL = -5.5;
      const maxL = 6.5;
      const pct = (logL - minL) / (maxL - minL);
      return height - 50 - pct * (height - 90);
    };
    
    // Draw Background Grid
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.lineWidth = 1;
    // Temperature lines
    const temps = [
      { t: 4.6, label: '40,000K (O)' },
      { t: 4.3, label: '20,000K (B)' },
      { t: 4.0, label: '10,000K (A)' },
      { t: 3.85, label: '7,000K (F)' },
      { t: 3.76, label: '5,800K (G)' },
      { t: 3.65, label: '4,500K (K)' },
      { t: 3.48, label: '3,000K (M)' }
    ];
    temps.forEach(tItem => {
      const tx = getX(tItem.t);
      ctx.beginPath();
      ctx.moveTo(tx, 40);
      ctx.lineTo(tx, height - 50);
      ctx.stroke();
      
      ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
      ctx.font = '9px Fira Code';
      ctx.fillText(tItem.label, tx - 15, height - 35);
    });
    
    // Luminosity lines (factors of 10)
    for (let logL = -5; logL <= 6; logL += 2) {
      const ty = getY(logL);
      ctx.beginPath();
      ctx.moveTo(50, ty);
      ctx.lineTo(width - 50, ty);
      ctx.stroke();
      
      ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
      ctx.font = '9px Fira Code';
      ctx.fillText(`10^${logL} L☉`, 10, ty + 3);
    }
    
    // Draw Main Sequence Area (Shaded Band)
    ctx.beginPath();
    ctx.moveTo(getX(4.6), getY(5));
    ctx.quadraticCurveTo(getX(4.0), getY(1.5), getX(3.4), getY(-3.5));
    ctx.lineTo(getX(3.35), getY(-4.8));
    ctx.quadraticCurveTo(getX(3.9), getY(-1.0), getX(4.5), getY(4.2));
    ctx.closePath();
    ctx.fillStyle = 'rgba(0, 242, 254, 0.04)';
    ctx.fill();
    
    // Label regions
    ctx.fillStyle = 'rgba(0, 242, 254, 0.3)';
    ctx.font = 'italic bold 11px Outfit';
    ctx.fillText('Main Sequence (แถบลำดับหลัก)', getX(3.9) - 30, getY(0));
    
    ctx.fillStyle = 'rgba(248, 87, 166, 0.3)';
    ctx.fillText('Giants (ดาวยักษ์)', getX(3.55) - 10, getY(2.2));
    ctx.fillText('Supergiants (ดาวยักษ์ใหญ่)', getX(3.65) - 20, getY(5.0));
    
    ctx.fillStyle = 'rgba(167, 112, 239, 0.3)';
    ctx.fillText('White Dwarfs (ดาวแคระขาว)', getX(4.25) - 30, getY(-3.0));
    
    // Draw active star evolutionary path
    const path = this.getEvolutionPath(mass);
    
    ctx.beginPath();
    ctx.strokeStyle = 'rgba(167, 112, 239, 0.7)';
    ctx.lineWidth = 3.5;
    ctx.shadowBlur = 10;
    ctx.shadowColor = 'rgba(167, 112, 239, 0.6)';
    
    path.forEach((pt, idx) => {
      const px = getX(pt.logT);
      const py = getY(pt.logL);
      if (idx === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.stroke();
    ctx.shadowBlur = 0; // Reset
    
    // Draw points along the track with labels
    path.forEach((pt, idx) => {
      const px = getX(pt.logT);
      const py = getY(pt.logL);
      
      // Node circle
      ctx.beginPath();
      ctx.arc(px, py, idx === 0 || idx === path.length - 1 ? 6 : 4, 0, 2 * Math.PI);
      ctx.fillStyle = idx === 0 ? '#00f2fe' : (idx === path.length - 1 ? '#ff5858' : '#a770ef');
      ctx.fill();
      
      // Node Text
      ctx.fillStyle = '#fff';
      ctx.font = '10px Outfit';
      // offset text layout
      const offX = idx % 2 === 0 ? 10 : -90;
      const offY = idx % 2 === 0 ? -6 : 12;
      ctx.fillText(pt.label, px + offX, py + offY);
    });
    
    // Draw axes lines
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(50, 40);
    ctx.lineTo(50, height - 50);
    ctx.lineTo(width - 50, height - 50);
    ctx.stroke();
    
    // Axis Labels
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 11px Outfit';
    ctx.fillText('Luminosity (กำลังส่องสว่าง เทียบกับดวงอาทิตย์ L☉)', 60, 30);
    ctx.fillText('Effective Temperature (อุณหภูมิผิวของดาวฤกษ์ K)', width / 2 - 120, height - 8);
  }
}

// ==========================================
// 4. COSMOLOGY & REDSHIFT SIMULATOR
// ==========================================
class RedshiftSim {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');
    
    this.zSlider = document.getElementById('cosmo-z');
    this.valVel = document.getElementById('val-cosmo-v');
    this.valDist = document.getElementById('val-cosmo-d');
    this.valScale = document.getElementById('val-cosmo-a');
    
    this.init();
  }

  init() {
    this.zSlider.addEventListener('input', () => this.draw());
    this.draw();
  }

  draw() {
    const width = this.canvas.width = this.canvas.parentElement.clientWidth;
    const height = this.canvas.height = this.canvas.parentElement.clientHeight || 200;
    const ctx = this.ctx;
    
    ctx.clearRect(0, 0, width, height);
    
    const z = parseFloat(this.zSlider.value);
    
    // Relativistic velocity: v = c * ((z+1)^2 - 1) / ((z+1)^2 + 1)
    const zPlus1Sq = Math.pow(z + 1, 2);
    const v = SPEED_OF_LIGHT * ((zPlus1Sq - 1) / (zPlus1Sq + 1));
    
    // Distance from Hubble's Law: d = v / H0
    const d = v / HUBBLE_CONSTANT;
    
    // Scale factor today is a(t0) = 1. Scale factor at emission was a(te) = 1 / (1 + z)
    const scaleFactor = 1 / (1 + z);
    
    if (this.valVel) this.valVel.innerText = v.toFixed(0) + ' กม./วินาที';
    if (this.valDist) this.valDist.innerText = d.toFixed(1) + ' Mpc (ล้านพาร์เซก)';
    if (this.valScale) this.valScale.innerText = scaleFactor.toFixed(3);
    
    // Visualizing the absorption spectrum lines (Rest frame vs. Shifted)
    // Map wavelength (380nm - 750nm) to canvas X (50px to width - 50px)
    const getX = wl => {
      const minWl = 380;
      const maxWl = 750;
      const pct = (wl - minWl) / (maxWl - minWl);
      return 60 + pct * (width - 120);
    };
    
    // Rainbow color background simulator for the spectrum
    const gradient = ctx.createLinearGradient(60, 0, width - 60, 0);
    gradient.addColorStop(0, '#7f00ff');   // Violet 380-450
    gradient.addColorStop(0.15, '#0000ff'); // Blue 450-485
    gradient.addColorStop(0.35, '#00ffff'); // Cyan 485-500
    gradient.addColorStop(0.5, '#00ff00');  // Green 500-565
    gradient.addColorStop(0.7, '#ffff00');  // Yellow 565-590
    gradient.addColorStop(0.85, '#ff7f00'); // Orange 590-625
    gradient.addColorStop(1, '#ff0000');    // Red 625-750
    
    const barHeight = 40;
    
    // Draw Rest Spectrum (Top bar)
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.font = 'bold 11px Outfit';
    ctx.fillText('Rest Frame Spectrum (สเปกตรัมปกติ - สภาวะหยุดนิ่ง)', 60, 20);
    
    ctx.fillStyle = gradient;
    ctx.fillRect(60, 28, width - 120, barHeight);
    
    // Draw Observed Spectrum (Bottom bar)
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.font = 'bold 11px Outfit';
    ctx.fillText(`Redshifted Spectrum (เลื่อนทางแดง) [z = ${z.toFixed(2)}]`, 60, 95);
    
    ctx.fillStyle = gradient;
    ctx.fillRect(60, 103, width - 120, barHeight);
    
    // Core hydrogen lines in rest frame (in nm):
    // H-delta: 410.2 nm, H-gamma: 434.0 nm, H-beta: 486.1 nm, H-alpha: 656.3 nm
    const lines = [
      { wl: 410.2, label: 'H-δ (410.2)' },
      { wl: 434.0, label: 'H-γ (434.0)' },
      { wl: 486.1, label: 'H-β (486.1)' },
      { wl: 656.3, label: 'H-α (656.3)' }
    ];
    
    lines.forEach(line => {
      // 1. Draw in Rest Frame
      const rx = getX(line.wl);
      if (rx >= 60 && rx <= width - 60) {
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(rx, 28);
        ctx.lineTo(rx, 28 + barHeight);
        ctx.stroke();
        
        ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
        ctx.font = '8px Fira Code';
        ctx.fillText(line.label.split(' ')[0], rx - 10, 25);
      }
      
      // 2. Draw Shifted Line
      // lambda_obs = lambda_rest * (1 + z)
      const shiftedWl = line.wl * (1 + z);
      const sx = getX(shiftedWl);
      
      // Draw indicator lines connecting rest and shifted state
      if (rx >= 60 && rx <= width - 60 && sx >= 60 && sx <= width - 60) {
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
        ctx.lineWidth = 1;
        ctx.setLineDash([2, 4]);
        ctx.beginPath();
        ctx.moveTo(rx, 28 + barHeight);
        ctx.lineTo(sx, 103);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      
      if (sx >= 60 && sx <= width - 60) {
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(sx, 103);
        ctx.lineTo(sx, 103 + barHeight);
        ctx.stroke();
        
        ctx.fillStyle = '#fff';
        ctx.font = '8px Fira Code';
        ctx.fillText(`${shiftedWl.toFixed(1)}`, sx - 12, 103 + barHeight + 12);
      }
    });
  }
}

// ==========================================
// 5. PHYSICAL ENGINE: WEIGHT & FALLING PLAYGROUND
// ==========================================
class GravityPlayground {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
    if (!this.container) return;
    
    this.weightInput = document.getElementById('user-weight');
    this.planetSelect = document.getElementById('planet-selector');
    
    this.displayWeight = document.getElementById('calc-weight');
    this.displayGravity = document.getElementById('calc-gravity');
    this.displayRatio = document.getElementById('calc-ratio');
    
    this.canvas = document.getElementById('gravity-canvas');
    if (this.canvas) {
      this.ctx = this.canvas.getContext('2d');
    }
    
    // Physics State Variables
    this.y = 15;        // Ball height position (px)
    this.vy = 0;       // Velocity (px/frame)
    this.gAcc = 0.1;   // Acceleration scale
    this.isFalling = false;
    this.dropTime = 0; // Frames counter
    this.maxHeight = 160; // Max ground limit
    
    this.btnDrop = document.getElementById('btn-drop-ball');
    this.init();
  }

  init() {
    if (this.btnDrop) {
      this.btnDrop.addEventListener('click', () => this.resetDrop());
    }
    
    if (this.weightInput) {
      this.weightInput.addEventListener('input', () => this.calculateWeight());
    }
    
    if (this.planetSelect) {
      this.planetSelect.addEventListener('change', () => {
        this.calculateWeight();
        this.resetDrop();
      });
    }
    
    this.calculateWeight();
    this.animate();
  }

  calculateWeight() {
    const wEarth = parseFloat(this.weightInput.value) || 0;
    const planet = this.planetSelect.value;
    
    // Planet gravity profiles
    const planets = {
      moon: { name: 'ดวงจันทร์', g: 1.62, color: '#94a3b8' },
      mars: { name: 'ดาวอังคาร', g: 3.71, color: '#f857a6' },
      jupiter: { name: 'ดาวพฤหัสบดี', g: 24.79, color: '#f8b500' },
      earth: { name: 'โลก', g: 9.81, color: '#00f2fe' }
    };
    
    const pData = planets[planet];
    const weightPlanet = wEarth * (pData.g / 9.81);
    const ratio = pData.g / 9.81;
    
    if (this.displayWeight) this.displayWeight.innerText = weightPlanet.toFixed(2) + ' kg';
    if (this.displayGravity) this.displayGravity.innerText = pData.g.toFixed(2) + ' m/s²';
    if (this.displayRatio) this.displayRatio.innerText = ratio.toFixed(2) + ' เท่า';
    
    // Map acceleration to physical pixels
    // Let 9.81 m/s^2 be 0.18 px/frame^2
    this.gAcc = (pData.g / 9.81) * 0.18;
  }

  resetDrop() {
    this.y = 15;
    this.vy = 0;
    this.dropTime = 0;
    this.isFalling = true;
  }

  animate() {
    const update = () => {
      this.drawStage();
      
      if (this.isFalling) {
        this.vy += this.gAcc;
        this.y += this.vy;
        this.dropTime += (1 / 60); // 60 FPS assumption
        
        // Collsion with ground
        if (this.y >= this.maxHeight) {
          this.y = this.maxHeight;
          this.vy = 0;
          this.isFalling = false;
        }
      }
      
      requestAnimationFrame(update);
    };
    update();
  }

  drawStage() {
    if (!this.canvas) return;
    const ctx = this.ctx;
    const w = this.canvas.width = this.canvas.parentElement.clientWidth;
    const h = this.canvas.height = 190;
    
    ctx.clearRect(0, 0, w, h);
    
    // Ground
    ctx.fillStyle = '#1e1b4b';
    ctx.fillRect(0, h - 15, w, 15);
    
    // Draw planet visual markers
    const planet = this.planetSelect.value;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.font = 'bold 36px Outfit';
    ctx.fillText(planet.toUpperCase(), w / 2 - 60, h / 2 + 10);
    
    // Ball
    ctx.beginPath();
    ctx.arc(w / 2, this.y, 10, 0, 2 * Math.PI);
    
    // Color ball based on planet
    const colors = {
      moon: '#94a3b8',
      mars: '#f857a6',
      jupiter: '#f8b500',
      earth: '#00f2fe'
    };
    ctx.fillStyle = colors[planet] || '#fff';
    ctx.shadowBlur = 10;
    ctx.shadowColor = colors[planet] || '#fff';
    ctx.fill();
    ctx.shadowBlur = 0;
    
    // Display height fall stats
    // Represent 10 meters height scale
    const heightM = ((this.maxHeight - this.y) / (this.maxHeight - 15)) * 10;
    const speedMs = this.isFalling ? (this.vy / this.gAcc) * 0.1 : 0.0;
    
    ctx.fillStyle = '#fff';
    ctx.font = '11px Fira Code';
    ctx.fillText(`Height (ความสูง) = ${heightM.toFixed(1)} m`, 15, 25);
    ctx.fillText(`Velocity (ความเร็ว) = ${speedMs.toFixed(1)} m/s`, 15, 45);
    ctx.fillText(`Time (เวลาตก) = ${this.dropTime.toFixed(2)} s`, 15, 65);
  }
}

// Export initialization functions
window.AstroSims = {
  initCelestial: (canvasId) => new CelestialCoordinateSim(canvasId),
  initOrbit: (canvasId) => new OrbitSim(canvasId),
  initHR: (canvasId) => new HRDiagramSim(canvasId),
  initRedshift: (canvasId) => new RedshiftSim(canvasId),
  initGravity: (containerId) => new GravityPlayground(containerId)
};
