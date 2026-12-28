import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getNewModelBySlug,
  getNextNewModel,
  NEW_MODELS,
} from "@/data/tmsa";
import { ModelEditorialPage } from "@/components/model/ModelEditorialPage";

interface ModelPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return NEW_MODELS.map((model) => ({
    slug: model.slug,
  }));
}

export async function generateMetadata({
  params,
}: ModelPageProps): Promise<Metadata> {
  const { slug } = await params;
  const model = getNewModelBySlug(slug);

  if (!model) {
    return {
      title: "Modelo no encontrado | TM S.A. Toyota Misiones",
    };
  }

  return {
    title: `Toyota ${model.name} 0km | TM S.A. · Concesionario Oficial Toyota en Misiones`,
    description: `${model.tagline} ${model.description}`,
  };
}

export default async function ModelPage({ params }: ModelPageProps) {
  const { slug } = await params;
  const model = getNewModelBySlug(slug);

  if (!model) {
    notFound();
  }

  const nextModel = getNextNewModel(model.slug);

  return <ModelEditorialPage model={model} nextModel={nextModel} />;
}
