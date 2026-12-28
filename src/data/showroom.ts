import {
  buildTmsaWhatsAppUrl,
  TMSA_BRANCHES,
  TMSA_HOURS,
  TMSA_WHATSAPP_NUMBER,
} from "./tmsa";

export type BranchId = "posadas" | "eldorado";
export type LightingMode = "day" | "night";
export type CameraPresetId = "hero" | "side" | "rear" | "front";

export interface PaintOption {
  id: string;
  name: string;
  hex: string;
  finish: "Metalizado" | "Sólido" | "Perlado" | "Mica";
  metalness: number;
  roughness: number;
  clearcoat: number;
  clearcoatRoughness: number;
}

export interface BranchOption {
  id: BranchId;
  name: string;
  label: string;
  address: string;
  hours: string;
  whatsappNumber: string;
}

export interface ServiceCard {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  cameraPreset: CameraPresetId;
  badge: string;
}

export interface CameraPreset {
  position: [number, number, number];
  target: [number, number, number];
}

export const VEHICLE_MODEL_NAME = "Toyota Hilux 2027";
export const VEHICLE_GLB_PATH = "/models/hilux_2027.glb?v=3";
export const DRACO_DECODER_PATH = "/draco/";

export const PAINT_OPTIONS: PaintOption[] = [
  {
    id: "gris-ceniza",
    name: "Gris Ceniza",
    hex: "#4A4E54",
    finish: "Metalizado",
    metalness: 0.58,
    roughness: 0.28,
    clearcoat: 0.92,
    clearcoatRoughness: 0.08,
  },
  {
    id: "super-blanco",
    name: "Súper Blanco",
    hex: "#F2F3F5",
    finish: "Sólido",
    metalness: 0.08,
    roughness: 0.24,
    clearcoat: 0.95,
    clearcoatRoughness: 0.07,
  },
  {
    id: "blanco-perlado",
    name: "Blanco Perlado",
    hex: "#E5E4DF",
    finish: "Perlado",
    metalness: 0.28,
    roughness: 0.25,
    clearcoat: 0.98,
    clearcoatRoughness: 0.065,
  },
  {
    id: "plata-metalizado",
    name: "Plata Metalizado",
    hex: "#A8ADB3",
    finish: "Metalizado",
    metalness: 0.7,
    roughness: 0.27,
    clearcoat: 0.92,
    clearcoatRoughness: 0.08,
  },
  {
    id: "negro-mica",
    name: "Negro Mica",
    hex: "#141619",
    finish: "Mica",
    metalness: 0.48,
    roughness: 0.24,
    clearcoat: 0.96,
    clearcoatRoughness: 0.07,
  },
  {
    id: "rojo-metalizado",
    name: "Rojo Metalizado",
    hex: "#9E1B22",
    finish: "Metalizado",
    metalness: 0.56,
    roughness: 0.26,
    clearcoat: 0.94,
    clearcoatRoughness: 0.075,
  },
];

export const BRANCH_OPTIONS: Record<BranchId, BranchOption> = {
  posadas: {
    id: "posadas",
    name: TMSA_BRANCHES.posadas.name,
    label: TMSA_BRANCHES.posadas.label,
    address: TMSA_BRANCHES.posadas.address,
    hours: TMSA_HOURS,
    whatsappNumber: TMSA_WHATSAPP_NUMBER,
  },
  eldorado: {
    id: "eldorado",
    name: TMSA_BRANCHES.eldorado.name,
    label: TMSA_BRANCHES.eldorado.label,
    address: TMSA_BRANCHES.eldorado.address,
    hours: TMSA_HOURS,
    whatsappNumber: TMSA_WHATSAPP_NUMBER,
  },
};

export const SERVICE_CARDS: ServiceCard[] = [
  {
    id: "modelos-0km",
    number: "01",
    title: "MODELOS 0KM",
    subtitle: "Gama Toyota 2027 · Entrega y financiación",
    cameraPreset: "hero",
    badge: "Showroom 360°",
  },
  {
    id: "usados-multimarca",
    number: "02",
    title: "USADOS MULTIMARCA",
    subtitle: "Unidades seleccionadas con garantía TM S.A.",
    cameraPreset: "side",
    badge: "Certificados",
  },
  {
    id: "kinto-share",
    number: "03",
    title: "KINTO SHARE",
    subtitle: "Alquilá un Toyota por hora, día o semana",
    cameraPreset: "rear",
    badge: "Movilidad",
  },
  {
    id: "turnos-online",
    number: "04",
    title: "TURNOS ONLINE",
    subtitle: "Servicio técnico oficial Posadas y Eldorado",
    cameraPreset: "front",
    badge: "Posventa",
  },
];

export const HEADER_LINKS = [
  { id: "modelos-0km", label: "Modelos 0km", href: "#catalogo-0km" },
  { id: "toyota-plan", label: "Toyota Plan", href: "#toyota-plan" },
  { id: "usados-multimarca", label: "Usados", href: "#usados-multimarca" },
  { id: "ecosistema", label: "Ecosistema", href: "#ecosistema" },
] as const;

export const CAMERA_PRESETS: Record<CameraPresetId, CameraPreset> = {
  hero: {
    position: [5.65, 0.96, 6.72],
    target: [-0.62, 0.86, 0.35],
  },
  side: {
    position: [7.4, 1.3, 0.35],
    target: [-0.15, 0.78, 0.55],
  },
  rear: {
    position: [5.35, 1.42, -6.15],
    target: [0.55, 0.8, -0.25],
  },
  front: {
    position: [1.95, 1.15, 7.1],
    target: [-0.45, 0.78, 0.15],
  },
};

export function buildWhatsAppQuoteUrl(paint: PaintOption, branch: BranchOption): string {
  return buildTmsaWhatsAppUrl(
    `Cotización ${VEHICLE_MODEL_NAME} · Color ${paint.name} (${paint.finish}) · Sucursal ${branch.name}`
  );
}

export function buildWhatsAppContactUrl(branch: BranchOption): string {
  return buildTmsaWhatsAppUrl(`Atención comercial en sucursal ${branch.name}`);
}
