/* ==========================================
   PERUN GP — REAL CAR SYSTEM
   Three.js r128
   ========================================== */

const PERUN_CAR_CATALOG = {
    bmw_m5_f90: {
        name: "BMW M5 F90",
        brand: "BMW",
        year: 2022,
        file: "cars/bmw_m5_f90.glb",
        color: 0x171717,
        scale: 1,
        rotation: 0
    },

    mercedes_c63: {
        name: "Mercedes-AMG C63 S",
        brand: "Mercedes-Benz",
        year: 2021,
        file: "cars/mercedes_c63.glb",
        color: 0x202020,
        scale: 1,
        rotation: 0
    },

    audi_rs7: {
        name: "Audi RS7",
        brand: "Audi",
        year: 2022,
        file: "cars/audi_rs7.glb",
        color: 0x303030,
        scale: 1,
        rotation: 0
    },

    nissan_gtr: {
        name: "Nissan GT-R R35",
        brand: "Nissan",
        year: 2021,
        file: "cars/nissan_gtr.glb",
        color: 0x174c91,
        scale: 1,
        rotation: 0
    },

    toyota_supra: {
        name: "Toyota GR Supra",
        brand: "Toyota",
        year: 2023,
        file: "cars/toyota_supra.glb",
        color: 0xff7800,
        scale: 1,
        rotation: 0
    },

    porsche_911: {
        name: "Porsche 911 Turbo S",
        brand: "Porsche",
        year: 2022,
        file: "cars/porsche_911.glb",
        color: 0xb8b8b8,
        scale: 1,
        rotation: 0
    },

    dodge_charger: {
        name: "Dodge Charger",
        brand: "Dodge",
        year: 2022,
        file: "cars/dodge_charger.glb",
        color: 0x9b1515,
        scale: 1,
        rotation: 0
    },

    ford_mustang: {
        name: "Ford Mustang GT",
        brand: "Ford",
        year: 2023,
        file: "cars/ford_mustang.glb",
        color: 0x171717,
        scale: 1,
        rotation: 0
    },

    lamborghini_huracan: {
        name: "Lamborghini Huracan",
        brand: "Lamborghini",
        year: 2022,
        file: "cars/lamborghini_huracan.glb",
        color: 0xffd000,
        scale: 1,
        rotation: 0
    },

    chevrolet_camaro: {
        name: "Chevrolet Camaro SS",
        brand: "Chevrolet",
        year: 2022,
        file: "cars/chevrolet_camaro.glb",
        color: 0x161616,
        scale: 1,
        rotation: 0
    }
};


/* ==========================================
   LOADER
   ========================================== */

let PERUN_GLTF_LOADER = null; // створюється в perunLoaderReady(), коли GLTFLoader завантажено

const PERUN_CAR_CACHE = {};

const PERUN_CAR_LOADING = {};


/* ==========================================
   LOAD CAR MODEL
   ========================================== */

