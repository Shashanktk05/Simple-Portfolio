// DALA COSMIC PARTICLE CONSTELLATION

class ParticleSystem {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;
    
    this.ctx = this.canvas.getContext('2d', { alpha: false });
    this.particles = [];
    this.mouse = { x: -1000, y: -1000 };
    this.isHovering = false;
    
    // Palette
    this.colors = [
      { color: '#8052ff', weight: 40 }, // Plum Voltage
      { color: '#ffffff', weight: 20 }, // Bone
      { color: '#ffb829', weight: 15 }, // Amber Spark
      { color: '#15846e', weight: 15 }, // Lichen
      { color: 'rgba(255,255,255,0.3)', weight: 10 } // Faint
    ];
    
    this.shapes = ['circle', 'triangle', 'diamond', 'square'];
    
    this.init();
    this.animate();
    
    // Event listeners
    window.addEventListener('resize', () => this.resize());
    
    this.canvas.addEventListener('mousemove', (e) => {
      const rect = this.canvas.getBoundingClientRect();
      this.mouse.x = e.clientX - rect.left;
      this.mouse.y = e.clientY - rect.top;
      this.isHovering = true;
    });
    
    this.canvas.addEventListener('mouseleave', () => {
      this.isHovering = false;
      this.mouse.x = -1000;
      this.mouse.y = -1000;
    });
  }
  
  getRandomColor() {
    let sum = 0;
    const r = Math.random() * 100;
    for (let i = 0; i < this.colors.length; i++) {
      sum += this.colors[i].weight;
      if (r <= sum) return this.colors[i].color;
    }
    return this.colors[0].color;
  }
  
  resize() {
    const parent = this.canvas.parentElement;
    this.canvas.width = parent.clientWidth;
    this.canvas.height = parent.clientHeight;
    this.createParticles();
  }
  
  init() {
    this.resize();
  }
  
  createParticles() {
    this.particles = [];
    
    // Determine particle count based on screen width
    let count = 800;
    if (window.innerWidth < 1024) count = 400;
    if (window.innerWidth < 768) count = 200;
    
    const cw = this.canvas.width;
    const ch = this.canvas.height;
    
    const centerX = cw * 0.4; // Slightly offset to the left in the canvas space
    const centerY = ch * 0.5;
    
    for (let i = 0; i < count; i++) {
      // Clustering logic - 60% chance to be near center
      let x, y;
      if (Math.random() < 0.6) {
        // Gaussian-ish distribution for cluster
        const angle = Math.random() * Math.PI * 2;
        const radius = Math.random() * Math.random() * Math.min(cw, ch) * 0.4;
        x = centerX + Math.cos(angle) * radius;
        y = centerY + Math.sin(angle) * radius;
      } else {
        // Uniform distribution for outer drift
        x = Math.random() * cw;
        y = Math.random() * ch;
      }
      
      const size = Math.random() * 4 + 2; // 2-6px
      const isBright = Math.random() < 0.01; // 1% chance to be a bright node
      
      this.particles.push({
        x: x,
        y: y,
        baseX: x,
        baseY: y,
        size: isBright ? size * 1.5 : size,
        shape: this.shapes[Math.floor(Math.random() * this.shapes.length)],
        color: isBright ? '#ffffff' : this.getRandomColor(),
        opacity: isBright ? 1 : Math.random() * 0.7 + 0.3,
        baseOpacity: isBright ? 1 : Math.random() * 0.7 + 0.3,
        speedX: (Math.random() - 0.5) * 0.5,
        speedY: (Math.random() - 0.5) * 0.5,
        pulseSpeed: Math.random() * 0.02 + 0.005,
        pulseAngle: Math.random() * Math.PI * 2,
        isBright: isBright,
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 0.02
      });
    }
  }
  
  drawShape(ctx, p) {
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rotation);
    
    ctx.beginPath();
    const r = p.size / 2;
    
    switch(p.shape) {
      case 'circle':
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        break;
      case 'triangle':
        ctx.moveTo(0, -r);
        ctx.lineTo(r, r);
        ctx.lineTo(-r, r);
        ctx.closePath();
        break;
      case 'square':
        ctx.rect(-r, -r, p.size, p.size);
        break;
      case 'diamond':
        ctx.moveTo(0, -r * 1.5);
        ctx.lineTo(r * 1.5, 0);
        ctx.lineTo(0, r * 1.5);
        ctx.lineTo(-r * 1.5, 0);
        ctx.closePath();
        break;
    }
    
    ctx.fillStyle = p.color;
    ctx.globalAlpha = p.opacity;
    ctx.fill();
    
    ctx.rotate(-p.rotation);
    ctx.translate(-p.x, -p.y);
  }
  
  animate() {
    this.ctx.fillStyle = '#000000';
    this.ctx.globalAlpha = 1;
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    
    const cw = this.canvas.width;
    const ch = this.canvas.height;
    
    for (let i = 0; i < this.particles.length; i++) {
      let p = this.particles[i];
      
      // Movement
      p.x += p.speedX;
      p.y += p.speedY;
      p.rotation += p.rotationSpeed;
      
      // Wrapping
      if (p.x < -10) p.x = cw + 10;
      if (p.x > cw + 10) p.x = -10;
      if (p.y < -10) p.y = ch + 10;
      if (p.y > ch + 10) p.y = -10;
      
      // Pulsing
      p.pulseAngle += p.pulseSpeed;
      if (!p.isBright) {
        p.opacity = p.baseOpacity + Math.sin(p.pulseAngle) * 0.2;
        if (p.opacity < 0.1) p.opacity = 0.1;
        if (p.opacity > 1) p.opacity = 1;
      }
      
      // Mouse interaction
      if (this.isHovering) {
        const dx = p.x - this.mouse.x;
        const dy = p.y - this.mouse.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        
        if (dist < 100) {
          const force = (100 - dist) / 100;
          p.x += dx * force * 0.05;
          p.y += dy * force * 0.05;
        }
      }
      
      // Draw connections
      for (let j = i + 1; j < this.particles.length; j++) {
        let p2 = this.particles[j];
        const dx = p.x - p2.x;
        const dy = p.y - p2.y;
        const distSq = dx * dx + dy * dy;
        
        if (distSq < 3600) { // 60px squared
          const dist = Math.sqrt(distSq);
          this.ctx.beginPath();
          this.ctx.moveTo(p.x, p.y);
          this.ctx.lineTo(p2.x, p2.y);
          
          const opacity = (1 - dist / 60) * 0.15;
          this.ctx.globalAlpha = opacity;
          
          // Use the brighter color
          this.ctx.strokeStyle = p.isBright ? p.color : (p2.isBright ? p2.color : '#ffffff');
          this.ctx.lineWidth = 0.5;
          this.ctx.stroke();
        }
      }
      
      this.drawShape(this.ctx, p);
    }
    
    requestAnimationFrame(() => this.animate());
  }
}

