import { BitacoraRow, HonorariosConfig, ProjectConfig } from "./types";

export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
export const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
export const HAS_SUPABASE_CONFIG = Boolean(SUPABASE_URL && SUPABASE_KEY);
export const BITACORA_APP_URL =
  process.env.NEXT_PUBLIC_BITACORA_APP_URL ||
  "https://jagm2000-jgmcontech-bitacora.vercel.app";
export const ACTAS_APP_URL =
  process.env.NEXT_PUBLIC_ACTAS_APP_URL ||
  "https://jagm2000-jgmcontech-actas-vecindad.vercel.app";
export const CUSTOM_PROJECTS_STORAGE_KEY = "jgm_contech_custom_projects_v1";

export const DEFAULT_HONORARIOS: HonorariosConfig = {
  incluir: false,
  escenario: "anexo_aiu",
  modo_calculo: "fijo",
  valor_fijo: 200000,
  porcentaje: 5.0,
  bonificable: true,
  incluir_iva_hon: false,
  incluir_visita: false,
  valor_visita: 70000,
};

export const PROYECTOS_BASE: Record<string, ProjectConfig> = {
  casa_mendoza: {
    id: "casa_mendoza",
    tipo: "bim",
    isOwnReal: true,
    nombre: "Remodelación Casa Mendoza",
    contratante: "Familia Mendoza",
    cedula_cliente: "",
    contratista: "Ing. Juan González Mendoza",
    cedula_contratista: "C.C. 1001867834 • M.P. 021037-0828864 ATL",
    cargo_contratista: "Ingeniero Residente de Obra",
    ubicacion: "Calle 20D # 1 - 19. Sabanalarga, Atlántico",
    badge: "REVIT 2027 BIM 5D",
    a_def: 8.0,
    i_def: 2.0,
    u_def: 5.0,
    ant_def: 15.0,
    gar_def: 5.0,
    modelo_bim: "Casa Mendoza 1.1.rvt (Autodesk Revit 2027)",
    logo: "CM",
    firma_residente: "ING. JUAN GONZÁLEZ MENDOZA\nIngeniero Residente • JGM ConTech",
    firma_interventor: "PROPIETARIO / SUPERVISOR\nFamilia Mendoza",
    ppto_base: [
      { Item: "1.1", Capitulo: "1. MAMPOSTERIA", Actividad: "Muros en mampostería de bloques de concreto No. 12", Unidad: "m²", Cantidad_Contratada: 227.89, Precio_Unitario: 47500, match_keys: ["mamposteria", "bloque", "bloques", "muro"] },
      { Item: "1.2", Capitulo: "1. MAMPOSTERIA", Actividad: "Pañete y mortero de revoco en muros (dos caras)", Unidad: "m²", Cantidad_Contratada: 455.78, Precio_Unitario: 24000, match_keys: ["panete", "revoco"] },
      { Item: "2.1", Capitulo: "2. PISOS Y ENCHAPES", Actividad: "Plantilla de concreto e=7cm (base y solado de piso)", Unidad: "m²", Cantidad_Contratada: 106.24, Precio_Unitario: 34000, match_keys: ["plantilla", "solado", "base de piso"] },
      { Item: "2.2", Capitulo: "2. PISOS Y ENCHAPES", Actividad: "Instalación de piso en porcelanato 51x51 cm y enchape", Unidad: "m²", Cantidad_Contratada: 107.1, Precio_Unitario: 58000, match_keys: ["porcelanato", "piso ceramico", "enchape", "ceramica", "piso"] },
      { Item: "3.1", Capitulo: "3. CIELOS RASOS", Actividad: 'Instalación de cielo raso en Drywall 1/2" (perfilería, tornillería y tiros)', Unidad: "m²", Cantidad_Contratada: 86.65, Precio_Unitario: 38000, match_keys: ["cielorraso", "cielo raso", "drywall", "ceiling"] },
      { Item: "3.2", Capitulo: "3. CIELOS RASOS", Actividad: "Suministro e instalación de aislamiento termoacústico Frescasa Eco 2-1/2\" sobre cielo raso (todas las zonas)", Unidad: "m²", Cantidad_Contratada: 86.65, Precio_Unitario: 17500, match_keys: ["frescasa", "aislamiento", "aislante", "fibra de vidrio", "termoacustico"] },
      { Item: "4.1", Capitulo: "4. ACABADOS Y PINTURA", Actividad: "Estuco plástico y pintura vinílica en muros", Unidad: "m²", Cantidad_Contratada: 455.78, Precio_Unitario: 16500, match_keys: ["estuco", "pintura", "vinilica"] },
      { Item: "5.1", Capitulo: "5. CARPINTERIA", Actividad: "Suministro e instalación de puertas interiores y acceso (7 und)", Unidad: "und", Cantidad_Contratada: 7.0, Precio_Unitario: 390000, match_keys: ["puertas", "puerta", "door"] },
      { Item: "5.2", Capitulo: "5. CARPINTERIA", Actividad: "Suministro e instalación de ventanería en aluminio y vidrio (8 und)", Unidad: "und", Cantidad_Contratada: 8.0, Precio_Unitario: 280000, match_keys: ["ventanas", "ventana", "window", "ventaneria"] },
      { Item: "6.1", Capitulo: "6. CUBIERTA", Actividad: "Montaje de cubierta en teja ondulada Eternit y caballetes", Unidad: "m²", Cantidad_Contratada: 132.05, Precio_Unitario: 45000, match_keys: ["cubierta", "eternit", "techo", "teja"] },
    ],
  },
  casa_shirlyana_coronado: {
    id: "casa_shirlyana_coronado",
    tipo: "presupuesto",
    solo_presupuesto: true,
    isOwnReal: true,
    nombre: "Remodelación Casa Shirlyana Coronado",
    contratante: "Shirlyana Coronado",
    cedula_cliente: "1043023252",
    contratista: "Ing. Juan González Mendoza",
    cedula_contratista: "C.C. 1001867834 • M.P. 021037-0828864 ATL",
    cargo_contratista: "Ingeniero Civil — Costos & Presupuestos",
    ubicacion: "Sabanalarga, Atlántico",
    badge: "SOLO PRESUPUESTO • MATERIALES",
    a_def: 0.0,
    i_def: 0.0,
    u_def: 0.0,
    ant_def: 0.0,
    gar_def: 0.0,
    modelo_bim: "Solo Materiales (Vivienda Familiar) — Plantilla 1:2:4 e=6cm (2.11 m³) y Pisos/Zócalo +3% desp.",
    logo: "SC",
    honorarios_consultoria: {
      incluir: true,
      escenario: "solo_consultoria",
      modo_calculo: "fijo",
      valor_fijo: 100000,
      porcentaje: 5.0,
      bonificable: false,
      incluir_iva_hon: false,
      incluir_visita: false,
      valor_visita: 70000,
      descuento_pct: 40,
      ocultar_condicion_comercial: true,
    },
    firma_residente: "ING. JUAN GONZÁLEZ MENDOZA\nIngeniero Civil • JGM ConTech",
    firma_interventor: "PROPIETARIA / CLIENTE\nShirlyana Coronado",
    ppto_base: [
      {
        Item: "1.1",
        Capitulo: "1. PLANTILLA DE CONCRETO (e=6 cm - 1:2:4)",
        Actividad: "Cemento gris uso general (bulto x 50 kg — concreto 1:2:4, 2500 PSI para 2.11 m³)",
        Unidad: "und",
        Cantidad_Contratada: 13.0,
        Precio_Unitario: 33000,
        match_keys: ["cemento", "plantilla", "concreto"],
      },
      {
        Item: "1.2",
        Capitulo: "1. PLANTILLA DE CONCRETO (e=6 cm - 1:2:4)",
        Actividad: "Arena lavada de río para plantilla de concreto 1:2:4 (e=6 cm)",
        Unidad: "m³",
        Cantidad_Contratada: 1.05,
        Precio_Unitario: 110000,
        match_keys: ["arena", "plantilla"],
      },
      {
        Item: "1.3",
        Capitulo: "1. PLANTILLA DE CONCRETO (e=6 cm - 1:2:4)",
        Actividad: "Grava / triturado 1/2\" para plantilla de concreto 1:2:4 (e=6 cm)",
        Unidad: "m³",
        Cantidad_Contratada: 2.0,
        Precio_Unitario: 125000,
        match_keys: ["grava", "triturado", "plantilla"],
      },
      {
        Item: "2.1",
        Capitulo: "2. PISOS Y ZÓCALO",
        Actividad: "Cerámica piso sala/cocina (33.53 m²) y zócalo h=8 cm (2.35 m²) + 3% desperdicio",
        Unidad: "m²",
        Cantidad_Contratada: 36.95,
        Precio_Unitario: 27500,
        match_keys: ["ceramica", "enchape", "piso", "zocalo"],
      },
      {
        Item: "2.2",
        Capitulo: "2. PISOS Y ZÓCALO",
        Actividad: "Pegante cerámico en polvo (bulto x 25 kg — piso sala/cocina y zócalo)",
        Unidad: "und",
        Cantidad_Contratada: 8.0,
        Precio_Unitario: 14000,
        match_keys: ["pegante", "adhesivo", "pegacor"],
      },
      {
        Item: "2.3",
        Capitulo: "2. PISOS Y ZÓCALO",
        Actividad: "Boquilla junta estrecha (bolsa x 2 kg)",
        Unidad: "und",
        Cantidad_Contratada: 5.0,
        Precio_Unitario: 16000,
        match_keys: ["boquilla", "junta"],
      },
      {
        Item: "2.4",
        Capitulo: "2. PISOS Y ZÓCALO",
        Actividad: "Separadores / crucetas para baldosas 2.5 mm (paquete x 200 und)",
        Unidad: "und",
        Cantidad_Contratada: 1.0,
        Precio_Unitario: 22000,
        match_keys: ["separadores", "crucetas"],
      },
    ],
  },
  enchape_casa_prima: {
    id: "enchape_casa_prima",
    tipo: "presupuesto",
    solo_presupuesto: true,
    isOwnReal: true,
    nombre: "Enchape de Piso — Casa Prima",
    contratante: "Prima (Proyecto Familiar)",
    cedula_cliente: "",
    contratista: "Ing. Juan González Mendoza",
    cedula_contratista: "C.C. 1001867834 • M.P. 021037-0828864 ATL",
    cargo_contratista: "Ingeniero Civil — Costos & Presupuestos",
    ubicacion: "Sabanalarga, Atlántico",
    badge: "SOLO PRESUPUESTO • ENCHAPE",
    a_def: 0.0,
    i_def: 0.0,
    u_def: 0.0,
    ant_def: 0.0,
    gar_def: 0.0,
    modelo_bim: "Solo Presupuesto (Editable) — Enchape de Piso y Zócalos",
    logo: "EP",
    honorarios_consultoria: {
      incluir: true,
      escenario: "solo_consultoria",
      modo_calculo: "fijo",
      valor_fijo: 100000,
      porcentaje: 5.0,
      bonificable: false,
      incluir_iva_hon: false,
      incluir_visita: false,
      valor_visita: 70000,
      descuento_pct: 0,
      ocultar_condicion_comercial: true,
    },
    firma_residente: "ING. JUAN GONZÁLEZ MENDOZA\nIngeniero Civil • JGM ConTech",
    firma_interventor: "PROPIETARIA / CLIENTE\nCasa Prima",
    ppto_base: [
      {
        Item: "1.1",
        Capitulo: "1. ENCHAPE DE PISO (MATERIALES)",
        Actividad: "Piso cerámico / porcelanato (área neta + 8% desperdicio — editar m²)",
        Unidad: "m²",
        Cantidad_Contratada: 1.0,
        Precio_Unitario: 35000,
        match_keys: ["ceramica", "porcelanato", "piso", "enchape"],
      },
      {
        Item: "1.2",
        Capitulo: "1. ENCHAPE DE PISO (MATERIALES)",
        Actividad: "Zócalo / guardaescoba cerámico h=8–10 cm (perímetro neto + desp. — editar m²)",
        Unidad: "m²",
        Cantidad_Contratada: 1.0,
        Precio_Unitario: 35000,
        match_keys: ["zocalo", "guardaescoba"],
      },
      {
        Item: "1.3",
        Capitulo: "1. ENCHAPE DE PISO (MATERIALES)",
        Actividad: "Pegante cerámico en polvo (bulto x 25 kg — rendimiento ~4.5 m²/bulto)",
        Unidad: "und",
        Cantidad_Contratada: 1.0,
        Precio_Unitario: 16000,
        match_keys: ["pegante", "pegacor", "adhesivo"],
      },
      {
        Item: "1.4",
        Capitulo: "1. ENCHAPE DE PISO (MATERIALES)",
        Actividad: "Boquilla junta estrecha (bolsa x 2 kg)",
        Unidad: "und",
        Cantidad_Contratada: 1.0,
        Precio_Unitario: 16000,
        match_keys: ["boquilla", "junta"],
      },
      {
        Item: "1.5",
        Capitulo: "1. ENCHAPE DE PISO (MATERIALES)",
        Actividad: "Separadores / crucetas niveladoras (paquete)",
        Unidad: "und",
        Cantidad_Contratada: 1.0,
        Precio_Unitario: 22000,
        match_keys: ["separadores", "crucetas"],
      },
      {
        Item: "2.1",
        Capitulo: "2. MANO DE OBRA E INSTALACIÓN",
        Actividad: "Mano de obra instalación de piso y zócalo (incluye corte y emboquillado — editar m²)",
        Unidad: "m²",
        Cantidad_Contratada: 1.0,
        Precio_Unitario: 28000,
        match_keys: ["mano de obra", "instalacion", "enchape"],
      },
    ],
  },
  proto_residencial: {
    id: "proto_residencial",
    tipo: "bim",
    nombre: "Vivienda Prototipo BIM 1.1",
    contratante: "Promotora Residencial Modelo",
    cedula_cliente: "",
    contratista: "Equipo de Ingeniería JGM ConTech",
    cedula_contratista: "",
    cargo_contratista: "Dirección Técnica BIM 5D",
    ubicacion: "Zona Residencial Modelo (Prototipo)",
    badge: "REVIT 2027 BIM 5D",
    a_def: 8.0,
    i_def: 2.0,
    u_def: 5.0,
    ant_def: 15.0,
    gar_def: 5.0,
    modelo_bim: "Prototipo Residencial 1.1.rvt (Modelo Demostrativo)",
    logo: "PR",
    firma_residente: "DIRECCIÓN TÉCNICA DE OBRA\nJGM ConTech Engineering",
    firma_interventor: "SUPERVISIÓN / CLIENTE\nPromotora Residencial Modelo",
    ppto_base: [
      { Item: "1.1", Capitulo: "1. MAMPOSTERIA", Actividad: "Muros en mampostería de bloques de concreto No. 12", Unidad: "m²", Cantidad_Contratada: 227.89, Precio_Unitario: 47500, match_keys: ["mamposteria", "bloque", "bloques", "muro"] },
      { Item: "1.2", Capitulo: "1. MAMPOSTERIA", Actividad: "Pañete y mortero de revoco en muros (dos caras)", Unidad: "m²", Cantidad_Contratada: 455.78, Precio_Unitario: 24000, match_keys: ["panete", "revoco"] },
      { Item: "2.1", Capitulo: "2. PISOS Y ENCHAPES", Actividad: "Plantilla de concreto e=7cm (base y solado de piso)", Unidad: "m²", Cantidad_Contratada: 106.24, Precio_Unitario: 34000, match_keys: ["plantilla", "solado", "base de piso"] },
      { Item: "2.2", Capitulo: "2. PISOS Y ENCHAPES", Actividad: "Instalación de piso en porcelanato 51x51 cm y enchape", Unidad: "m²", Cantidad_Contratada: 107.1, Precio_Unitario: 58000, match_keys: ["porcelanato", "piso ceramico", "enchape", "ceramica", "piso"] },
      { Item: "3.1", Capitulo: "3. CIELOS RASOS", Actividad: 'Instalación de cielo raso en Drywall 1/2" (perfilería, tornillería y tiros)', Unidad: "m²", Cantidad_Contratada: 86.65, Precio_Unitario: 38000, match_keys: ["cielorraso", "cielo raso", "drywall", "ceiling"] },
      { Item: "3.2", Capitulo: "3. CIELOS RASOS", Actividad: "Suministro e instalación de aislamiento termoacústico 2-1/2\" sobre cielo raso (todas las zonas)", Unidad: "m²", Cantidad_Contratada: 86.65, Precio_Unitario: 17500, match_keys: ["frescasa", "aislamiento", "aislante", "fibra de vidrio", "termoacustico"] },
      { Item: "4.1", Capitulo: "4. ACABADOS Y PINTURA", Actividad: "Estuco plástico y pintura vinílica en muros", Unidad: "m²", Cantidad_Contratada: 455.78, Precio_Unitario: 16500, match_keys: ["estuco", "pintura", "vinilica"] },
      { Item: "5.1", Capitulo: "5. CARPINTERIA", Actividad: "Suministro e instalación de puertas interiores y acceso (7 und)", Unidad: "und", Cantidad_Contratada: 7.0, Precio_Unitario: 390000, match_keys: ["puertas", "puerta", "door"] },
      { Item: "5.2", Capitulo: "5. CARPINTERIA", Actividad: "Suministro e instalación de ventanería en aluminio y vidrio (8 und)", Unidad: "und", Cantidad_Contratada: 8.0, Precio_Unitario: 280000, match_keys: ["ventanas", "ventana", "window", "ventaneria"] },
      { Item: "6.1", Capitulo: "6. CUBIERTA", Actividad: "Montaje de cubierta termoacústica y caballetes", Unidad: "m²", Cantidad_Contratada: 132.05, Precio_Unitario: 45000, match_keys: ["cubierta", "upvc", "pag", "techo", "teja"] },
      { Item: "7.1", Capitulo: "7. INSTALACIONES MEP", Actividad: "Red hidrosanitaria, aparatos sanitarios, cocina y tanque 1,000 L (NTC 1500 / RAS)", Unidad: "und", Cantidad_Contratada: 7.0, Precio_Unitario: 1350000, match_keys: ["hidrosanitaria", "ntc 1500", "aparatos sanitarios", "sanitario", "lavamanos", "ducha", "tanque"] },
      { Item: "7.2", Capitulo: "7. INSTALACIONES MEP", Actividad: "Instalaciones eléctricas, tableros, tomas GFCI y luminarias LED (RETIE / RETILAP)", Unidad: "und", Cantidad_Contratada: 16.0, Precio_Unitario: 485000, match_keys: ["retie", "retilap", "ntc 2050", "electricas", "gfci", "luminarias", "tablero"] },
      { Item: "7.3", Capitulo: "7. INSTALACIONES MEP", Actividad: "Sistema HVAC Inverter 3 TR, ductería R-6, 5 difusores y extractores (ASHRAE 62.1/90.1)", Unidad: "gl", Cantidad_Contratada: 1.0, Precio_Unitario: 8900000, match_keys: ["hvac", "ashrae", "climatizacion", "ducteria", "difusores", "extractores", "condensadora"] },
      { Item: "7.4", Capitulo: "7. INSTALACIONES MEP", Actividad: 'Red gas natural PE-AL-PE Ø 3/4", medidor, estufa y calentador paso (NTC 2505)', Unidad: "und", Cantidad_Contratada: 3.0, Precio_Unitario: 1250000, match_keys: ["gas natural", "ntc 2505", "pe-al-pe", "calentador", "estufa"] },
      { Item: "7.5", Capitulo: "7. INSTALACIONES MEP", Actividad: 'Red contra incendios PCI Ø 1½", 4 detectores humo, extintor y señalización (NSR-10 J/K)', Unidad: "gl", Cantidad_Contratada: 1.0, Precio_Unitario: 3850000, match_keys: ["contra incendios", "pci", "nsr-10 j", "detectores humo", "extintor", "rociadores"] },
    ],
  },
  proto_corporativo: {
    id: "proto_corporativo",
    tipo: "bim",
    nombre: "Edificio Modelo 3 Niveles",
    contratante: "Inmobiliaria Corporativa Demo",
    cedula_cliente: "",
    contratista: "Equipo de Ingeniería JGM ConTech",
    cedula_contratista: "",
    cargo_contratista: "Dirección Técnica BIM 5D",
    ubicacion: "Zona Corporativa Demo",
    badge: "ENTERPRISE BIM 5D",
    a_def: 10.0,
    i_def: 3.0,
    u_def: 5.0,
    ant_def: 20.0,
    gar_def: 5.0,
    modelo_bim: "Modelo Corporativo 3N • Estructura & Acero",
    logo: "EC",
    firma_residente: "DIRECCIÓN TÉCNICA DE OBRA\nJGM ConTech Engineering",
    firma_interventor: "INTERVENTORÍA TÉCNICA DELEGADA\nSupervisión de Obra • Entidad Demo",
    ppto_base: [
      { Item: "1.1", Capitulo: "1. PRELIMINARES", Actividad: "Localización, trazado y replanteo", Unidad: "m²", Cantidad_Contratada: 180.0, Precio_Unitario: 3500, match_keys: ["localizacion", "trazado", "replanteo"] },
      { Item: "1.2", Capitulo: "1. PRELIMINARES", Actividad: "Cerramiento perimetral en polisombra negra al 90%", Unidad: "ml", Cantidad_Contratada: 156.0, Precio_Unitario: 14000, match_keys: ["cerramiento", "polisombra"] },
      { Item: "1.3", Capitulo: "1. PRELIMINARES", Actividad: "Demolición y retiro de material (plantillas, muros)", Unidad: "m³", Cantidad_Contratada: 48.68, Precio_Unitario: 85000, match_keys: ["demolicion", "retiro"] },
      { Item: "1.4", Capitulo: "1. PRELIMINARES", Actividad: "Demolición de piso en porcelanato y plantilla", Unidad: "m²", Cantidad_Contratada: 35.11, Precio_Unitario: 22000, match_keys: ["demolicion piso", "porcelanato"] },
      { Item: "1.5", Capitulo: "1. PRELIMINARES", Actividad: "Relleno con material seleccionado, nivelación y compactación", Unidad: "m³", Cantidad_Contratada: 25.0, Precio_Unitario: 68000, match_keys: ["relleno", "compactacion", "nivelacion"] },
      { Item: "2.2", Capitulo: "2. EXCAVACIONES", Actividad: "Excavación para zapatas, vigas de cimentación y foso ascensor", Unidad: "m³", Cantidad_Contratada: 42.0, Precio_Unitario: 58000, match_keys: ["excavacion", "excavación"] },
      { Item: "3.1", Capitulo: "3. CIMENTACION", Actividad: "Solado de limpieza para zapatas, vigas y foso ascensor e=0.05m", Unidad: "m²", Cantidad_Contratada: 25.3, Precio_Unitario: 28000, match_keys: ["solado", "plantilla de concreto", "limpieza"] },
      { Item: "3.2", Capitulo: "3. CIMENTACION", Actividad: "Concreto para zapatas Fc=24.5 MPa (3500 PSI)", Unidad: "m³", Cantidad_Contratada: 8.82, Precio_Unitario: 620000, match_keys: ["zapatas", "cimentacion", "cimentación"] },
      { Item: "3.3", Capitulo: "3. CIMENTACION", Actividad: "Concreto para vigas de cimentación y enlace Fc=24.5 MPa", Unidad: "m³", Cantidad_Contratada: 5.13, Precio_Unitario: 680000, match_keys: ["vigas de cimentacion", "vigas de amarre", "vigas"] },
      { Item: "3.4", Capitulo: "3. CIMENTACION", Actividad: "Concreto para pedestales Fc=24.5 MPa", Unidad: "m³", Cantidad_Contratada: 3.59, Precio_Unitario: 720000, match_keys: ["pedestales", "columnas estructurales", "columnas"] },
      { Item: "3.5", Capitulo: "3. CIMENTACION", Actividad: "Placa en concreto para piso e=12 cm Fc=21 MPa", Unidad: "m²", Cantidad_Contratada: 52.0, Precio_Unitario: 98000, match_keys: ["placa", "piso en concreto"] },
      { Item: "3.6", Capitulo: "3. CIMENTACION", Actividad: "Losa en concreto para metaldeck e=11 cm Fc=21 MPa", Unidad: "m²", Cantidad_Contratada: 150.0, Precio_Unitario: 145000, match_keys: ["losa", "metaldeck"] },
      { Item: "3.7", Capitulo: "3. CIMENTACION", Actividad: "Concreto para muro foso ascensor Fc=24.5 MPa", Unidad: "m³", Cantidad_Contratada: 3.04, Precio_Unitario: 750000, match_keys: ["foso", "ascensor", "muro foso"] },
      { Item: "3.8", Capitulo: "3. CIMENTACION", Actividad: "Suministro e instalación de barras roscadas 5/8 pulg anclajes", Unidad: "und", Cantidad_Contratada: 48.0, Precio_Unitario: 38000, match_keys: ["barras roscadas", "anclajes", "pernos"] },
      { Item: "4.1", Capitulo: "4. ACERO DE REFUERZO", Actividad: "Acero de refuerzo figurado para zapatas, vigas y pedestales (60 KSI)", Unidad: "kg", Cantidad_Contratada: 1525.0, Precio_Unitario: 5800, match_keys: ["acero de refuerzo", "figurado"] },
      { Item: "5.1", Capitulo: "5. ACERO ESTRUCTURAL", Actividad: "Perfilería estructural (HEA 320 columnas, vigas IPE 300, 160, 180)", Unidad: "kg", Cantidad_Contratada: 13948.0, Precio_Unitario: 14500, match_keys: ["perfileria", "hea", "ipe", "metalica", "cubierta", "eternit"] },
      { Item: "5.2", Capitulo: "5. ACERO ESTRUCTURAL", Actividad: "Conexiones para perfiles estructurales (platinas, pernos A325)", Unidad: "kg", Cantidad_Contratada: 185.0, Precio_Unitario: 16500, match_keys: ["conexiones", "platinas"] },
      { Item: "5.3", Capitulo: "5. ACERO ESTRUCTURAL", Actividad: "Mortero autonivelante sin contracción placa base (Sika Grout 212)", Unidad: "und", Cantidad_Contratada: 6.0, Precio_Unitario: 125000, match_keys: ["sika grout", "mortero autonivelante", "grout"] },
      { Item: "6.1", Capitulo: "6. MAMPOSTERIA", Actividad: "Levante de muro en bloque de cemento No. 12 con dovelas", Unidad: "m²", Cantidad_Contratada: 367.5, Precio_Unitario: 48000, match_keys: ["bloque", "mamposteria", "bloques"] },
      { Item: "6.2", Capitulo: "6. MAMPOSTERIA", Actividad: "Viga cinta o superior en concreto reforzado 0.15x0.20", Unidad: "ml", Cantidad_Contratada: 35.0, Precio_Unitario: 45000, match_keys: ["viga cinta"] },
      { Item: "6.3", Capitulo: "6. MAMPOSTERIA", Actividad: "Alfajía remate muro superior en concreto 0.07x0.15", Unidad: "ml", Cantidad_Contratada: 32.0, Precio_Unitario: 38000, match_keys: ["alfajia", "alfajía"] },
      { Item: "6.4", Capitulo: "6. MAMPOSTERIA", Actividad: "Pañete interior relación 1:4 e=0.015", Unidad: "m²", Cantidad_Contratada: 735.0, Precio_Unitario: 24000, match_keys: ["panete", "revoco", "estuco", "pintura"] },
      { Item: "7.1", Capitulo: "7. LIMPIEZA", Actividad: "Limpieza final de obra y entrega técnica", Unidad: "gl", Cantidad_Contratada: 1.0, Precio_Unitario: 1500000, match_keys: ["limpieza final", "entrega"] },
    ],
  },
  proto_consultoria: {
    id: "proto_consultoria",
    tipo: "presupuesto",
    nombre: "Adecuación de Pisos y Cielo Raso (Modelo)",
    contratante: "Cliente Corporativo Modelo",
    cedula_cliente: "",
    contratista: "Equipo de Ingeniería JGM ConTech",
    cedula_contratista: "",
    cargo_contratista: "Dirección de Costos & Presupuestos",
    ubicacion: "Proyecto Prototipo Interiores",
    badge: "PRESUPUESTO CONSULTORÍA APU",
    a_def: 8.0,
    i_def: 2.0,
    u_def: 5.0,
    ant_def: 50.0,
    gar_def: 5.0,
    modelo_bim: "Presupuesto Contractual Base (Sin Modelo 3D)",
    logo: "AP",
    honorarios_consultoria: {
      incluir: true,
      escenario: "solo_consultoria",
      modo_calculo: "fijo",
      valor_fijo: 200000,
      porcentaje: 5.0,
      bonificable: true,
      incluir_iva_hon: false,
      incluir_visita: false,
      valor_visita: 70000,
    },
    firma_residente: "DIRECCIÓN TÉCNICA / CONSULTORÍA\nJGM ConTech Engineering",
    firma_interventor: "CLIENTE / SOLICITANTE\nCliente Corporativo Modelo",
    ppto_base: [
      { Item: "1.1", Capitulo: "1. CIMENTACIÓN", Actividad: "Plantilla de nivelación en mortero de espesor: 2cm", Unidad: "m²", Cantidad_Contratada: 30.0, Precio_Unitario: 22000, match_keys: ["plantilla", "nivelacion", "mortero"] },
      { Item: "2.1", Capitulo: "2. PISOS & ENCHAPES", Actividad: "Suministro e instalación de enchape cerámico 60X60", Unidad: "m²", Cantidad_Contratada: 30.0, Precio_Unitario: 34000, match_keys: ["enchape", "ceramica", "guinevra"] },
      { Item: "2.2", Capitulo: "2. PISOS & ENCHAPES", Actividad: "Suministro e instalación de adhesivo cerámico interior en polvo", Unidad: "kg", Cantidad_Contratada: 140.0, Precio_Unitario: 1496, match_keys: ["pegacor", "adhesivo"] },
      { Item: "2.3", Capitulo: "2. PISOS & ENCHAPES", Actividad: "Suministro y aplicación de boquilla junta estrecha blanco", Unidad: "kg", Cantidad_Contratada: 1.0, Precio_Unitario: 8100, match_keys: ["boquilla", "junta"] },
      { Item: "2.4", Capitulo: "2. PISOS & ENCHAPES", Actividad: "Set 200 separadores de baldosas 2.5mm reutilizables", Unidad: "und", Cantidad_Contratada: 200.0, Precio_Unitario: 109, match_keys: ["separadores", "baldosas"] },
      { Item: "2.5", Capitulo: "2. PISOS & ENCHAPES", Actividad: "Zócalo de 8cm alto en cerámica 60X60", Unidad: "ml", Cantidad_Contratada: 29.8, Precio_Unitario: 8000, match_keys: ["zocalo", "guardaescoba"] },
      { Item: "3.1", Capitulo: "3. CIELOS RASOS", Actividad: "Suministro e instalación de cielo raso en láminas de Drywall plano 3/8\" 1,22 x 2,44m", Unidad: "m²", Cantidad_Contratada: 32.43, Precio_Unitario: 15754, match_keys: ["cielo raso", "drywall", "laminas"] },
      { Item: "3.2", Capitulo: "3. CIELOS RASOS", Actividad: "Suministro e instalación de cinta malla 90 mts x 50mm 75g/m2", Unidad: "und", Cantidad_Contratada: 1.0, Precio_Unitario: 13900, match_keys: ["cinta", "malla"] },
      { Item: "3.3", Capitulo: "3. CIELOS RASOS", Actividad: "Suministro de tornillería panel Drywall pta aguda 6X1 100un", Unidad: "und", Cantidad_Contratada: 3.0, Precio_Unitario: 3000, match_keys: ["tornilleria panel"] },
      { Item: "3.4", Capitulo: "3. CIELOS RASOS", Actividad: "Suministro de tornillería estructura Drywall pta aguda 7x7/16 1000un", Unidad: "und", Cantidad_Contratada: 1.0, Precio_Unitario: 25600, match_keys: ["tornilleria estructura"] },
      { Item: "3.5", Capitulo: "3. CIELOS RASOS", Actividad: "Suministro de fulminantes calibre 22 caja x 100un", Unidad: "und", Cantidad_Contratada: 1.0, Precio_Unitario: 2200, match_keys: ["fulminantes"] },
      { Item: "3.6", Capitulo: "3. CIELOS RASOS", Actividad: "Suministro e instalación de perfilería de ángulo (30x20x0.38)mm", Unidad: "ml", Cantidad_Contratada: 36.0, Precio_Unitario: 1290, match_keys: ["perfileria", "angulo"] },
      { Item: "3.7", Capitulo: "3. CIELOS RASOS", Actividad: "Suministro e instalación de perfilería de omega 0.35mm - 2440mm", Unidad: "ml", Cantidad_Contratada: 52.0, Precio_Unitario: 1517, match_keys: ["omega"] },
      { Item: "3.8", Capitulo: "3. CIELOS RASOS", Actividad: "Suministro e instalación de perfilería de vigueta 27X17mm 0.35mm", Unidad: "ml", Cantidad_Contratada: 41.0, Precio_Unitario: 1517, match_keys: ["vigueta"] },
      { Item: "4.1", Capitulo: "4. ACABADOS & PINTURA", Actividad: "Suministro e instalación de estuco listo", Unidad: "g", Cantidad_Contratada: 1.0, Precio_Unitario: 29900, match_keys: ["estuco"] },
      { Item: "4.2", Capitulo: "4. ACABADOS & PINTURA", Actividad: "Suministro y aplicación de lija de agua 150", Unidad: "und", Cantidad_Contratada: 8.0, Precio_Unitario: 1700, match_keys: ["lija"] },
      { Item: "4.3", Capitulo: "4. ACABADOS & PINTURA", Actividad: "Suministro y aplicación de pintura para interior tipo 1 Blanco Premium", Unidad: "g", Cantidad_Contratada: 1.0, Precio_Unitario: 89900, match_keys: ["pintura", "blanco premium"] },
      { Item: "4.4", Capitulo: "4. ACABADOS & PINTURA", Actividad: "Suministro de rodillo anti-goteo 9 pulgadas", Unidad: "und", Cantidad_Contratada: 2.0, Precio_Unitario: 15900, match_keys: ["rodillo"] },
      { Item: "5.1", Capitulo: "ASEO GENERAL", Actividad: "Kit de aseo", Unidad: "und", Cantidad_Contratada: 1.0, Precio_Unitario: 50000, match_keys: ["kit de aseo", "aseo"] },
    ],
  },
};

