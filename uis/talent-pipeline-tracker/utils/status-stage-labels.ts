const statusLabels: Record<string, string> = {
  received: "Recibida",
  in_progress: "En proceso",
  selected: "Seleccionada",
  discarded: "Descartada",
};

const stageLabels: Record<string, string> = {
  pending: "Pendiente de revisión",
  review: "En revisión",
  personal_interview: "Entrevista personal",
  technical_interview: "Entrevista técnica",
  offer_presented: "Oferta presentada",
};

export function getStatusLabel(status: string): string | undefined {
  return Object.hasOwn(statusLabels, status) ? statusLabels[status] : undefined;
}

export function getStageLabel(stage: string): string | undefined {
  return Object.hasOwn(stageLabels, stage) ? stageLabels[stage] : undefined;
}
