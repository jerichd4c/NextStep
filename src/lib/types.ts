export type Modality = "onsite" | "remote" | "hybrid";
export type OfferStatus = "open" | "withdrawn";

export const MODALITY_LABELS: Record<Modality, string> = {
  onsite: "Presencial",
  remote: "Remoto",
  hybrid: "Híbrido",
};

export interface Experience {
  role: string;
  company: string;
  start: string; // "2023-02"
  end: string | null; // null = actualidad
  description: string;
}

export interface Education {
  degree: string;
  institution: string;
  start: string;
  end: string | null;
}

export interface Profile {
  id: string;
  name: string;
  photo_url: string | null;
  headline: string;
  about: string;
  location: string | null;
  skills: string[];
  experience: Experience[];
  education: Education[];
  updated_at: string;
}

export interface Offer {
  id: string;
  owner_id: string;
  title: string;
  company: string;
  location: string;
  modality: Modality;
  summary: string;
  description: string;
  requirements: string[];
  status: OfferStatus;
  created_at: string;
  updated_at: string;
}

export interface Application {
  id: string;
  offer_id: string;
  user_id: string;
  message: string;
  file_path: string;
  file_name: string;
  file_size: number;
  file_type: string;
  created_at: string;
}

/** Postulación con los datos de su oferta (para "Mis postulaciones"). */
export interface ApplicationWithOffer extends Application {
  offer: Pick<Offer, "id" | "title" | "company" | "location" | "status">;
}