// Function for sparser background particles on other sections
export function initSectionParticles(canvasId) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    let particles = [];
    
    const resize = () => {
        canvas.width = canvas.parentElement.clientWidth;
        canvas.height = canvas.parentElement.clientHeight;
        createParticles();
    };
    
    const createParticles = () => {
        particles = [];
        const count = window.innerWidth > 768 ? 150 : 50;
        
        for (let i = 0; i < count; i++) {
            particles.push({
                x: Math.random() * canvas.width,
                y: Math.random() * canvas.height,
                size: Math.random() * 3 + 1,
                opacity: Math.random() * 0.3 + 0.05,
                speedX: (Math.random() - 0.5) * 0.2,
                speedY: (Math.random() - 0.5) * 0.2
            });
        }
    };
    
    const animate = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        particles.forEach(p => {
            p.x += p.speedX;
            p.y += p.speedY;
            
            if (p.x < 0) p.x = canvas.width;
            if (p.x > canvas.width) p.x = 0;
            if (p.y < 0) p.y = canvas.height;
            if (p.y > canvas.height) p.y = 0;
            
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size / 2, 0, Math.PI * 2);
            ctx.fillStyle = '#ffffff';
            ctx.globalAlpha = p.opacity;
            ctx.fill();
        });
        
        requestAnimationFrame(animate);
    };
    
    window.addEventListener('resize', resize);
    resize();
    animate();
}

// Initialize main hero particle system on load
window.addEventListener('DOMContentLoaded', () => {
    new ParticleSystem('particle-canvas');
});