function loadPerunCar(carId, targetScene, options = {}) {

    return new Promise((resolve, reject) => {

        const config = PERUN_CAR_CATALOG[carId];

        if (!config) {
            reject(new Error("Unknown car: " + carId));
            return;
        }

        function addModel(original) {

            const car = original.clone(true);

            const model = car;

            const settings = {
                x: 0,
                y: 0,
                z: 0,
                rotation: config.rotation || 0,
                scale: config.scale || 1,
                ...options
            };

            model.traverse(object => {

                if (!object.isMesh) return;

                object.castShadow = true;
                object.receiveShadow = true;

                if (object.material) {

                    const materials = Array.isArray(object.material)
                        ? object.material
                        : [object.material];

                    materials.forEach(material => {

                        if (!material) return;

                        if (material.isMeshStandardMaterial ||
                            material.isMeshPhysicalMaterial) {

                            material.envMapIntensity = 1.0;

                            material.needsUpdate = true;
                        }

                    });
                }

            });

            // Normalize model dimensions
            const box = new THREE.Box3().setFromObject(model);

            const size = new THREE.Vector3();

            box.getSize(size);

            const maxLength = Math.max(size.x, size.z);

            if (maxLength > 0) {

                const normalization = 4.7 / maxLength;

                model.scale.multiplyScalar(
                    normalization * settings.scale
                );
            }

            // Center model and place wheels on ground
            const centeredBox = new THREE.Box3().setFromObject(model);

            const center = new THREE.Vector3();

            centeredBox.getCenter(center);

            model.position.x -= center.x;
            model.position.z -= center.z;
            model.position.y -= centeredBox.min.y;

            model.rotation.y = settings.rotation;

            model.position.x += settings.x;
            model.position.y += settings.y;
            model.position.z += settings.z;

            model.userData.carId = carId;
            model.userData.carName = config.name;
            model.userData.carBrand = config.brand;

            model.userData.isPerunCar = true;

            targetScene.add(model);

            resolve(model);
        }

        if (PERUN_CAR_CACHE[carId]) {

            addModel(PERUN_CAR_CACHE[carId]);

            return;
        }

        if (PERUN_CAR_LOADING[carId]) {

            PERUN_CAR_LOADING[carId].push({
                resolve,
                reject,
                addModel
            });

            return;
        }

        PERUN_CAR_LOADING[carId] = [];

        PERUN_GLTF_LOADER.load(

            config.file,

            gltf => {

                const original = gltf.scene;

                PERUN_CAR_CACHE[carId] = original;

                addModel(original);

                const waiting = PERUN_CAR_LOADING[carId] || [];

                waiting.forEach(item => {

                    item.addModel(original);

                });

                delete PERUN_CAR_LOADING[carId];

            },

            undefined,

            error => {

                console.error(
                    "[PERUN GP] Car loading error:",
                    config.name,
                    error
                );

                reject(error);

                const waiting = PERUN_CAR_LOADING[carId] || [];

                waiting.forEach(item => {
                    item.reject(error);
                });

                delete PERUN_CAR_LOADING[carId];

            }

        );

    });
}


/* ==========================================
   ADD CAR TO SCENE
   ========================================== */

async function addPerunCarToScene(carId, targetScene, position = {}) {

    try {

        const car = await loadPerunCar(
            carId,
            targetScene,
            position
        );

        console.log(
            "[PERUN GP] Loaded:",
            car.userData.carName
        );

        return car;

    } catch (error) {

        console.error(
            "[PERUN GP] Cannot add car:",
            carId,
            error
        );

        return null;

    }
}


/* ==========================================
   GET CAR INFORMATION
   ========================================== */

function getPerunCarInfo(carId) {

    return PERUN_CAR_CATALOG[carId] || null;

}


/* ==========================================
   GET ALL CARS
   ========================================== */

function getPerunCarList() {

    return Object.keys(PERUN_CAR_CATALOG).map(id => {

        return {
            id,
            ...PERUN_CAR_CATALOG[id]
        };

    });

}


/* ==========================================
   REMOVE CAR
   ========================================== */

function removePerunCar(car) {

    if (!car || !car.parent) return;

    car.parent.remove(car);

}


/* ==========================================
   ЗВ'ЯЗОК ІЗ ГРОЮ
   Модель cars/<id>.glb замінює намальовану машину, якщо її id є у cars/list.json.
   Немає файла чи сталася помилка: лишається звичайна машина гри.
   ========================================== */

// id моделі -> назва машини в CARS
const PERUN_CAR_SLOT = {
    bmw_m5_f90: "BMW M5 F90",
    mercedes_c63: "Mercedes-AMG C63",
    audi_rs7: "Audi RS7",
    nissan_gtr: "Nissan GT-R R35",
    toyota_supra: "Toyota GR Supra",
    porsche_911: "Porsche 911 Turbo",
    dodge_charger: "Dodge Charger",
    ford_mustang: "Ford Mustang GT",
    lamborghini_huracan: "Lamborghini Huracan",
    chevrolet_camaro: "Chevrolet Camaro SS"
};

const PERUN_BY_BR = {}, PERUN_TRIED = {};
let perunLoaderWait = null;

function perunLoaderReady() {
    return perunLoaderWait || (perunLoaderWait = new Promise((ok, bad) => {
        const e = document.createElement("script");
        e.src = "https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/loaders/GLTFLoader.js";
        e.onload = () => { PERUN_GLTF_LOADER = new THREE.GLTFLoader(); ok(); };
        e.onerror = () => bad(new Error("GLTFLoader"));
        document.head.append(e);
    }));
}

