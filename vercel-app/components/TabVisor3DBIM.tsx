"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  Box,
  Building2,
  CheckCircle2,
  Crosshair,
  DollarSign,
  DoorOpen,
  Eye,
  FolderOpen,
  Home,
  Layers,
  Lightbulb,
  Loader2,
  Package,
  Palette,
  Radio,
  ScanSearch,
  Search,
  ShieldCheck,
  Sparkles,
  Trash2,
  Wallet,
  Zap,
} from "lucide-react";
import { normalizarTexto } from "../lib/calcClient";
import { buildShowcaseIfcModel, DEMO_SHOWCASE_PROJECT_ID } from "../lib/demoData";
import {
  deleteIfcFromIndexedDb,
  ElementMatchResult,
  loadIfcFromIndexedDb,
  matchIfcElementsToProject,
  ParsedIfcModel,
  parseIfcFileBuffer,
  saveIfcToIndexedDb,
} from "../lib/ifcEngine";
import { useAppPreferences } from "../lib/i18n";
import { BITACORA_APP_URL } from "../lib/projects";
import {
  CASA_MENDOZA_ROOM_ORDER,
  RESIDENTIAL_PROTO_ROOM_ORDER,
  getInitialRoomItemsForProject,
  resolveUnitPriceForRoomItem,
} from "../lib/revitRooms";
import { ConsolidationResult, LiquidationParams, ProjectConfig, TabKey } from "../lib/types";
import {
  localizeActivity,
  localizeBitacoraObservacion,
  localizeMaterialName,
  localizeRoomName,
  localizeTerm,
} from "../lib/units";

interface TabVisor3DBIMProps {
  proyecto: ProjectConfig;
  data: ConsolidationResult;
  params: LiquidationParams;
  onNavigateTab: (tab: TabKey) => void;
  isDemo?: boolean;
}

type ViewerMode = "semaforo" | "foco" | "caja3d" | "original";
type InspectorTab = "actividades" | "habitaciones" | "elemento";
type XrayMode = "xray" | "skeleton" | "off";
type NormFilter = "dual" | "co" | "us";

const STRUCTURAL_IFC_TYPES = new Set(["IFCFOOTING", "IFCCOLUMN", "IFCBEAM", "IFCSLAB", "IFCSTAIR"]);

interface MeshRenderEntry {
  mesh: THREE.Mesh;
  originalColor: THREE.Color;
  originalOpacity: number;
  isRebar: boolean;
  isStructural: boolean;
}

function formatLocalizedActivityTag(raw: string, lang: "es" | "en"): string {
  const m = /^(\[[^\]]+\]\s*)(.*)$/.exec(raw || "");
  if (m) return `${m[1]}${localizeActivity(m[2], lang)}`;
  return localizeActivity(localizeBitacoraObservacion(raw || "", lang), lang);
}

function disposeModelGeometries(model: ParsedIfcModel | null) {
  if (!model) return;
  for (const el of model.elements) {
    for (const part of el.parts) {
      part.geometry.dispose();
    }
  }
}

function fitCameraToBox(
  box: THREE.Box3,
  camera: THREE.PerspectiveCamera,
  controls: OrbitControls,
  direction: THREE.Vector3 = new THREE.Vector3(1.15, 0.85, 1.15)
) {
  if (box.isEmpty()) return;
  const center = new THREE.Vector3();
  const size = new THREE.Vector3();
  box.getCenter(center);
  box.getSize(size);

  const maxDim = Math.max(size.x, size.y, size.z, 1);
  const fovRad = THREE.MathUtils.degToRad(camera.fov);
  const dist = (maxDim / (2 * Math.tan(fovRad / 2))) * 1.45;
  const dirNorm = direction.clone().normalize();

  camera.position.copy(center).addScaledVector(dirNorm, dist);
  camera.near = Math.max(0.05, dist / 200);
  camera.far = Math.max(500, dist * 20);
  camera.updateProjectionMatrix();
  controls.target.copy(center);
  controls.update();
}

