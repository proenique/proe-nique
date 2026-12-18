export interface ServiceItem {
    id: string;
    code: string;
    title: string;
    status: "ACTIVE" | "COMING SOON";
    tagline: string;
    deliverables: string[];
    starting_usd: number | null;
}

export interface CatalogResponse {
    brand: string;
    region: string;
    services: ServiceItem[];
}

export async function fetchServices(): Promise<CatalogResponse> {
    const res = await fetch('/api/services/');
    if (!res.ok) {
        throw new Error(`API Error: ${res.status}`);
    }
    return res.json();
}
