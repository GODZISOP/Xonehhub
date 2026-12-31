import { Suspense } from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getServiceBySlug, servicesData } from "@/data/servicesData";
import {
  getServiceHubBySlug,
  PARENT_SERVICE_HUBS,
} from "@/data/serviceCatalog";
import ServiceDetailClient from "@/components/ServiceDetailClient";
import ServiceHubClient from "@/components/ServiceHubClient";

export async function generateStaticParams() {
  return [
    ...PARENT_SERVICE_HUBS.map((h) => ({ slug: h.slug })),
    ...servicesData.map((s) => ({ slug: s.slug })),
  ];
}

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const hub = getServiceHubBySlug(slug);
  if (hub) {
    return {
      title: `${hub.title} | X ONE HUB`,
      description: hub.summary,
    };
  }

  const service = getServiceBySlug(slug);
  if (!service) {
    return {
      title: "Service Not Found | X ONE HUB",
    };
  }

  return {
    title: `${service.title} | X ONE HUB`,
    description: service.summary,
  };
}

export default async function ServiceDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const hub = getServiceHubBySlug(slug);

  if (hub) {
    return (
      <Suspense fallback={<div className="min-h-screen bg-white" />}>
        <ServiceHubClient hub={hub} />
      </Suspense>
    );
  }

  const service = getServiceBySlug(slug);

  if (!service) {
    notFound();
  }

  return (
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      <ServiceDetailClient service={service} />
    </Suspense>
  );
}