export default function TabVisor3DBIM({
  proyecto,
  data,
  params,
  onNavigateTab,
  isDemo = false,
}: TabVisor3DBIMProps) {
  const { lang, currency, unitSystem, rates, formatMoney, formatQty, unitLabel } =
    useAppPreferences();
  const isEn = lang === "en";
  const fxRate = rates[currency] ?? 1;
  const moneyDecimals = currency === "COP" ? 0 : 2;

  const containerRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const modelGroupRef = useRef<THREE.Group | null>(null);
  const gridRef = useRef<THREE.GridHelper | null>(null);
  const clipPlaneRef = useRef<THREE.Plane>(new THREE.Plane(new THREE.Vector3(0, -1, 0), 100));

  const meshMapRef = useRef<Map<number, MeshRenderEntry[]>>(new Map());
  const highlightedIdsRef = useRef<Set<number>>(new Set());
  const rebarPickPriorityRef = useRef<boolean>(false);
  const lastProjectIdRef = useRef<string | null>(null);
  const lastFittedSigRef = useRef<string>("");

  const [parsedModel, setParsedModel] = useState<ParsedIfcModel | null>(null);
  const [loadingIfc, setLoadingIfc] = useState<boolean>(false);
  const [ifcError, setIfcError] = useState<string | null>(null);
  const [isDragOver, setIsDragOver] = useState<boolean>(false);

  const [viewerMode, setViewerMode] = useState<ViewerMode>("semaforo");
  const [inspectorTab, setInspectorTab] = useState<InspectorTab>("actividades");
  const [selectedBudgetItem, setSelectedBudgetItem] = useState<string | null>(null);
  const [selectedRoom, setSelectedRoom] = useState<string | null>(null);
  const [selectedExpressId, setSelectedExpressId] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [showRebar, setShowRebar] = useState<boolean>(true);
  const [xrayMode, setXrayMode] = useState<XrayMode>("xray");
  const [normFilter, setNormFilter] = useState<NormFilter>("dual");

  // Quick 3D cashflow simulator stored in COP
  const [cashBudget, setCashBudget] = useState<number>(3_000_000);
  const [cashRoomIds, setCashRoomIds] = useState<Record<string, boolean>>({});

  // Section Cut Z plane
  const [clipEnabled, setClipEnabled] = useState<boolean>(false);
  const [clipHeight, setClipHeight] = useState<number>(3.0);

  // Load cached IFC model (or rebuild localized OpenBIM demo showcase on language toggle)
  useEffect(() => {
    let cancelled = false;
    if (lastProjectIdRef.current !== proyecto.id) {
      setSelectedBudgetItem(null);
      setSelectedRoom(null);
      setSelectedExpressId(null);
      setIfcError(null);
      lastProjectIdRef.current = proyecto.id;
    }

    const loadCached = async () => {
      setLoadingIfc(true);
      try {
        const cached = await loadIfcFromIndexedDb(proyecto.id);
        if (cancelled) return;
        if (!cached) {
          if (proyecto.id === DEMO_SHOWCASE_PROJECT_ID || isDemo) {
            const showcase = buildShowcaseIfcModel(proyecto.nombre, lang);
            setParsedModel((prev) => {
              disposeModelGeometries(prev);
              return showcase;
            });
            return;
          }
          setParsedModel((prev) => {
            disposeModelGeometries(prev);
            return null;
          });
          return;
        }
        const model = await parseIfcFileBuffer(cached.buffer, cached.filename);
        if (cancelled) {
          disposeModelGeometries(model);
          return;
        }
        setParsedModel((prev) => {
          disposeModelGeometries(prev);
          return model;
        });
      } catch (err) {
        if (!cancelled) {
          setIfcError(err instanceof Error ? err.message : String(err));
        }
      } finally {
        if (!cancelled) setLoadingIfc(false);
      }
    };

    loadCached();
    return () => {
      cancelled = true;
    };
  }, [proyecto.id, proyecto.nombre, isDemo, lang]);

  const handleLoadShowcaseModel = useCallback(() => {
    setIfcError(null);
    setLoadingIfc(true);
    try {
      const showcase = buildShowcaseIfcModel(proyecto.nombre, lang);
      lastFittedSigRef.current = "";
      setParsedModel((prev) => {
        disposeModelGeometries(prev);
        return showcase;
      });
    } finally {
      setLoadingIfc(false);
    }
  }, [proyecto.nombre, lang]);

  const matchMap = useMemo(() => {
    if (!parsedModel) return new Map<number, ElementMatchResult>();
    return matchIfcElementsToProject(parsedModel.elements, proyecto, data);
  }, [parsedModel, proyecto, data]);

  const roomItems = useMemo(() => getInitialRoomItemsForProject(proyecto), [proyecto]);
  const aiuFactor = 1 + (params.pct_a + params.pct_i + params.pct_u) / 100;

  const groupedRooms = useMemo(() => {
    const map = new Map<string, { room: string; items: typeof roomItems; totalAiu: number }>();
    for (const it of roomItems) {
      const pu = resolveUnitPriceForRoomItem(it, proyecto.ppto_base);
      const val = it.quantity * pu * aiuFactor;
      const entry = map.get(it.room) || { room: it.room, items: [], totalAiu: 0 };
      entry.items.push(it);
      entry.totalAiu += val;
      map.set(it.room, entry);
    }
    const roomOrder =
      proyecto.id === "casa_mendoza"
        ? CASA_MENDOZA_ROOM_ORDER
        : RESIDENTIAL_PROTO_ROOM_ORDER;
    return Array.from(map.values()).sort((a, b) => {
      const ia = roomOrder.indexOf(a.room);
      const ib = roomOrder.indexOf(b.room);
      return (ia >= 0 ? ia : 999) - (ib >= 0 ? ib : 999);
    });
  }, [roomItems, proyecto.id, proyecto.ppto_base, aiuFactor]);

  const countByBudgetItem = useMemo(() => {
    const counts = new Map<string, number>();
    matchMap.forEach((m) => {
      if (m.matchedBudgetItem) {
        counts.set(m.matchedBudgetItem, (counts.get(m.matchedBudgetItem) || 0) + 1);
      }
    });
    return counts;
  }, [matchMap]);

  const latestBitacoraEntry = useMemo(() => {
    for (const row of data.obra_activa || []) {
      const n = normalizarTexto(row.actividad);
      if (!n || n.includes("bim_takeoff") || n.includes("takeoff")) continue;
      return row;
    }
    return null;
  }, [data.obra_activa]);

  const { activeHighlightIds, statsSemaforo } = useMemo(() => {
    const hl = new Set<number>();
    let done = 0;
    let partial = 0;
    let pending = 0;
    let unmapped = 0;

    if (!parsedModel) {
      return { activeHighlightIds: hl, statsSemaforo: { done, partial, pending, unmapped } };
    }

    const qNorm = normalizarTexto(searchQuery);
    const activeCashRoomNames = new Set<string>();
    for (const it of roomItems) {
      if (cashRoomIds[it.id]) activeCashRoomNames.add(normalizarTexto(it.room));
    }

    for (const el of parsedModel.elements) {
      const match = matchMap.get(el.meta.expressID);
      const status = match?.status || "unmapped";
      if (status === "done") done++;
      else if (status === "partial") partial++;
      else if (status === "pending") pending++;
      else unmapped++;

      if (qNorm && el.meta.searchTextNorm.includes(qNorm)) {
        hl.add(el.expressID);
        continue;
      }

      if (viewerMode === "caja3d" && activeCashRoomNames.size > 0) {
        if (
          (match?.matchedRoom && activeCashRoomNames.has(normalizarTexto(match.matchedRoom))) ||
          Array.from(activeCashRoomNames).some((rn) => el.meta.searchTextNorm.includes(rn))
        ) {
          hl.add(el.expressID);
        }
      } else if (selectedBudgetItem && match?.matchedBudgetItem === selectedBudgetItem) {
        hl.add(el.expressID);
      } else if (selectedRoom) {
        const rNorm = normalizarTexto(selectedRoom);
        if (
          (match?.matchedRoom && normalizarTexto(match.matchedRoom) === rNorm) ||
          el.meta.searchTextNorm.includes(rNorm)
        ) {
          hl.add(el.expressID);
        }
      }
    }

    return {
      activeHighlightIds: hl,
      statsSemaforo: { done, partial, pending, unmapped },
    };
  }, [
    parsedModel,
    matchMap,
    viewerMode,
    selectedBudgetItem,
    selectedRoom,
    searchQuery,
    roomItems,
    cashRoomIds,
  ]);

  const rebarSummary = useMemo(() => {
    if (!parsedModel) {
      return { hasRebar: false, totalKg: 0, count: 0, footings: 0, pedestals: 0, columns: 0, beams: 0, slabs: 0, stairs: 0 };
    }
    let hasRebar = false;
    let totalKg = 0;
    let count = 0;
    let footings = 0;
    let pedestals = 0;
    let columns = 0;
    let beams = 0;
    let slabs = 0;
    let stairs = 0;

    for (const el of parsedModel.elements) {
      if (el.parts.some((p) => p.isRebar)) hasRebar = true;
      const spec = el.meta.rebarSpec;
      if (!spec) continue;
      count++;
      totalKg += spec.estimatedSteelKg;
      if (spec.elementCategory === "footing") footings++;
      else if (spec.elementCategory === "pedestal") pedestals++;
      else if (spec.elementCategory === "column") columns++;
      else if (
        spec.elementCategory === "grade_beam" ||
        spec.elementCategory === "beam" ||
        spec.elementCategory === "rafter"
      )
        beams++;
      else if (spec.elementCategory === "slab") slabs++;
      else if (spec.elementCategory === "stair") stairs++;
    }
    return { hasRebar, totalKg, count, footings, pedestals, columns, beams, slabs, stairs };
  }, [parsedModel]);

  useEffect(() => {
    rebarPickPriorityRef.current = rebarSummary.hasRebar && xrayMode !== "off";
  }, [rebarSummary.hasRebar, xrayMode]);

  useEffect(() => {
    highlightedIdsRef.current = activeHighlightIds;
  }, [activeHighlightIds]);

  const handleLoadIfcFile = async (file: File) => {
    setLoadingIfc(true);
    setIfcError(null);
    try {
      const buffer = await file.arrayBuffer();
      const model = await parseIfcFileBuffer(buffer, file.name);
      await saveIfcToIndexedDb({
        projectId: proyecto.id,
        filename: file.name,
        sizeBytes: file.size,
        uploadedAt: new Date().toISOString(),
        buffer,
      });
      lastFittedSigRef.current = "";
      setParsedModel((prev) => {
        disposeModelGeometries(prev);
        return model;
      });
      setSelectedBudgetItem(null);
      setSelectedRoom(null);
      setSelectedExpressId(null);
    } catch (err) {
      setIfcError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoadingIfc(false);
    }
  };

  const handleClearIfcModel = async () => {
    await deleteIfcFromIndexedDb(proyecto.id);
    lastFittedSigRef.current = "";
    setParsedModel((prev) => {
      disposeModelGeometries(prev);
      return null;
    });
    setSelectedBudgetItem(null);
    setSelectedRoom(null);
    setSelectedExpressId(null);
  };

  const focusOnExpressIds = useCallback((ids: Set<number>) => {
    const cam = cameraRef.current;
    const ctrl = controlsRef.current;
    if (!cam || !ctrl || ids.size === 0) return;

    const focusBox = new THREE.Box3();
    ids.forEach((id) => {
      const entries = meshMapRef.current.get(id);
      if (!entries) return;
      for (const e of entries) {
        if (!e.mesh.geometry.boundingBox) e.mesh.geometry.computeBoundingBox();
        if (e.mesh.geometry.boundingBox) focusBox.union(e.mesh.geometry.boundingBox);
      }
    });
    if (!focusBox.isEmpty()) {
      fitCameraToBox(focusBox, cam, ctrl);
    }
  }, []);

  // Init Three.js WebGL scene
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0a0a0a);

    const width = container.clientWidth || 720;
    const height = container.clientHeight || 480;
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.set(12, 9, 12);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.localClippingEnabled = true;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;

    const hemi = new THREE.HemisphereLight(0xfafafa, 0x18181b, 1.05);
    scene.add(hemi);
    const dir1 = new THREE.DirectionalLight(0xffffff, 1.15);
    dir1.position.set(18, 28, 16);
    scene.add(dir1);
    const dir2 = new THREE.DirectionalLight(0xa1a1aa, 0.55);
    dir2.position.set(-16, 12, -14);
    scene.add(dir2);

    const grid = new THREE.GridHelper(36, 36, 0x1f2e28, 0x18181b);
    scene.add(grid);

    const modelGroup = new THREE.Group();
    scene.add(modelGroup);

    sceneRef.current = scene;
    cameraRef.current = camera;
    rendererRef.current = renderer;
    controlsRef.current = controls;
    modelGroupRef.current = modelGroup;
    gridRef.current = grid;

    const raycaster = new THREE.Raycaster();
    const pointerDownPos = { x: 0, y: 0 };
    const onPointerDown = (ev: PointerEvent) => {
      pointerDownPos.x = ev.clientX;
      pointerDownPos.y = ev.clientY;
    };
    const onPointerUp = (ev: PointerEvent) => {
      const moveDist = Math.hypot(ev.clientX - pointerDownPos.x, ev.clientY - pointerDownPos.y);
      if (moveDist > 6 || !modelGroupRef.current) return;

      const rect = renderer.domElement.getBoundingClientRect();
      const ndc = new THREE.Vector2(
        ((ev.clientX - rect.left) / rect.width) * 2 - 1,
        -((ev.clientY - rect.top) / rect.height) * 2 + 1
      );
      raycaster.setFromCamera(ndc, camera);
      const hits = raycaster
        .intersectObjects(modelGroupRef.current.children, false)
        .filter((h) => h.object.visible);
      if (hits.length > 0) {
        const picked = rebarPickPriorityRef.current
          ? hits.find((h) => h.object.userData?.isRebar) ||
            hits.find((h) => h.object.userData?.isStructural) ||
            hits[0]
          : hits[0];
        const eid = Number(picked.object.userData?.expressID);
        if (eid) {
          setSelectedExpressId(eid);
          setInspectorTab("elemento");
        }
      } else {
        setSelectedExpressId(null);
      }
    };

    renderer.domElement.addEventListener("pointerdown", onPointerDown);
    renderer.domElement.addEventListener("pointerup", onPointerUp);

    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = entry.contentRect.width;
        const h = entry.contentRect.height;
        if (w > 0 && h > 0) {
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          renderer.setSize(w, h);
        }
      }
    });
    ro.observe(container);

    let rafId = 0;
    const clock = new THREE.Clock();
    const animate = () => {
      rafId = window.requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      const pulse = 0.25 + 0.22 * (0.5 + 0.5 * Math.sin(t * 4.2));

      highlightedIdsRef.current.forEach((id) => {
        const entries = meshMapRef.current.get(id);
        if (!entries) return;
        for (const e of entries) {
          const mat = e.mesh.material as THREE.MeshStandardMaterial;
          if (mat && mat.emissiveIntensity !== undefined) {
            mat.emissiveIntensity = pulse;
          }
        }
      });

      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    const onContextLost = (e: Event) => {
      e.preventDefault();
    };
    renderer.domElement.addEventListener("webglcontextlost", onContextLost, false);

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      renderer.domElement.removeEventListener("webglcontextlost", onContextLost);
      renderer.domElement.removeEventListener("pointerdown", onPointerDown);
      renderer.domElement.removeEventListener("pointerup", onPointerUp);
      controls.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    };
  }, []);

  // Rebuild meshes when parsed IFC model changes
  useEffect(() => {
    const group = modelGroupRef.current;
    const cam = cameraRef.current;
    const ctrl = controlsRef.current;
    const grid = gridRef.current;
    if (!group || !cam || !ctrl) return;

    while (group.children.length > 0) {
      const child = group.children[0] as THREE.Mesh;
      group.remove(child);
      const m = child.material as THREE.Material;
      if (m && typeof m.dispose === "function") m.dispose();
    }
    meshMapRef.current.clear();

    if (!parsedModel) return;

    for (const el of parsedModel.elements) {
      const entries: MeshRenderEntry[] = [];
      const isStructural = STRUCTURAL_IFC_TYPES.has(el.meta.ifcType);
      for (const part of el.parts) {
        const isRebar = Boolean(part.isRebar);
        const mat = new THREE.MeshStandardMaterial({
          color: part.originalColor.clone(),
          roughness: isRebar ? 0.3 : 0.55,
          metalness: isRebar ? 0.62 : 0.12,
          emissive: isRebar ? part.originalColor.clone() : new THREE.Color(0x000000),
          emissiveIntensity: isRebar ? 0.22 : 0,
          side: THREE.DoubleSide,
          transparent: !isRebar && part.originalOpacity < 0.99,
          opacity: isRebar ? 1 : part.originalOpacity,
        });
        const mesh = new THREE.Mesh(part.geometry, mat);
        mesh.renderOrder = isRebar ? 1 : 0;
        mesh.userData = { expressID: el.expressID, isRebar, isStructural };
        group.add(mesh);
        entries.push({
          mesh,
          originalColor: part.originalColor.clone(),
          originalOpacity: part.originalOpacity,
          isRebar,
          isStructural,
        });
      }
      meshMapRef.current.set(el.expressID, entries);
    }

    const sig = `${proyecto.id}::${parsedModel.filename}`;
    if (!parsedModel.boundingBox.isEmpty() && lastFittedSigRef.current !== sig) {
      lastFittedSigRef.current = sig;
      if (grid) {
        grid.position.y = parsedModel.boundingBox.min.y - 0.02;
      }
      setClipHeight(Number((parsedModel.boundingBox.max.y + 0.05).toFixed(2)));
      fitCameraToBox(parsedModel.boundingBox, cam, ctrl);
    }
  }, [parsedModel, proyecto.id]);

  // Reactive materials, X-Ray transparency, rebar visibility & section clipping
  useEffect(() => {
    if (!parsedModel) return;
    clipPlaneRef.current.constant = clipHeight;
    const hasFilterFocus = activeHighlightIds.size > 0;
    const effectiveXray: XrayMode = rebarSummary.hasRebar ? xrayMode : "off";
    const xrayActive = effectiveXray !== "off";

    for (const el of parsedModel.elements) {
      const entries = meshMapRef.current.get(el.expressID);
      if (!entries) continue;

      const match = matchMap.get(el.expressID);
      const isSelected = selectedExpressId === el.expressID;
      const isHighlighted = activeHighlightIds.has(el.expressID);

      for (const { mesh, originalColor, originalOpacity, isRebar, isStructural } of entries) {
        const mat = mesh.material as THREE.MeshStandardMaterial;
        mat.clippingPlanes = clipEnabled ? [clipPlaneRef.current] : [];

        if (isRebar) {
          mesh.visible = showRebar;
          if (!mesh.visible) continue;
          mesh.renderOrder = 1;
          mat.color.copy(originalColor);
          if (isSelected) {
            mat.emissive.copy(originalColor);
            mat.emissiveIntensity = 0.55;
            mat.transparent = false;
            mat.opacity = 1;
            mat.depthWrite = true;
          } else if (hasFilterFocus) {
            if (isHighlighted) {
              mat.emissive.copy(originalColor);
              mat.emissiveIntensity = 0.35;
              mat.transparent = false;
              mat.opacity = 1;
              mat.depthWrite = true;
            } else {
              mat.emissive.setHex(0x000000);
              mat.emissiveIntensity = 0;
              mat.transparent = true;
              mat.opacity = 0.12;
              mat.depthWrite = false;
            }
          } else {
            mat.emissive.copy(originalColor);
            mat.emissiveIntensity = 0.22;
            mat.transparent = false;
            mat.opacity = 1;
            mat.depthWrite = true;
          }
          mat.needsUpdate = true;
          continue;
        }

        if (effectiveXray === "skeleton" && !isStructural) {
          mesh.visible = false;
          continue;
        }
        mesh.visible = true;

        if (isSelected) {
          mat.color.setHex(0x38bdf8);
          mat.emissive.setHex(0x0284c7);
          if (xrayActive && showRebar && isStructural) {
            mat.emissiveIntensity = 0.25;
            mat.transparent = true;
            mat.opacity = 0.28;
            mat.depthWrite = false;
            mesh.renderOrder = 2;
          } else {
            mat.emissiveIntensity = 0.45;
            mat.transparent = false;
            mat.opacity = 1;
            mat.depthWrite = true;
            mesh.renderOrder = 0;
          }
        } else if (hasFilterFocus) {
          if (isHighlighted) {
            if (match?.status === "done") {
              mat.color.setHex(0x10b981);
              mat.emissive.setHex(0x059669);
            } else if (viewerMode === "caja3d") {
              mat.color.setHex(0x2dd4bf);
              mat.emissive.setHex(0x0d9488);
            } else {
              mat.color.setHex(0xf59e0b);
              mat.emissive.setHex(0xd97706);
            }
            if (xrayActive && showRebar && isStructural) {
              mat.emissiveIntensity = 0.22;
              mat.transparent = true;
              mat.opacity = 0.28;
              mat.depthWrite = false;
              mesh.renderOrder = 2;
            } else {
              mat.emissiveIntensity = 0.35;
              mat.transparent = false;
              mat.opacity = 1;
              mat.depthWrite = true;
              mesh.renderOrder = 0;
            }
          } else {
            mat.color.setHex(0x475569);
            mat.emissive.setHex(0x000000);
            mat.emissiveIntensity = 0;
            mat.transparent = true;
            mat.opacity = 0.1;
            mat.depthWrite = false;
            mesh.renderOrder = 3;
          }
        } else if (viewerMode === "original") {
          mat.color.copy(originalColor);
          mat.emissive.setHex(0x000000);
          mat.emissiveIntensity = 0;
          if (xrayActive) {
            mat.transparent = true;
            mat.opacity = isStructural ? 0.24 : 0.13;
            mat.depthWrite = false;
            mesh.renderOrder = isStructural ? 2 : 3;
          } else {
            mat.transparent = originalOpacity < 0.99;
            mat.opacity = originalOpacity;
            mat.depthWrite = originalOpacity >= 0.99;
            mesh.renderOrder = 0;
          }
        } else {
          if (match?.status === "done") {
            mat.color.setHex(0x10b981);
            mat.emissive.setHex(0x047857);
            mat.emissiveIntensity = xrayActive ? 0.12 : 0.18;
          } else if (match?.status === "partial") {
            mat.color.setHex(0xf59e0b);
            mat.emissive.setHex(0xb45309);
            mat.emissiveIntensity = xrayActive ? 0.12 : 0.18;
          } else if (match?.status === "pending") {
            mat.color.setHex(0xcbd5e1);
            mat.emissive.setHex(0x000000);
            mat.emissiveIntensity = 0;
          } else {
            mat.color.copy(originalColor);
            mat.emissive.setHex(0x000000);
            mat.emissiveIntensity = 0;
          }

          if (xrayActive) {
            mat.transparent = true;
            mat.opacity = isStructural ? 0.26 : 0.12;
            mat.depthWrite = false;
            mesh.renderOrder = isStructural ? 2 : 3;
          } else if (match?.status === "done" || match?.status === "partial") {
            mat.transparent = false;
            mat.opacity = 1;
            mat.depthWrite = true;
            mesh.renderOrder = 0;
          } else if (match?.status === "pending") {
            mat.transparent = true;
            mat.opacity = 0.42;
            mat.depthWrite = true;
            mesh.renderOrder = 0;
          } else {
            mat.transparent = true;
            mat.opacity = Math.min(originalOpacity, 0.35);
            mat.depthWrite = false;
            mesh.renderOrder = 0;
          }
        }
        mat.needsUpdate = true;
      }
    }
  }, [
    parsedModel,
    matchMap,
    viewerMode,
    activeHighlightIds,
    selectedExpressId,
    clipEnabled,
    clipHeight,
    showRebar,
    xrayMode,
    rebarSummary.hasRebar,
  ]);

  const handleSelectBudgetActivity = (itemCode: string) => {
    const next = selectedBudgetItem === itemCode ? null : itemCode;
    setSelectedBudgetItem(next);
    setSelectedRoom(null);
    if (next) {
      setViewerMode("foco");
      const ids = new Set<number>();
      matchMap.forEach((m, eid) => {
        if (m.matchedBudgetItem === next) ids.add(eid);
      });
      if (ids.size > 0) focusOnExpressIds(ids);
    } else {
      setViewerMode("semaforo");
    }
  };

  const handleSelectRoom = (roomName: string) => {
    const next = selectedRoom === roomName ? null : roomName;
    setSelectedRoom(next);
    setSelectedBudgetItem(null);
    if (next && parsedModel) {
      setViewerMode("foco");
      const rNorm = normalizarTexto(next);
      const ids = new Set<number>();
      for (const el of parsedModel.elements) {
        const m = matchMap.get(el.expressID);
        if ((m?.matchedRoom && normalizarTexto(m.matchedRoom) === rNorm) || el.meta.searchTextNorm.includes(rNorm)) {
          ids.add(el.expressID);
        }
      }
      if (ids.size > 0) focusOnExpressIds(ids);
    } else {
      setViewerMode("semaforo");
    }
  };

  const handleIluminarUltimoAvance = () => {
    if (!latestBitacoraEntry || !parsedModel) return;
    const actNorm = normalizarTexto(latestBitacoraEntry.actividad);

    for (const grp of groupedRooms) {
      const rNorm = normalizarTexto(grp.room);
      if (actNorm.includes(`[${rNorm}]`) || actNorm.includes(rNorm)) {
        handleSelectRoom(grp.room);
        setInspectorTab("habitaciones");
        return;
      }
    }

    for (const row of proyecto.ppto_base) {
      const keys = row.match_keys || [];
      if (keys.some((k) => actNorm.includes(normalizarTexto(k)))) {
        handleSelectBudgetActivity(row.Item);
        setInspectorTab("actividades");
        return;
      }
    }
  };

  const handleAutoSugerirCaja3D = () => {
    let acc = 0;
    const next: Record<string, boolean> = {};
    for (const grp of groupedRooms) {
      if (grp.totalAiu > 0 && acc + grp.totalAiu <= cashBudget) {
        for (const it of grp.items) next[it.id] = true;
        acc += grp.totalAiu;
      }
    }
    setCashRoomIds(next);
    setViewerMode("caja3d");
    setSelectedBudgetItem(null);
    setSelectedRoom(null);
  };

  const selectedElement = useMemo(() => {
    if (!parsedModel || selectedExpressId === null) return null;
    return parsedModel.elements.find((e) => e.expressID === selectedExpressId) || null;
  }, [parsedModel, selectedExpressId]);

  const selectedElementMatch = useMemo(() => {
    if (selectedExpressId === null) return null;
    return matchMap.get(selectedExpressId) || null;
  }, [matchMap, selectedExpressId]);

  const setCameraPreset = (preset: "iso" | "top" | "front" | "side") => {
    if (!parsedModel || !cameraRef.current || !controlsRef.current) return;
    const dirs: Record<typeof preset, THREE.Vector3> = {
      iso: new THREE.Vector3(1.15, 0.85, 1.15),
      top: new THREE.Vector3(0.01, 1.8, 0.01),
      front: new THREE.Vector3(0, 0.25, 1.5),
      side: new THREE.Vector3(1.5, 0.25, 0),
    };
    fitCameraToBox(parsedModel.boundingBox, cameraRef.current, controlsRef.current, dirs[preset]);
  };

  const clipBounds = useMemo(() => {
    if (!parsedModel || parsedModel.boundingBox.isEmpty()) return { min: 0, max: 5 };
    return {
      min: Number((parsedModel.boundingBox.min.y + 0.1).toFixed(2)),
      max: Number((parsedModel.boundingBox.max.y + 0.1).toFixed(2)),
    };
  }, [parsedModel]);

  const clipDisplayLabel =
    unitSystem === "imperial"
      ? `${(clipHeight * 3.28084).toFixed(1)} ft`
      : `${clipHeight.toFixed(2)} m`;
  const displayCashInput = Math.round(cashBudget / fxRate);

  return (
    <div className="space-y-4">
      {/* Header & IFC Controls */}
      <div className="bento-card flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold tracking-tight text-zinc-950 flex items-center gap-2">
            <Box className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>
              {isEn
                ? "Reactive 3D BIM Digital Twin (.IFC OpenBIM / Revit)"
                : "Visor 3D BIM Reactivo (.IFC Autodesk Revit)"}
            </span>
          </h2>
          <p className="text-xs text-zinc-500 mt-0.5">
            {isEn ? (
              <>
                The 3D twin updates live from <b>Cloud Field Logs</b>, highlights <b>5D BOQ</b> items, and projects your <b>Cashflow Simulator</b> directly onto building zones.
              </>
            ) : (
              <>
                El modelo 3D reacciona automáticamente a <b>Bitácora Cloud</b>, ilumina actividades del <b>Presupuesto 5D</b> y proyecta tu <b>Simulador de Caja</b> sobre las habitaciones.
              </>
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {parsedModel && (
            <span className="px-2.5 py-1.5 rounded-lg bg-zinc-100 border border-zinc-200 text-[11px] font-semibold text-zinc-700 tabular-nums inline-flex items-center gap-1.5">
              <Package className="w-3.5 h-3.5 text-zinc-500" />
              <span>
                {parsedModel.filename} ({(parsedModel.sizeBytes / 1024).toFixed(0)} KB •{" "}
                {parsedModel.elements.length} {isEn ? "elem." : "elem."})
              </span>
            </span>
          )}

          <button
            type="button"
            onClick={() => onNavigateTab("coordinacion_mep")}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-emerald-500/30 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 inline-flex items-center gap-1.5 transition-colors"
          >
            <ScanSearch className="w-3.5 h-3.5 text-emerald-600" />
            <span>{isEn ? "MEP & Clash (Navisworks)" : "MEP & Clash (Navisworks)"}</span>
          </button>

          <label className="cursor-pointer steel-btn-primary px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5">
            {loadingIfc ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>{isEn ? "Loading IFC..." : "Cargando IFC..."}</span>
              </>
            ) : (
              <>
                <FolderOpen className="w-3.5 h-3.5" />
                <span>{isEn ? "Upload Revit .IFC" : "Cargar .IFC de Revit"}</span>
              </>
            )}
            <input
              type="file"
              accept=".ifc"
              disabled={loadingIfc}
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleLoadIfcFile(f);
                e.target.value = "";
              }}
              className="hidden"
            />
          </label>

          {parsedModel && (
            <button
              type="button"
              onClick={handleClearIfcModel}
              className="px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-zinc-200 bg-white hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 text-zinc-600 inline-flex items-center gap-1.5 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>{isEn ? "Remove" : "Quitar"}</span>
            </button>
          )}
        </div>
      </div>

      {/* Live Field Log Banner */}
      {latestBitacoraEntry && (
        <div className="steel-panel-dark rounded-xl px-4 py-2.5 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="text-xs flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-400 font-semibold border border-emerald-500/30">
              <Radio className="w-3 h-3" />
              <span>{isEn ? "Latest Field Progress" : "Último Avance en Vivo"}</span>
            </span>
            <span className="font-medium text-zinc-100">
              {formatLocalizedActivityTag(latestBitacoraEntry.actividad, lang)}
            </span>
            <span className="tabular-nums font-semibold text-emerald-400">
              ({formatQty(latestBitacoraEntry.cantidad, latestBitacoraEntry.unidad || "m²", 1)}{" "}
              {unitLabel(latestBitacoraEntry.unidad || "m²")})
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleIluminarUltimoAvance}
              disabled={!parsedModel}
              className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-xs font-semibold disabled:opacity-40 transition inline-flex items-center gap-1.5"
            >
              <Zap className="w-3.5 h-3.5" />
              <span>{isEn ? "Highlight in 3D" : "Iluminar en 3D"}</span>
            </button>
            <a
              href={BITACORA_APP_URL}
              target="_blank"
              rel="noreferrer"
              className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 border border-white/10 text-zinc-100 text-xs font-semibold transition inline-flex items-center gap-1"
            >
              <span>{isEn ? "Field App" : "Abrir Bitácora"}</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      )}

      {ifcError && (
        <div className="rounded-xl border border-rose-300 bg-rose-50 px-4 py-2.5 text-xs font-bold text-rose-800 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{ifcError}</span>
        </div>
      )}

      {/* Main Split: 3D Viewport + Interactive BIM 5D Panel */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        {/* 3D CANVAS COLUMN */}
        <div className="xl:col-span-8 space-y-3">
          {/* Minimalist 2-band Toolbar */}
          <div className="bento-card !p-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="inline-flex flex-wrap items-center gap-1 bg-zinc-100 p-0.5 rounded-lg border border-zinc-200">
              {[
                {
                  key: "semaforo" as const,
                  label: isEn ? "Status Heatmap" : "Semáforo Avance",
                  icon: <Activity className="w-3.5 h-3.5" />,
                },
                {
                  key: "foco" as const,
                  label: isEn ? "Isolate Focus" : "Foco Selección",
                  icon: <Crosshair className="w-3.5 h-3.5" />,
                },
                {
                  key: "caja3d" as const,
                  label: isEn ? "3D Cashflow" : "Caja 3D",
                  icon: <Sparkles className="w-3.5 h-3.5" />,
                },
                {
                  key: "original" as const,
                  label: isEn ? "Revit Materials" : "Revit Original",
                  icon: <Palette className="w-3.5 h-3.5" />,
                },
              ].map((m) => (
                <button
                  key={m.key}
                  type="button"
                  onClick={() => {
                    setViewerMode(m.key);
                    if (m.key === "semaforo" || m.key === "original") {
                      setSelectedBudgetItem(null);
                      setSelectedRoom(null);
                    }
                  }}
                  className={`px-2.5 py-1 rounded-md font-semibold transition inline-flex items-center gap-1.5 text-[11px] ${
                    viewerMode === m.key
                      ? "bg-[#0A0A0A] text-white shadow-sm"
                      : "text-zinc-600 hover:text-zinc-950"
                  }`}
                >
                  {m.icon}
                  <span>{m.label}</span>
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-1">
              {(["iso", "top", "front", "side"] as const).map((preset) => (
                <button
                  key={preset}
                  type="button"
                  disabled={!parsedModel}
                  onClick={() => setCameraPreset(preset)}
                  className="px-2 py-1 rounded-md border border-zinc-200 bg-white hover:bg-zinc-100 text-[11px] font-semibold text-zinc-600 disabled:opacity-40 transition-colors"
                >
                  {preset === "iso"
                    ? "Iso"
                    : preset === "top"
                    ? isEn
                      ? "Top"
                      : "Planta"
                    : preset === "front"
                    ? isEn
                      ? "Front"
                      : "Frente"
                    : isEn
                    ? "Side"
                    : "Lateral"}
                </button>
              ))}

              <label className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-zinc-200 bg-white text-[11px] font-semibold text-zinc-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={clipEnabled}
                  disabled={!parsedModel}
                  onChange={(e) => setClipEnabled(e.target.checked)}
                  className="accent-emerald-600"
                />
                {isEn ? "Section Z" : "Corte Z"}
              </label>

              {clipEnabled && parsedModel && (
                <div className="inline-flex items-center gap-1.5 ml-1">
                  <input
                    type="range"
                    min={clipBounds.min}
                    max={clipBounds.max}
                    step={0.05}
                    value={clipHeight}
                    onChange={(e) => setClipHeight(Number(e.target.value))}
                    className="w-20 accent-emerald-600"
                    title={
                      isEn
                        ? `Section elevation: ${clipDisplayLabel}`
                        : `Altura de corte: ${clipDisplayLabel}`
                    }
                  />
                  <span className="tabular-nums text-[10px] font-semibold text-zinc-500">
                    {clipDisplayLabel}
                  </span>
                </div>
              )}
            </div>

            {/* Structural Steel / X-Ray Toolbar Row */}
            {rebarSummary.hasRebar && (
              <div className="w-full pt-2 border-t border-zinc-200/80 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setShowRebar((v) => !v)}
                    className={`px-2.5 py-1 rounded-md font-semibold transition inline-flex items-center gap-1.5 border ${
                      showRebar
                        ? "bg-[#0A0A0A] text-white border-[#0A0A0A]"
                        : "bg-white text-zinc-600 border-zinc-200 hover:bg-zinc-50"
                    }`}
                  >
                    <Layers className="w-3.5 h-3.5 text-emerald-400" />
                    <span>
                      {isEn
                        ? `Rebar 3D ${showRebar ? "ON" : "OFF"}`
                        : `Acero Estructural ${showRebar ? "ON" : "OFF"}`}
                    </span>
                  </button>

                  <div className="inline-flex rounded-md bg-zinc-100 p-0.5 border border-zinc-200">
                    {(
                      [
                        {
                          key: "xray" as const,
                          label: isEn ? "Concrete X-Ray" : "Rayos X Concreto",
                        },
                        {
                          key: "skeleton" as const,
                          label: isEn ? "Structure + Rebar" : "Solo Estructura",
                        },
                        {
                          key: "off" as const,
                          label: isEn ? "Solid" : "Sólido",
                        },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.key}
                        type="button"
                        onClick={() => setXrayMode(opt.key)}
                        className={`px-2 py-0.5 rounded font-semibold transition inline-flex items-center gap-1 ${
                          xrayMode === opt.key
                            ? "bg-white text-zinc-950 shadow-sm"
                            : "text-zinc-500 hover:text-zinc-950"
                        }`}
                      >
                        {opt.key === "xray" && <Eye className="w-3 h-3 text-emerald-600" />}
                        <span>{opt.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 text-[11px]">
                  <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>NSR-10 Tít. C + ACI 318-19</span>
                  </span>
                  <span className="tabular-nums font-semibold text-zinc-700 px-2 py-0.5 rounded-md bg-zinc-100 border border-zinc-200">
                    {unitSystem === "imperial"
                      ? `${Math.round(rebarSummary.totalKg * 2.20462).toLocaleString()} lb (${rebarSummary.totalKg.toFixed(0)} kg)`
                      : `${rebarSummary.totalKg.toFixed(0)} kg (${Math.round(
                          rebarSummary.totalKg * 2.20462
                        ).toLocaleString()} lb)`}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* WebGL Viewport + Dropzone */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragOver(true);
            }}
            onDragLeave={() => setIsDragOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragOver(false);
              const file = e.dataTransfer.files?.[0];
              if (file && file.name.toLowerCase().endsWith(".ifc")) {
                handleLoadIfcFile(file);
              }
            }}
            className={`relative rounded-2xl overflow-hidden border bg-[#0A0A0A] transition-all h-[500px] ${
              isDragOver ? "border-emerald-400 ring-4 ring-emerald-400/25" : "border-white/25"
            }`}
          >
            <div ref={containerRef} className="w-full h-full cursor-grab active:cursor-grabbing touch-none" />

            {/* Empty Overlay */}
            {!parsedModel && !loadingIfc && (
              <div className="absolute inset-0 bg-[#0A0A0A]/95 backdrop-blur-sm flex items-center justify-center p-6 text-center">
                <div className="max-w-lg space-y-4">
                  <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-[#111113] border border-emerald-500/25 text-emerald-400">
                    <Box className="w-7 h-7" />
                  </div>
                  <h3 className="text-lg font-bold tracking-tight text-white">
                    {isEn
                      ? `Drag & drop your .IFC model for ${proyecto.nombre}`
                      : `Arrastra aquí tu modelo .IFC de ${proyecto.nombre}`}
                  </h3>
                  <p className="text-xs text-zinc-400 leading-relaxed">
                    {isEn
                      ? "Your IFC file runs 100% locally in your browser and stays cached in IndexedDB for instant reopening."
                      : "Tu modelo se procesará 100% en tu navegador y quedará guardado en caché local (IndexedDB) para abrir instantáneamente."}
                  </p>
                  <div className="rounded-xl bg-[#111113] border border-white/10 p-3 text-left text-[11px] text-zinc-300 space-y-1">
                    <div className="font-semibold text-emerald-400 flex items-center gap-1.5">
                      <Lightbulb className="w-3.5 h-3.5 shrink-0" />
                      <span>
                        {isEn
                          ? "Autodesk Revit Tip for Zone Mapping (Comments):"
                          : "Tip en Autodesk Revit 2027 para incluir habitaciones (Comments):"}
                      </span>
                    </div>
                    <div>
                      1. <b>File → Export → IFC → Modify Setup… → Property Sets</b>
                    </div>
                    <div>
                      2.{" "}
                      {isEn
                        ? "Enable Export Revit property sets (IFC2x3 Coordination View 2.0) to stream Comments & Materials."
                        : "Marca Export Revit property sets (y IFC2x3 Coordination View 2.0) para que viajen Comments y materiales."}
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center justify-center gap-2.5">
                    <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 px-5 py-2.5 text-xs font-bold text-zinc-950 shadow-lg transition">
                      <FolderOpen className="w-4 h-4" />
                      <span>{isEn ? "Select .IFC File" : "Seleccionar Archivo .IFC"}</span>
                      <input
                        type="file"
                        accept=".ifc"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) handleLoadIfcFile(f);
                          e.target.value = "";
                        }}
                        className="hidden"
                      />
                    </label>
                    <button
                      type="button"
                      onClick={handleLoadShowcaseModel}
                      className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#18181B] hover:bg-zinc-800 border border-white/15 px-4 py-2.5 text-xs font-semibold text-white transition"
                    >
                      <Building2 className="w-4 h-4 text-emerald-400" />
                      <span>
                        {isEn
                          ? "Load OpenBIM 3D Demo Twin"
                          : "Cargar Modelo Demo 3D (OpenBIM)"}
                      </span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Floating Legend */}
            {parsedModel && (
              <div className="pointer-events-none absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2 rounded-xl bg-[#0A0A0A]/90 backdrop-blur-md px-3 py-1.5 text-[10px] font-medium text-zinc-200 border border-white/10 tabular-nums">
                  <span className="inline-flex items-center gap-1">
                    <span className="h-2 w-2 rounded-full bg-emerald-500" />
                    {isEn ? "100% Built" : "100% Ejec."} ({statsSemaforo.done})
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="h-2 w-2 rounded-full bg-amber-400" />
                    {isEn ? "In Progress" : "En Curso"} ({statsSemaforo.partial})
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="h-2 w-2 rounded-full bg-zinc-400" />
                    {isEn ? "Pending" : "Pendiente"} ({statsSemaforo.pending})
                  </span>
                  {rebarSummary.hasRebar && showRebar && (
                    <>
                      <span className="text-zinc-600">|</span>
                      <span className="inline-flex items-center gap-1">
                        <span className="h-2 w-2 rounded-full bg-orange-500" />
                        {isEn ? "Main Bars #4/#5" : "Acero Long. #4/#5"}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <span className="h-2 w-2 rounded-full bg-yellow-400" />
                        {isEn ? "Seismic Lo (135°)" : "Confinam. Lo (135°)"}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <span className="h-2 w-2 rounded-full bg-sky-400" />
                        {isEn ? "Ties/Dowels/Mesh #3" : "Estribos/Arranques/Malla"}
                      </span>
                    </>
                  )}
                  <span className="text-zinc-400">
                    {isEn
                      ? "• Drag: orbit | Wheel: zoom | Click rebar/element"
                      : "• Arrastra: rotar | Rueda: zoom | Clic: inspeccionar"}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Dual-Code Structural Reinforcement Engineering Summary Strip */}
          {rebarSummary.hasRebar && (
            <div className="bento-card !p-3 space-y-2 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="font-semibold text-zinc-950 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>
                    {isEn
                      ? "Reinforcing Steel Detailing — Colombia (NSR-10 / NTC 2289) & USA (ACI 318-19 / ASTM A706)"
                      : "Despiece Acero Estructural — Norma Dual Colombia (NSR-10 / NTC 2289) & EE.UU. (ACI 318-19 / ASTM A706)"}
                  </span>
                </div>
                <span className="tabular-nums text-[11px] font-semibold text-zinc-500">
                  fy = 420 MPa (60,000 PSI) • {isEn ? "Hooks 135°/90°" : "Ganchos 135°/90°"}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                {[
                  {
                    q: isEn ? "Spread Footing" : "Zapata",
                    label: isEn
                      ? `${rebarSummary.footings} Footings (#4/#5 @ 6" • c=3.0")`
                      : `${rebarSummary.footings} Zapatas (#4/#5 @ 15cm • Rec. 75mm)`,
                  },
                  ...(rebarSummary.pedestals > 0
                    ? [
                        {
                          q: isEn ? "Pedestal" : "Pedestal",
                          label: isEn
                            ? `${rebarSummary.pedestals} Pedestals 16"×16" (8#4 + #3 @ 4")`
                            : `${rebarSummary.pedestals} Pedestales 40×40 (8#4 + #3 @ 10cm)`,
                        },
                      ]
                    : []),
                  {
                    q: isEn ? "Structural Column" : "Columna Estructural",
                    label: isEn
                      ? `${rebarSummary.columns} Columns 12"×12" (8#4 • Lo=20" #3 @ 4" 135°)`
                      : `${rebarSummary.columns} Columnas 30×30 (8#4 • Lo=50cm #3 @ 10cm 135°)`,
                  },
                  {
                    q: isEn ? "Beam" : "Viga",
                    label: isEn
                      ? `${rebarSummary.beams} Beams (VC/VE/VCU #4/#5 • #3 135°)`
                      : `${rebarSummary.beams} Vigas VC/VE/VCU (#4/#5 • Est. #3 135°)`,
                  },
                  {
                    q: isEn ? "Slab" : "Losa",
                    label: isEn
                      ? `${rebarSummary.slabs} Slabs (#3 @ 8" 2-Way + #4 Cantilever)`
                      : `${rebarSummary.slabs} Losas (#3 @ 20cm 2-Sent. + #4 Balcón)`,
                  },
                  ...(rebarSummary.stairs > 0
                    ? [
                        {
                          q: isEn ? "Stair" : "Escalera",
                          label: isEn
                            ? `${rebarSummary.stairs} U-Stair (#4 @ 6" / #3 @ 10")`
                            : `${rebarSummary.stairs} Escalera U (#4 @ 15cm / #3 @ 25cm)`,
                        },
                      ]
                    : []),
                ].map((chip) => {
                  const isActiveFilter = searchQuery === chip.q;
                  return (
                    <button
                      key={chip.q}
                      type="button"
                      onClick={() => setSearchQuery(isActiveFilter ? "" : chip.q)}
                      className={`px-2 py-1 rounded-lg border font-medium tabular-nums transition ${
                        isActiveFilter
                          ? "bg-[#0A0A0A] text-emerald-400 border-[#0A0A0A]"
                          : "steel-subcard text-zinc-700 hover:bg-white hover:border-zinc-300"
                      }`}
                    >
                      {chip.label}
                    </button>
                  );
                })}
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="px-2 py-1 rounded-lg border border-zinc-200 bg-white text-zinc-700 font-semibold hover:bg-zinc-100"
                  >
                    {isEn ? "Show All" : "Ver Todo"}
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* REACTIVE SIDE INSPECTOR */}
        <div className="xl:col-span-4 bento-card !p-4 flex flex-col gap-3 max-h-[675px]">
          <div className="grid grid-cols-3 gap-1 bg-zinc-100 p-1 rounded-xl border border-zinc-200 text-[11px] font-semibold">
            <button
              type="button"
              onClick={() => setInspectorTab("actividades")}
              className={`py-1.5 rounded-lg transition inline-flex items-center justify-center gap-1 ${
                inspectorTab === "actividades" ? "bg-[#0A0A0A] text-white shadow-sm" : "text-zinc-600 hover:text-zinc-950"
              }`}
            >
              <DollarSign className="w-3.5 h-3.5" />
              <span>{isEn ? `BOQ (${data.df_5d.length})` : `APU (${data.df_5d.length})`}</span>
            </button>
            <button
              type="button"
              onClick={() => setInspectorTab("habitaciones")}
              className={`py-1.5 rounded-lg transition inline-flex items-center justify-center gap-1 ${
                inspectorTab === "habitaciones" ? "bg-[#0A0A0A] text-white shadow-sm" : "text-zinc-600 hover:text-zinc-950"
              }`}
            >
              <Home className="w-3.5 h-3.5" />
              <span>{isEn ? `Zones (${groupedRooms.length})` : `Zonas (${groupedRooms.length})`}</span>
            </button>
            <button
              type="button"
              onClick={() => setInspectorTab("elemento")}
              className={`py-1.5 rounded-lg transition inline-flex items-center justify-center gap-1 ${
                inspectorTab === "elemento" ? "bg-[#0A0A0A] text-white shadow-sm" : "text-zinc-600 hover:text-zinc-950"
              }`}
            >
              <Search className="w-3.5 h-3.5" />
              <span>{isEn ? "Element" : "Elemento"}</span>
            </button>
          </div>

          <div className="relative">
            <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-2.5 top-2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                isEn
                  ? "Filter in 3D (e.g. Slab, Wall, Roof)..."
                  : "Filtrar en 3D (ej. Porcelanato, Principal, Muro)..."
              }
              className="w-full rounded-lg border border-zinc-200 bg-white pl-8 pr-2.5 py-1.5 text-xs text-zinc-900 focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div className="flex-1 overflow-y-auto space-y-2 pr-1">
            {inspectorTab === "actividades" &&
              data.df_5d.map((row) => {
                const count3d = countByBudgetItem.get(row.Item) || 0;
                const active = selectedBudgetItem === row.Item;
                return (
                  <button
                    key={row.Item}
                    type="button"
                    onClick={() => handleSelectBudgetActivity(row.Item)}
                    className={`w-full text-left rounded-xl p-2.5 border transition text-xs ${
                      active
                        ? "bg-[#0A0A0A] text-white border-[#0A0A0A] shadow-sm"
                        : "steel-subcard hover:bg-white hover:border-zinc-300 text-zinc-800"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-semibold leading-snug">
                        <span className={`tabular-nums mr-1 ${active ? "text-emerald-400" : "text-zinc-500"}`}>{row.Item}.</span>
                        {localizeActivity(row.Actividad, lang)}
                      </span>
                      <span
                        className={`px-1.5 py-0.5 rounded-md tabular-nums text-[10px] shrink-0 font-semibold ${
                          active ? "bg-emerald-500 text-zinc-950" : "bg-zinc-200/80 text-zinc-700"
                        }`}
                      >
                        {count3d} 3D
                      </span>
                    </div>
                    <div className="mt-1.5 flex items-center justify-between text-[11px] opacity-90 tabular-nums">
                      <span className={active ? "text-zinc-300" : "text-zinc-500"}>
                        {formatQty(row.Cantidad_Ejecutada, row.Unidad, 1)} /{" "}
                        {formatQty(row.Cantidad_Contratada, row.Unidad, 1)} {unitLabel(row.Unidad)}
                      </span>
                      <span className={`font-semibold ${active ? "text-emerald-400" : "text-zinc-900"}`}>{row["Avance_%"].toFixed(1)}%</span>
                    </div>
                  </button>
                );
              })}

            {inspectorTab === "habitaciones" && (
              <>
                <div className="steel-subcard rounded-xl p-2.5 space-y-2">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-zinc-700 inline-flex items-center gap-1.5">
                      <Wallet className="w-3.5 h-3.5 text-emerald-600" />
                      <span>
                        {isEn ? `Cash today (${currency}):` : `Caja hoy (${currency}):`}
                      </span>
                    </span>
                    <input
                      type="number"
                      min={0}
                      step={currency === "COP" ? 250000 : 100}
                      value={displayCashInput}
                      onChange={(e) => {
                        const val = Math.max(0, Number(e.target.value) || 0);
                        setCashBudget(fxRate > 0 ? val * fxRate : val);
                      }}
                      className="w-32 rounded-lg border border-zinc-200 bg-white px-2 py-1 text-right tabular-nums font-semibold text-zinc-950"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleAutoSugerirCaja3D}
                    disabled={groupedRooms.length === 0}
                    className="w-full steel-btn-primary py-1.5 rounded-lg text-xs font-semibold disabled:opacity-40 inline-flex items-center justify-center gap-1.5"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>
                      {isEn
                        ? "Highlight in 3D what fits this budget"
                        : "Iluminar en 3D qué alcanza con esta caja"}
                    </span>
                  </button>
                </div>

                {groupedRooms.length === 0 ? (
                  <div className="text-center py-6 text-xs text-zinc-500">
                    {isEn ? "No zones configured yet. Import them in " : "Este proyecto aún no tiene habitaciones configuradas. Puedes importarlas en "}
                    <button
                      type="button"
                      onClick={() => onNavigateTab("habitaciones")}
                      className="font-semibold text-emerald-700 underline"
                    >
                      {isEn ? "Zones & Cashflow" : "Habitaciones & Caja"}
                    </button>
                    .
                  </div>
                ) : (
                  groupedRooms.map((grp) => {
                    const active = selectedRoom === grp.room;
                    return (
                      <button
                        key={grp.room}
                        type="button"
                        onClick={() => handleSelectRoom(grp.room)}
                        className={`w-full text-left rounded-xl p-2.5 border transition text-xs ${
                          active
                            ? "bg-[#0A0A0A] text-white border-[#0A0A0A] shadow-sm"
                            : "steel-subcard hover:bg-white hover:border-zinc-300 text-zinc-800"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold inline-flex items-center gap-1.5">
                            <DoorOpen className={`w-3.5 h-3.5 shrink-0 ${active ? "text-emerald-400" : "text-zinc-500"}`} />
                            <span>{localizeRoomName(grp.room, lang)}</span>
                          </span>
                          <span className={`tabular-nums font-semibold ${active ? "text-emerald-400" : "text-zinc-950"}`}>
                            {formatMoney(grp.totalAiu, moneyDecimals)}
                          </span>
                        </div>
                        <div className="mt-1 text-[10px] opacity-80 tabular-nums">
                          {grp.items
                            .map(
                              (it) =>
                                `${localizeActivity(it.activityLabel, lang)}: ${formatQty(
                                  it.quantity,
                                  it.unit,
                                  1
                                )} ${unitLabel(it.unit)}`
                            )
                            .join(" • ")}
                        </div>
                      </button>
                    );
                  })
                )}
              </>
            )}

            {inspectorTab === "elemento" && (
              <>
                {!selectedElement ? (
                  <div className="steel-subcard rounded-xl p-6 text-center text-xs text-zinc-500">
                    {isEn
                      ? "Click any slab, wall, ceiling, column, roof, or beam in the 3D viewport to inspect its OpenBIM IFC parameters and 5D BOQ execution state."
                      : "Haz clic sobre cualquier piso, muro, cielo raso, columna o viga en el visor 3D para inspeccionar sus parámetros IFC de Revit y su estado en el Presupuesto 5D."}
                  </div>
                ) : (
                  <div className="steel-subcard rounded-xl p-3 space-y-2.5 text-xs">
                    <div className="flex items-center justify-between border-b border-zinc-200 pb-2">
                      <span className="font-bold text-zinc-950 tabular-nums">
                        #{selectedElement.expressID} • {selectedElement.meta.ifcType}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-semibold tabular-nums ${
                          selectedElementMatch?.status === "done"
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : selectedElementMatch?.status === "partial"
                            ? "bg-amber-50 text-amber-800 border border-amber-200"
                            : "bg-zinc-200 text-zinc-700"
                        }`}
                      >
                        {selectedElementMatch?.executionPct ?? 0}% {isEn ? "built" : "ejec."}
                      </span>
                    </div>

                    <div className="space-y-1 text-[11px] text-zinc-700">
                      <div>
                        <b>{isEn ? "Name:" : "Nombre:"}</b> {selectedElement.meta.name || "—"}
                      </div>
                      <div>
                        <b>{isEn ? "Type / Family:" : "Tipo / Familia:"}</b>{" "}
                        {selectedElement.meta.objectType || "—"}
                      </div>
                      <div>
                        <b>{isEn ? "Comments (Revit):" : "Comments (Revit):"}</b>{" "}
                        <span className="text-emerald-700 font-semibold">
                          {selectedElement.meta.comments
                            ? localizeTerm(selectedElement.meta.comments, lang)
                            : isEn
                            ? "Not included in IFC"
                            : "No incluido en IFC"}
                        </span>
                      </div>
                      <div>
                        <b>{isEn ? "Level:" : "Nivel:"}</b>{" "}
                        {selectedElement.meta.level ? localizeTerm(selectedElement.meta.level, lang) : "—"}
                      </div>
                      <div>
                        <b>{isEn ? "Materials:" : "Materiales:"}</b>{" "}
                        {selectedElement.meta.materialNames.length > 0
                          ? selectedElement.meta.materialNames.map((m) => localizeMaterialName(m, lang)).join(", ")
                          : "—"}
                      </div>
                      <div>
                        <b>{isEn ? "5D BOQ Item:" : "Partida APU:"}</b>{" "}
                        {selectedElementMatch?.matchedBudgetName
                          ? `${selectedElementMatch.matchedBudgetItem}. ${localizeActivity(
                              selectedElementMatch.matchedBudgetName,
                              lang
                            )}`
                          : isEn
                          ? "Unmatched"
                          : "Sin cruce automático"}
                      </div>
                      {selectedElementMatch?.matchedRoom && (
                        <div>
                          <b>{isEn ? "Linked Zone:" : "Habitación vinculada:"}</b>{" "}
                          {localizeRoomName(selectedElementMatch.matchedRoom, lang)}
                        </div>
                      )}
                    </div>

                    {selectedElement.meta.rebarSpec && (() => {
                      const rs = selectedElement.meta.rebarSpec;
                      const coverIn = (rs.clearCoverMm / 25.4).toFixed(1);
                      const steelLb = (rs.estimatedSteelKg * 2.20462).toFixed(1);
                      return (
                        <div className="pt-2.5 border-t border-zinc-200 space-y-2">
                          <div className="flex flex-wrap items-center justify-between gap-1.5">
                            <span className="font-bold text-zinc-950 inline-flex items-center gap-1">
                              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                              <span>
                                {isEn ? "Structural Rebar Spec" : "Acero de Refuerzo Normativo"}
                              </span>
                            </span>
                            <div className="inline-flex rounded-md bg-zinc-200/70 p-0.5 text-[10px] font-semibold">
                              {(
                                [
                                  { id: "dual" as const, lbl: "Dual" },
                                  { id: "co" as const, lbl: "CO · NSR-10" },
                                  { id: "us" as const, lbl: "US · ACI 318" },
                                ] as const
                              ).map((nf) => (
                                <button
                                  key={nf.id}
                                  type="button"
                                  onClick={() => setNormFilter(nf.id)}
                                  className={`px-1.5 py-0.5 rounded transition ${
                                    normFilter === nf.id
                                      ? "bg-[#0A0A0A] text-white"
                                      : "text-zinc-600 hover:text-zinc-950"
                                  }`}
                                >
                                  {nf.lbl}
                                </button>
                              ))}
                            </div>
                          </div>

                          <div className="rounded-lg border border-zinc-200 border-l-2 border-l-emerald-500 bg-white p-2.5 space-y-1 text-[11px] tabular-nums">
                            <div>
                              <b>{isEn ? "Steel Grade:" : "Calidad Acero:"}</b>{" "}
                              {isEn ? rs.steelGradeEn : rs.steelGradeEs}
                            </div>
                            <div>
                              <b>{isEn ? "Section / f'c:" : "Sección / f'c:"}</b>{" "}
                              {isEn
                                ? `${rs.sectionDimsEn} • ${rs.concreteClassEn}`
                                : `${rs.sectionDimsEs} • ${rs.concreteClassEs}`}
                            </div>
                            <div>
                              <b>{isEn ? "Clear Cover:" : "Recubrimiento Libre:"}</b>{" "}
                              {unitSystem === "imperial"
                                ? `${coverIn}" (${rs.clearCoverMm} mm)`
                                : `${rs.clearCoverMm} mm (${coverIn}")`}
                            </div>
                            <div>
                              <b>{isEn ? "Main Bars:" : "Acero Longitudinal / Parrilla:"}</b>{" "}
                              <span className="font-semibold text-zinc-950">
                                {isEn ? rs.longitudinalEn : rs.longitudinalEs}
                              </span>
                            </div>
                            <div>
                              <b>{isEn ? "Stirrups / Confinement:" : "Estribos / Confinamiento:"}</b>{" "}
                              <span className="font-semibold text-zinc-950">
                                {isEn ? rs.transverseEn : rs.transverseEs}
                              </span>
                            </div>
                            <div>
                              <b>{isEn ? "Rebar Mass:" : "Peso Acero Calculado:"}</b>{" "}
                              <span className="font-bold text-emerald-700">
                                {unitSystem === "imperial"
                                  ? `${steelLb} lb (${rs.estimatedSteelKg.toFixed(1)} kg)`
                                  : `${rs.estimatedSteelKg.toFixed(1)} kg (${steelLb} lb)`}
                              </span>
                            </div>
                          </div>

                          <div className="space-y-1">
                            <div className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                              {isEn
                                ? "Code Compliance Audit (CO & USA)"
                                : "Auditoría Normativa (NSR-10 & ACI 318-19)"}
                            </div>
                            {rs.normativeChecks.map((chk, idx) => (
                              <div
                                key={`${chk.clauseCol}-${idx}`}
                                className="flex items-start gap-1.5 rounded-md border border-zinc-200 bg-white px-2 py-1 text-[10px]"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                                <div className="min-w-0">
                                  <div className="font-semibold text-emerald-700 tabular-nums">
                                    {normFilter === "co"
                                      ? chk.clauseCol
                                      : normFilter === "us"
                                      ? chk.clauseUs
                                      : `${chk.clauseCol} | ${chk.clauseUs}`}
                                  </div>
                                  <div className="text-zinc-600 leading-snug">
                                    {isEn ? chk.labelEn : chk.labelEs}
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    })()}

                    {Object.keys(selectedElement.meta.rawProps).length > 0 && (
                      <div className="pt-2 border-t border-zinc-200">
                        <div className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500 mb-1">
                          {isEn ? "Detected IFC Properties" : "Propiedades IFC detectadas"}
                        </div>
                        <div className="max-h-36 overflow-y-auto space-y-0.5 tabular-nums text-[10px] text-zinc-600">
                          {Object.entries(selectedElement.meta.rawProps)
                            .slice(0, 18)
                            .map(([k, v]) => (
                              <div key={k} className="truncate" title={`${k}: ${v}`}>
                                <b>{k}:</b> {v}
                              </div>
                            ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
