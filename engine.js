/**
 * Logika Engine 3D untuk Rhamzi Store
 */

const productData = [
    { id: 1, name: "Oversized Tee Black", price: 185000, color: 0x333333, pos: { x: -5, y: 0, z: 0 } },
    { id: 2, name: "Essential Hoodie Blue", price: 350000, color: 0x3b82f6, pos: { x: -2, y: 1, z: 2 } },
    { id: 3, name: "Harrington Jacket", price: 425000, color: 0x885522, pos: { x: 2, y: 0, z: -1 } },
    { id: 4, name: "Flannel Shirt Red", price: 210000, color: 0xff4444, pos: { x: 5, y: -0.5, z: 1 } }
];

let engineState = {
    scene: null,
    camera: null,
    renderer: null,
    raycaster: new THREE.Raycaster(),
    mouse: new THREE.Vector2(),
    products: []
};

const Engine3D = {
    init() {
        engineState.scene = new THREE.Scene();
        engineState.scene.fog = new THREE.FogExp2(0x050505, 0.1);
        
        engineState.camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
        engineState.camera.position.set(0, 1, 10);
        
        engineState.renderer = new THREE.WebGLRenderer({ antialias: true });
        engineState.renderer.setSize(window.innerWidth, window.innerHeight);
        engineState.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        document.body.appendChild(engineState.renderer.domElement);
        
        this.addLights();
        this.addEnvironment();
        this.loadProducts();
        
        window.addEventListener('mousemove', this.onMouseMove.bind(this));
        window.addEventListener('mousedown', this.onMouseDown.bind(this));
        window.addEventListener('resize', this.onWindowResize.bind(this));
        
        document.getElementById('loader').style.display = 'none';
        this.animate();
    },

    addLights() {
        const ambient = new THREE.AmbientLight(0xffffff, 0.5);
        const point = new THREE.PointLight(0xffffff, 1.2);
        point.position.set(10, 10, 10);
        engineState.scene.add(ambient, point);
    },

    addEnvironment() {
        const grid = new THREE.GridHelper(50, 50, 0x222222, 0x111111);
        grid.position.y = -2;
        engineState.scene.add(grid);
    },

    loadProducts() {
        productData.forEach(data => {
            const group = new THREE.Group();
            group.position.set(data.pos.x, data.pos.y, data.pos.z);
            group.userData = data;
            
            const mesh = new THREE.Mesh(
                new THREE.BoxGeometry(1.2, 1.8, 0.4),
                new THREE.MeshPhongMaterial({ 
                    color: data.color, 
                    shininess: 100, 
                    emissive: data.color, 
                    emissiveIntensity: 0.2 
                })
            );
            group.add(mesh);
            
            const ring = new THREE.Mesh(
                new THREE.TorusGeometry(1, 0.01, 16, 100),
                new THREE.MeshBasicMaterial({ color: data.color, transparent: true, opacity: 0.5 })
            );
            ring.rotation.x = Math.PI / 2; ring.position.y = -1.2;
            group.add(ring);
            
            engineState.scene.add(group);
            engineState.products.push(group);
        });
    },

    onMouseMove(event) {
        engineState.mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
        engineState.mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
    },

    onMouseDown(event) {
        const isUI = event.target.closest('#contact-menu') || 
                     event.target.closest('#cart-sidebar') || 
                     event.target.closest('#login-modal') || 
                     event.target.closest('header');
        if (isUI) return;

        engineState.raycaster.setFromCamera(engineState.mouse, engineState.camera);
        const intersects = engineState.raycaster.intersectObjects(engineState.products, true);
        
        if (intersects.length > 0) {
            let obj = intersects[0].object;
            while(obj.parent && !obj.userData.id) { obj = obj.parent; }
            UI.selectProduct(obj.userData);
        } else {
            UI.deselectProduct();
        }
    },

    onWindowResize() {
        engineState.camera.aspect = window.innerWidth / window.innerHeight;
        engineState.camera.updateProjectionMatrix();
        engineState.renderer.setSize(window.innerWidth, window.innerHeight);
    },

    animate() {
        requestAnimationFrame(Engine3D.animate);
        const time = Date.now() * 0.001;
        
        engineState.products.forEach((group, i) => {
            group.rotation.y += 0.005;
            group.position.y += Math.sin(time + i) * 0.002;
            
            const isSelected = window.selectedProductId === group.userData.id;
            const targetScale = isSelected ? 1.1 : 1;
            group.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.1);
        });
        
        engineState.camera.position.x += (engineState.mouse.x * 2 - engineState.camera.position.x) * 0.05;
        engineState.camera.lookAt(0, 0, 0);
        
        engineState.renderer.render(engineState.scene, engineState.camera);
    }
};

window.onload = () => Engine3D.init();