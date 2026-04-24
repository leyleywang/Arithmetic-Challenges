const Scene3D = {
    scene: null,
    camera: null,
    renderer: null,
    canvas: null,
    animationId: null,
    isInitialized: false,
    
    particles: [],
    floatingShapes: [],
    backgroundStars: [],
    
    currentSkin: null,

    init: function() {
        if (this.isInitialized) return;
        
        this.canvas = document.getElementById('webgl-canvas');
        if (!this.canvas) {
            console.error('WebGL canvas not found');
            return;
        }
        
        this.scene = new THREE.Scene();
        
        this.camera = new THREE.PerspectiveCamera(
            75,
            window.innerWidth / window.innerHeight,
            0.1,
            1000
        );
        this.camera.position.z = 30;
        
        this.renderer = new THREE.WebGLRenderer({
            canvas: this.canvas,
            antialias: true,
            alpha: true
        });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.setClearColor(0x000000, 0);
        
        this.setupLighting();
        this.createBackground();
        this.createFloatingShapes();
        this.createParticles();
        
        this.currentSkin = Achievements.getCurrentSkinData();
        
        window.addEventListener('resize', () => this.onResize());
        
        this.isInitialized = true;
        this.animate();
    },

    setupLighting: function() {
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
        this.scene.add(ambientLight);
        
        const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
        directionalLight.position.set(10, 10, 5);
        this.scene.add(directionalLight);
        
        const pointLight1 = new THREE.PointLight(0xffd700, 0.5, 50);
        pointLight1.position.set(-10, 10, 10);
        this.scene.add(pointLight1);
        
        const pointLight2 = new THREE.PointLight(0x4ecdc4, 0.5, 50);
        pointLight2.position.set(10, -10, 10);
        this.scene.add(pointLight2);
    },

    createBackground: function() {
        const starGeometry = new THREE.BufferGeometry();
        const starCount = 500;
        const positions = new Float32Array(starCount * 3);
        const colors = new Float32Array(starCount * 3);
        
        for (let i = 0; i < starCount; i++) {
            const i3 = i * 3;
            positions[i3] = (Math.random() - 0.5) * 200;
            positions[i3 + 1] = (Math.random() - 0.5) * 200;
            positions[i3 + 2] = (Math.random() - 0.5) * 200;
            
            const color = new THREE.Color();
            color.setHSL(Math.random() * 0.2 + 0.5, 0.8, 0.6);
            colors[i3] = color.r;
            colors[i3 + 1] = color.g;
            colors[i3 + 2] = color.b;
        }
        
        starGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        starGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        
        const starMaterial = new THREE.PointsMaterial({
            size: 0.3,
            vertexColors: true,
            transparent: true,
            opacity: 0.8
        });
        
        const stars = new THREE.Points(starGeometry, starMaterial);
        this.scene.add(stars);
        this.backgroundStars.push({
            mesh: stars,
            speed: 0.0001
        });
    },

    createFloatingShapes: function() {
        const shapeTypes = ['cube', 'sphere', 'torus', 'octahedron'];
        const colors = [0xffd700, 0x4ecdc4, 0xff6b6b, 0xa855f7];
        
        for (let i = 0; i < 8; i++) {
            const type = Helpers.randomChoice(shapeTypes);
            const color = colors[i % colors.length];
            const shape = this.createShape(type, color);
            
            shape.mesh.position.set(
                (Math.random() - 0.5) * 40,
                (Math.random() - 0.5) * 30,
                (Math.random() - 0.5) * 20 - 10
            );
            
            shape.rotationSpeed = {
                x: (Math.random() - 0.5) * 0.02,
                y: (Math.random() - 0.5) * 0.02,
                z: (Math.random() - 0.5) * 0.01
            };
            
            shape.floatOffset = Math.random() * Math.PI * 2;
            shape.floatSpeed = 0.002 + Math.random() * 0.002;
            shape.floatAmplitude = 0.5 + Math.random() * 0.5;
            shape.originalY = shape.mesh.position.y;
            
            this.scene.add(shape.mesh);
            this.floatingShapes.push(shape);
        }
    },

    createShape: function(type, color) {
        let geometry, mesh;
        
        switch (type) {
            case 'cube':
                geometry = new THREE.BoxGeometry(2, 2, 2);
                break;
            case 'sphere':
                geometry = new THREE.SphereGeometry(1.5, 16, 16);
                break;
            case 'torus':
                geometry = new THREE.TorusGeometry(1.2, 0.4, 8, 16);
                break;
            case 'octahedron':
                geometry = new THREE.OctahedronGeometry(1.5);
                break;
            default:
                geometry = new THREE.BoxGeometry(2, 2, 2);
        }
        
        const material = new THREE.MeshPhongMaterial({
            color: color,
            transparent: true,
            opacity: 0.6,
            shininess: 100,
            specular: 0x444444
        });
        
        mesh = new THREE.Mesh(geometry, material);
        
        const wireframeGeometry = new THREE.EdgesGeometry(geometry);
        const wireframeMaterial = new THREE.LineBasicMaterial({
            color: color,
            transparent: true,
            opacity: 0.8
        });
        const wireframe = new THREE.LineSegments(wireframeGeometry, wireframeMaterial);
        mesh.add(wireframe);
        
        return { mesh: mesh, type: type, color: color };
    },

    createParticles: function() {
        const particleCount = 100;
        
        for (let i = 0; i < particleCount; i++) {
            const geometry = new THREE.SphereGeometry(0.1 + Math.random() * 0.2, 8, 8);
            const material = new THREE.MeshBasicMaterial({
                color: new THREE.Color().setHSL(Math.random() * 0.3 + 0.5, 1, 0.7),
                transparent: true,
                opacity: 0
            });
            
            const particle = new THREE.Mesh(geometry, material);
            particle.visible = false;
            
            this.scene.add(particle);
            this.particles.push({
                mesh: particle,
                velocity: new THREE.Vector3(),
                life: 0,
                maxLife: 0
            });
        }
    },

    spawnParticles: function(position, color, count = 20) {
        const availableParticles = this.particles.filter(p => !p.mesh.visible);
        
        for (let i = 0; i < Math.min(count, availableParticles.length); i++) {
            const particle = availableParticles[i];
            
            particle.mesh.position.copy(position);
            particle.mesh.material.color.set(color);
            particle.mesh.visible = true;
            particle.mesh.material.opacity = 1;
            
            particle.velocity.set(
                (Math.random() - 0.5) * 0.3,
                (Math.random() - 0.5) * 0.3,
                (Math.random() - 0.5) * 0.3
            );
            
            particle.life = 0;
            particle.maxLife = 60 + Math.random() * 30;
        }
    },

    spawnCorrectParticles: function() {
        const position = new THREE.Vector3(0, 5, -10);
        this.spawnParticles(position, 0x4ade80, 30);
        
        this.createNumberEffect('✓', 0x4ade80);
    },

    spawnWrongParticles: function() {
        const position = new THREE.Vector3(0, 5, -10);
        this.spawnParticles(position, 0xf87171, 30);
        
        this.createNumberEffect('✗', 0xf87171);
    },

    createNumberEffect: function(text, color) {
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        canvas.width = 256;
        canvas.height = 256;
        
        context.fillStyle = 'rgba(0, 0, 0, 0)';
        context.fillRect(0, 0, canvas.width, canvas.height);
        
        context.font = 'bold 160px Arial';
        context.textAlign = 'center';
        context.textBaseline = 'middle';
        context.fillStyle = '#' + color.toString(16).padStart(6, '0');
        context.fillText(text, 128, 128);
        
        const texture = new THREE.CanvasTexture(canvas);
        const material = new THREE.SpriteMaterial({
            map: texture,
            transparent: true,
            opacity: 1
        });
        
        const sprite = new THREE.Sprite(material);
        sprite.position.set(0, 0, -5);
        sprite.scale.set(8, 8, 1);
        
        this.scene.add(sprite);
        
        const startTime = Date.now();
        const duration = 1000;
        
        const animateEffect = () => {
            const elapsed = Date.now() - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            sprite.position.y = progress * 10;
            sprite.material.opacity = 1 - progress;
            sprite.scale.set(8 * (1 + progress * 0.5), 8 * (1 + progress * 0.5), 1);
            
            if (progress < 1) {
                requestAnimationFrame(animateEffect);
            } else {
                this.scene.remove(sprite);
                texture.dispose();
                material.dispose();
            }
        };
        
        animateEffect();
    },

    updateSkin: function() {
        this.currentSkin = Achievements.getCurrentSkinData();
        
        this.floatingShapes.forEach((shape, index) => {
            const hue = (index * 0.1 + 0.1) % 1;
            const color = new THREE.Color(this.currentSkin.color);
            const offsetColor = color.clone().offsetHSL(
                (Math.random() - 0.5) * 0.2,
                0,
                0
            );
            
            shape.mesh.material.color.copy(offsetColor);
        });
    },

    animate: function() {
        this.animationId = requestAnimationFrame(() => this.animate());
        
        const time = Date.now();
        
        this.floatingShapes.forEach(shape => {
            shape.mesh.rotation.x += shape.rotationSpeed.x;
            shape.mesh.rotation.y += shape.rotationSpeed.y;
            shape.mesh.rotation.z += shape.rotationSpeed.z;
            
            shape.mesh.position.y = shape.originalY + 
                Math.sin(time * shape.floatSpeed + shape.floatOffset) * shape.floatAmplitude;
        });
        
        this.backgroundStars.forEach(star => {
            star.mesh.rotation.y += star.speed;
        });
        
        this.particles.forEach(particle => {
            if (!particle.mesh.visible) return;
            
            particle.mesh.position.add(particle.velocity);
            particle.life++;
            
            const lifeProgress = particle.life / particle.maxLife;
            particle.mesh.material.opacity = 1 - lifeProgress;
            particle.mesh.scale.setScalar(1 + lifeProgress * 0.5);
            
            if (particle.life >= particle.maxLife) {
                particle.mesh.visible = false;
            }
        });
        
        this.camera.position.x = Math.sin(time * 0.0001) * 2;
        this.camera.position.y = Math.cos(time * 0.0001) * 1;
        this.camera.lookAt(0, 0, 0);
        
        this.renderer.render(this.scene, this.camera);
    },

    onResize: function() {
        if (!this.camera || !this.renderer) return;
        
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
    },

    pause: function() {
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }
    },

    resume: function() {
        this.animate();
    }
};

window.Scene3D = Scene3D;
