export interface Feature {
    id: string;
    title: string;
    content: string;
    checks?: string[];
    boxes?: { title: string; icon: string }[];
    cta?: string;
    image: string;
    reverse: boolean;
}

export interface LandingContent {
    hero: {
        tag: string;
        title: string;
        subtitle: string;
        footer: string;
        cta: string;
    };
    features: Feature[];
    operatingSystem: {
        title: string;
        center: string;
        nodes: string[];
    };
    stats: {
        title: string;
        items: { label: string; value: string }[];
    };
    process: {
        steps: { number: number; text: string }[];
        cta: string;
    };
}

export const LANDING_CONTENT: LandingContent = {
    hero: {
        tag: "FREELANCE & EMANCIP",
        title: "Tu agente de IA para la autonomía freelance total",
        subtitle: "GANDI une todas las herramientas para que seas un emprendedor de éxito, dándote la libertad de centrarte en lo que más te importa.",
        footer: "Explora cientos de miles de empresas y conéctate con los mejores.",
        cta: "Únete ahora",
    },
    features: [
        {
            id: "match",
            title: "Menos búsqueda, más cierres",
            content: "GANDI automatiza la búsqueda de leads, haciendo el emparejamiento perfecto entre tu perfil y los mejores proyectos disponibles.",
            checks: ["Escalabilidad ilimitada", "Match inteligente", "Cierres más rápidos"],
            image: "/assets/feature-match.png",
            reverse: false
        },
        {
            id: "funnel",
            title: "Tu propio embudo de ventas",
            content: "Convierte tu flujo de trabajo en una máquina de generación de ingresos constante.",
            checks: ["Captación automática", "Calificación de prospectos", "Venta automática"],
            image: "/assets/feature-funnel.png",
            reverse: true
        },
        {
            id: "research",
            title: "Investigación basada en resultados",
            content: "Optimiza cada decisión con datos reales y análisis profundos de mercado.",
            boxes: [
                { title: "Análisis pormenorizado", icon: "ChartLine" },
                { title: "Resultados en tiempo real", icon: "Clock" }
            ],
            cta: "Únete hoy",
            image: "/assets/feature-research.png",
            reverse: false
        }
    ],
    operatingSystem: {
        title: "Un Sistema Operativo para todas tus operaciones",
        center: "SISTEMA OPERATIVO GANDI",
        nodes: ["Finanzas", "Proyectos", "CRM", "Marketing", "Legal", "Capital Humano"]
    },
    stats: {
        title: "Encuentra tu próximo cliente",
        items: [
            { label: "Empresas", value: "500+" },
            { label: "Freelancers", value: "200+" },
            { label: "Proyectos", value: "100+" },
            { label: "Ubicaciones", value: "220" },
            { label: "Encuentros", value: "450" },
            { label: "Sectores", value: "70" },
            { label: "Países", value: "70" }
        ]
    },
    process: {
        steps: [
            { number: 1, text: "Define tu perfil y deja que la IA trabaje para ti" },
            { number: 2, text: "Apóyate en las tareas de trabajo" },
            { number: 3, text: "Produce reportes y propuestas" }
        ],
        cta: "Únete ahora"
    }
};