// гра сама переводить кольори з sRGB у лінійні, тож кольори моделі готуємо під це один раз
function perunPrepare(root) {
    const done = new Set();
    root.traverse(o => {
        if (!o.isMesh) return;
        for (const m of [].concat(o.material)) {
            if (done.has(m)) continue;
            done.add(m);
            if (m.color) m.color.convertLinearToSRGB();
            if (m.map) { m.map.encoding = THREE.LinearEncoding; m.map.needsUpdate = true; }
        }
    });
}

async function perunFetch(br) {
    const id = PERUN_BY_BR[br];
    if (!id || PERUN_TRIED[id]) return;
    PERUN_TRIED[id] = 1;
    try {
        await perunLoaderReady();
        await loadPerunCar(id, new THREE.Group());
        perunPrepare(PERUN_CAR_CACHE[id]);
        if (!run) { showBuild(); buildMe(); }
    } catch (e) { delete PERUN_TRIED[id]; if (!PERUN_GLTF_LOADER) perunLoaderWait = null; console.warn("[PERUN GP] Модель можна спробувати завантажити повторно:", id, e); toast("Модель " + PERUN_CAR_CATALOG[id].name + " не завантажилась — буде використано вбудовану машину"); }
}

// Кузов із файла гри (вузол perun_body) стає на місце намальованого: фарба, лівреї, колеса, номер і спойлери лишаються робочими
function perunSwapBody(g, root, c) {
    const part = root.getObjectByName("perun_body"), old = g.body.children.find(m => m.isMesh && m.geometry.attributes.pnt);
    if (!old) return;
    if (!root.userData.flat) {
        const pos = [], nor = [], col = [], pnt = [];
        root.updateMatrixWorld(true);
        part.traverse(o => {
            if (!o.isMesh) return;
            const q = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
            q.applyMatrix4(o.matrixWorld);
            const a = q.attributes.position, n = q.attributes.normal, k = o.material.color, pt = o.material.name === "paint" ? 1 : 0;
            for (let i = 0; i < a.count; i++) {
                pos.push(a.getX(i), a.getY(i), a.getZ(i));
                nor.push(n.getX(i), n.getY(i), n.getZ(i));
                col.push(k.r, k.g, k.b);
                pnt.push(pt);
            }
        });
        root.userData.flat = [pos, nor, col, pnt].map(v => new Float32Array(v));
    }
    const [pos, nor, col, pnt] = root.userData.flat, q = new THREE.BufferGeometry(), k = new THREE.Color(c), cc = col.slice();
    for (let i = 0; i < pnt.length; i++) if (pnt[i]) { cc[i * 3] = k.r; cc[i * 3 + 1] = k.g; cc[i * 3 + 2] = k.b; }
    q.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    q.setAttribute("normal", new THREE.BufferAttribute(nor, 3));
    q.setAttribute("color", new THREE.BufferAttribute(cc, 3));
    q.setAttribute("pnt", new THREE.BufferAttribute(pnt, 1));
    old.geometry.dispose();
    old.geometry = q;
    g.userData.glb = true;
}

const perunBaseCar = car;
car = function (c, o = {}) {
    const g = perunBaseCar(c, o), id = PERUN_BY_BR[o.br | 0];
    if (!id || LITE || o.hero === false) return g; // суперники й слабкі пристрої: легша намальована машина
    const root = PERUN_CAR_CACHE[id];
    if (!root) { perunFetch(o.br | 0); return g; }
    if (root.getObjectByName("perun_body")) {
        if (!(o.kit || o.hood || o.exh || o.low)) perunSwapBody(g, root, c);
        return g;
    }
    const keep = [g.body, g.fw, g.rw, g.canopy, g.halo, g.strut, g.head, ...g.w.map(w => w.piv)];
    for (const ch of [...g.children]) if (ch !== g.blob && !keep.includes(ch)) g.remove(ch);
    keep.forEach(k => k.clear());
    loadPerunCar(id, g.canopy); // модель уже в кеші, тож додається одразу
    return g;
};

fetch("cars/list.json", {cache:"no-store"}).then(r => r.ok ? r.json() : []).then(ids => {
    for (const id of ids) {
        const br = CARS.findIndex(q => q.n === PERUN_CAR_SLOT[id]);
        if (br >= 0) PERUN_BY_BR[br] = id;
    }
    if (PERUN_BY_BR[cfg.br]) perunFetch(cfg.br);
}).catch(() => { console.info("[PERUN GP] cars/list.json недоступний: використовуються вбудовані моделі."); });