export function loadCustomProjects(): Record<string, ProjectConfig> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(CUSTOM_PROJECTS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === "object") return parsed as Record<string, ProjectConfig>;
  } catch {
    // Ignorar error de parseo local
  }
  return {};
}

export function saveCustomProjects(projects: Record<string, ProjectConfig>) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(CUSTOM_PROJECTS_STORAGE_KEY, JSON.stringify(projects));
  } catch {
    // Quota storage fallback
  }
}

export async function fetchBitacoraCloud(): Promise<BitacoraRow[]> {
  if (!HAS_SUPABASE_CONFIG) return [];
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/bitacora_obra?select=*&order=id.desc`, {
      headers: {
        apikey: SUPABASE_KEY,
        Authorization: `Bearer ${SUPABASE_KEY}`,
      },
      cache: "no-store",
    });
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

export async function insertBitacoraCloud(payload: {
  fecha: string;
  actividad: string;
  unidad: string;
  cantidad: number;
  desperdicio: number;
}): Promise<{ ok: boolean; error?: string }> {
  if (!HAS_SUPABASE_CONFIG) {
    return {
      ok: false,
      error: "Supabase Cloud no configurado (define NEXT_PUBLIC_SUPABASE_URL y NEXT_PUBLIC_SUPABASE_ANON_KEY).",
    };
  }
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/bitacora_obra`, {
      method: "POST",
      headers: {
        apikey: SUPABASE_KEY,
        Authorization: `Bearer ${SUPABASE_KEY}`,
        "Content-Type": "application/json",
        Prefer: "return=minimal",
      },
      body: JSON.stringify(payload),
    });
    if (res.status === 200 || res.status === 201 || res.status === 204) {
      return { ok: true };
    }
    const text = await res.text();
    return { ok: false, error: `HTTP ${res.status}: ${text}` };
  } catch (err) {
    return { ok: false, error: String(err) };
  }
}

export function formatCOP(value: number): string {
  const num = Number.isFinite(value) ? value : 0;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  })
    .format(num)
    .replace("$", "$ ");
}

export function formatNum(value: number, decimals = 2): string {
  const num = Number.isFinite(value) ? value : 0;
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(num);
}

export function getColombiaNow(): { fechaStr: string; horaStr: string } {
  const now = new Date();
  const fmtDate = new Intl.DateTimeFormat("es-CO", {
    timeZone: "America/Bogota",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
  const fmtTime = new Intl.DateTimeFormat("es-CO", {
    timeZone: "America/Bogota",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
  return {
    fechaStr: fmtDate.format(now),
    horaStr: fmtTime.format(now),
  };
}

export function formatColombiaTimestamp(iso?: string, fallbackFecha?: string): string {
  if (!iso) return fallbackFecha || "Fecha N/D";
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return fallbackFecha || iso;
    return new Intl.DateTimeFormat("es-CO", {
      timeZone: "America/Bogota",
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    }).format(d);
  } catch {
    return fallbackFecha || iso;
  }
}
